// Decodes LTA DataMall BusArrival v3 code fields into human-readable values.
const LOAD_LABELS = {
  SEA: 'Seats Available',
  SDA: 'Standing Available',
  LSD: 'Limited Standing',
};

const TYPE_LABELS = {
  SD: 'Single Deck',
  DD: 'Double Deck',
  BD: 'Bendy',
};

function minutesUntil(estimatedArrival, now) {
  if (!estimatedArrival) return null; // "" means the bus is not in operation
  const arrivalMs = new Date(estimatedArrival).getTime();
  if (Number.isNaN(arrivalMs)) return null;
  return Math.max(0, Math.round((arrivalMs - now) / 60000));
}

function toArrival(nextBus, now) {
  if (!nextBus || !nextBus.EstimatedArrival) return null;
  return {
    estimatedArrival: nextBus.EstimatedArrival,
    minutesToArrival: minutesUntil(nextBus.EstimatedArrival, now),
    load: LOAD_LABELS[nextBus.Load] || nextBus.Load || null,
    wheelchairAccessible: nextBus.Feature === 'WAB',
    busType: TYPE_LABELS[nextBus.Type] || nextBus.Type || null,
  };
}

/**
 * Transform a raw LTA DataMall BusArrival v3 payload into a simplified shape
 * with minutes-to-arrival computed relative to `now`.
 * @param {object} raw   Raw LTA response ({ BusStopCode, Services: [...] }).
 * @param {number} now   Reference time in ms (injectable for deterministic tests).
 */
function transform(raw, now = Date.now()) {
  const services = (raw.Services || []).map((service) => ({
    serviceNo: service.ServiceNo,
    operator: service.Operator || null,
    arrivals: [service.NextBus, service.NextBus2, service.NextBus3]
      .map((nb) => toArrival(nb, now))
      .filter(Boolean),
  }));

  return {
    busStopCode: raw.BusStopCode,
    services,
  };
}

module.exports = { transform };
