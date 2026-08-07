const { createApiClient } = require('../utils/apiClient');

const aladhanClient = createApiClient('https://api.aladhan.com/v1', {
  providerName: 'AlAdhan Prayer Times API',
});

class PrayerService {
  /**
   * Get today's prayer times by city and country
   * Method 20 = Kemenag (Ministry of Religious Affairs Indonesia)
   */
  async getTimesByCity(city = 'Jakarta', country = 'Indonesia', method = 20) {
    const response = await aladhanClient.get('/timingsByCity', {
      params: { city, country, method },
    });

    const data = response.data?.data;
    if (!data) throw new Error('Invalid response from AlAdhan API');

    return {
      city,
      country,
      date: {
        gregorian: data.date?.gregorian?.date,
        hijri: `${data.date?.hijri?.day} ${data.date?.hijri?.month?.en} ${data.date?.hijri?.year} H`,
      },
      timings: {
        Imsak: data.timings.Imsak,
        Subuh: data.timings.Fajr,
        Terbit: data.timings.Sunrise,
        Zuhur: data.timings.Dhuhr,
        Ashar: data.timings.Asr,
        Maghrib: data.timings.Maghrib,
        Isya: data.timings.Isha,
      },
      meta: {
        timezone: data.meta?.timezone,
        method: data.meta?.method?.name,
      },
    };
  }

  /**
   * Get Qibla direction for coordinates
   */
  async getQiblaDirection(latitude = -6.2088, longitude = 106.8456) {
    const response = await aladhanClient.get(`/qibla/${latitude}/${longitude}`);
    const data = response.data?.data;

    return {
      latitude,
      longitude,
      direction_degrees: data?.direction,
    };
  }
}

module.exports = new PrayerService();
