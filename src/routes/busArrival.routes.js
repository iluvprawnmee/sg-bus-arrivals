const express = require('express');
const { getBusArrival } = require('../controllers/busArrival.controller');

const router = express.Router();

router.get('/:busStopCode', getBusArrival);

module.exports = router;
