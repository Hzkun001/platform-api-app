const { createApiClient } = require('../utils/apiClient');

const bmkgDataClient = createApiClient('https://data.bmkg.go.id', {
  providerName: 'BMKG Earthquake TEWS',
});

class EarthquakeService {
  async getLatestEarthquake() {
    const response = await bmkgDataClient.get('/DataMKG/TEWS/autogempa.json');
    const gempa = response.data?.Infogempa?.gempa;

    if (!gempa) {
      throw new Error('BMKG Earthquake response structure unexpected');
    }

    const [latStr, lonStr] = (gempa.Coordinates || '').split(',');

    return {
      date: gempa.Tanggal,
      time: gempa.Jam,
      datetime: gempa.DateTime,
      magnitude: parseFloat(gempa.Magnitude),
      depth: gempa.Kedalaman,
      coordinates: {
        latitude: parseFloat(latStr || 0),
        longitude: parseFloat(lonStr || 0),
      },
      region: gempa.Wilayah,
      tsunami_potential: gempa.Potensi,
      felt_scale: gempa.Dirasakan,
      shakemap_url: `https://data.bmkg.go.id/DataMKG/TEWS/${gempa.Shakemap}`,
      attribution: 'Data gempa bumi real-time oleh BMKG Indonesia',
    };
  }

  async getFeltEarthquakes() {
    const response = await bmkgDataClient.get('/DataMKG/TEWS/gempadirasakan.json');
    const listRaw = response.data?.Infogempa?.gempa || [];

    const formattedList = listRaw.map((gempa) => {
      const [latStr, lonStr] = (gempa.Coordinates || '').split(',');
      return {
        date: gempa.Tanggal,
        time: gempa.Jam,
        datetime: gempa.DateTime,
        magnitude: parseFloat(gempa.Magnitude),
        depth: gempa.Kedalaman,
        coordinates: {
          latitude: parseFloat(latStr || 0),
          longitude: parseFloat(lonStr || 0),
        },
        region: gempa.Wilayah,
        felt: gempa.Dirasakan,
      };
    });

    return {
      count: formattedList.length,
      earthquakes: formattedList,
      attribution: 'Data gempa bumi dirasakan oleh BMKG Indonesia',
    };
  }
}

module.exports = new EarthquakeService();
