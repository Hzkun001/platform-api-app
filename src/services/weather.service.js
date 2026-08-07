const { createApiClient } = require('../utils/apiClient');

const bmkgWeatherClient = createApiClient('https://api.bmkg.go.id', {
  providerName: 'BMKG Weather API',
});

class WeatherService {
  /**
   * Get weather forecast by village administrative area code (adm4)
   * Example adm4: 31.71.03.1001 (Kemayoran, Jakarta Pusat)
   */
  async getForecastByAreaCode(adm4 = '31.71.03.1001') {
    const response = await bmkgWeatherClient.get(`/publik/prakiraan-cuaca?adm4=${adm4}`);
    const rawData = response.data;

    // Transform and clean up raw response
    const locationInfo = rawData.lokasi || {};
    const forecastsRaw = rawData.data?.[0]?.cuaca || [];

    const formattedForecasts = forecastsRaw.map((item) => ({
      datetime: item.datetime,
      temperature_c: item.t,
      humidity_percent: item.hu,
      weather_code: item.weather,
      weather_desc_id: item.weather_desc,
      weather_desc_en: item.weather_desc_en,
      wind_speed_kmh: item.ws,
      wind_direction: item.wd,
    }));

    return {
      location: {
        adm4: locationInfo.adm4,
        village: locationInfo.desa,
        district: locationInfo.kecamatan,
        city: locationInfo.kotkab,
        province: locationInfo.provinsi,
        coordinates: {
          latitude: locationInfo.lat,
          longitude: locationInfo.lon,
        },
      },
      forecasts: formattedForecasts,
      attribution: 'Data disediakan oleh BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)',
    };
  }

  /**
   * Get static list of major provinces & sample adm4 codes
   */
  getProvinces() {
    return [
      { province: 'DKI Jakarta', city: 'Jakarta Pusat', district: 'Kemayoran', adm4: '31.71.03.1001' },
      { province: 'Jawa Barat', city: 'Bandung', district: 'Sumur Bandung', adm4: '32.73.01.1001' },
      { province: 'Jawa Timur', city: 'Surabaya', district: 'Gubeng', adm4: '35.78.01.1001' },
      { province: 'Jawa Tengah', city: 'Semarang', district: 'Semarang Tengah', adm4: '33.74.01.1001' },
      { province: 'DI Yogyakarta', city: 'Yogyakarta', district: 'Danurejan', adm4: '34.71.01.1001' },
      { province: 'Bali', city: 'Denpasar', district: 'Denpasar Selatan', adm4: '51.71.01.1001' },
    ];
  }
}

module.exports = new WeatherService();
