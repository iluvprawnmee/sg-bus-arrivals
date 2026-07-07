const axios = require('axios');
const env = require('../config/env');

async function fetchBusArrival(busStopCode, serviceNo) {
  try {
    const response = await axios.get(`${env.ltaBaseUrl}/v3/BusArrival`, {
      headers: {
        AccountKey: env.ltaAccountKey,
        accept: 'application/json',
      },
      params: {
        BusStopCode: busStopCode,
        ...(serviceNo && { ServiceNo: serviceNo }),
      },
    });
    return response.data;
  } catch (err) {
    const status = err.response?.status || 502;
    const message =
      err.response?.data?.fault?.faultstring ||
      'Failed to fetch bus arrival data from LTA DataMall';
    const error = new Error(message);
    error.status = status;
    throw error;
  }
}

module.exports = { fetchBusArrival };
