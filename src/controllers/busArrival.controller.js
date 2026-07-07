const { fetchBusArrival } = require('../services/ltaDatamall.service');
const { transform } = require('../services/busArrival.transformer');

async function getBusArrival(req, res, next) {
  const { busStopCode } = req.params;
  const { serviceNo, raw } = req.query;

  if (!/^\d{5}$/.test(busStopCode)) {
    return res.status(400).json({ error: 'busStopCode must be a 5-digit code' });
  }

  try {
    const data = await fetchBusArrival(busStopCode, serviceNo);
    res.json(raw === 'true' ? data : transform(data));
  } catch (err) {
    next(err);
  }
}

module.exports = { getBusArrival };
