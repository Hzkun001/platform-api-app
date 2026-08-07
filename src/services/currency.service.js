const { createApiClient } = require('../utils/apiClient');

const exchangeClient = createApiClient('https://open.er-api.com/v6', {
  providerName: 'ExchangeRate Open API',
});

class CurrencyService {
  async getRates(baseCurrency = 'IDR') {
    const base = baseCurrency.toUpperCase();
    const response = await exchangeClient.get(`/latest/${base}`);
    const data = response.data;

    if (data.result !== 'success') {
      throw new Error('Exchange rate API returned unsuccessful status');
    }

    const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'SGD', 'MYR', 'AUD', 'CNY', 'SAR', 'IDR'];
    const filteredRates = {};

    for (const code of popularCurrencies) {
      if (data.rates[code]) {
        filteredRates[code] = data.rates[code];
      }
    }

    return {
      base_currency: base,
      last_updated: data.time_last_update_utc,
      rates: filteredRates,
      all_rates: data.rates,
      attribution: 'Rates provided by ExchangeRate-API',
    };
  }

  async convert(from = 'USD', to = 'IDR', amount = 1) {
    const baseData = await this.getRates(from);
    const targetRate = baseData.all_rates[to.toUpperCase()];

    if (!targetRate) {
      throw new Error(`Target currency '${to}' is not supported`);
    }

    const convertedAmount = amount * targetRate;

    return {
      from: from.toUpperCase(),
      to: to.toUpperCase(),
      amount: parseFloat(amount),
      rate: targetRate,
      result: Math.round(convertedAmount * 100) / 100,
    };
  }
}

module.exports = new CurrencyService();
