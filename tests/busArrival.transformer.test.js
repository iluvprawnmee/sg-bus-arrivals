const { transform } = require('../src/services/busArrival.transformer');

// Fixed reference time: 2024-01-01T12:00:00+08:00
const NOW = new Date('2024-01-01T04:00:00Z').getTime();

function rawPayload() {
  return {
    'odata.metadata': 'ignored',
    BusStopCode: '83139',
    Services: [
      {
        ServiceNo: '15',
        Operator: 'GAS',
        NextBus: {
          EstimatedArrival: '2024-01-01T04:03:30Z', // ~3.5 min → 4
          Load: 'SEA',
          Feature: 'WAB',
          Type: 'SD',
        },
        NextBus2: {
          EstimatedArrival: '2024-01-01T04:11:00Z', // 11 min
          Load: 'SDA',
          Feature: '',
          Type: 'DD',
        },
        NextBus3: {
          EstimatedArrival: '', // not in operation
          Load: '',
          Feature: '',
          Type: '',
        },
      },
    ],
  };
}

describe('transform', () => {
  it('maps stop code and computes minutes-to-arrival from timestamps', () => {
    const result = transform(rawPayload(), NOW);

    expect(result.busStopCode).toBe('83139');
    expect(result.services).toHaveLength(1);

    const service = result.services[0];
    expect(service.serviceNo).toBe('15');
    expect(service.operator).toBe('GAS');
    expect(service.arrivals[0].minutesToArrival).toBe(4);
    expect(service.arrivals[1].minutesToArrival).toBe(11);
  });

  it('decodes load, type, and wheelchair feature codes', () => {
    const [service] = transform(rawPayload(), NOW).services;

    expect(service.arrivals[0]).toMatchObject({
      load: 'Seats Available',
      busType: 'Single Deck',
      wheelchairAccessible: true,
    });
    expect(service.arrivals[1]).toMatchObject({
      load: 'Standing Available',
      busType: 'Double Deck',
      wheelchairAccessible: false,
    });
  });

  it('omits buses with no estimated arrival (not in operation)', () => {
    const [service] = transform(rawPayload(), NOW).services;
    expect(service.arrivals).toHaveLength(2);
  });

  it('clamps already-due buses to zero minutes', () => {
    const raw = {
      BusStopCode: '83139',
      Services: [
        {
          ServiceNo: '15',
          Operator: 'GAS',
          NextBus: { EstimatedArrival: '2024-01-01T03:59:00Z', Load: 'SEA', Type: 'SD' },
        },
      ],
    };
    const [service] = transform(raw, NOW).services;
    expect(service.arrivals[0].minutesToArrival).toBe(0);
  });

  it('handles an empty Services array', () => {
    expect(transform({ BusStopCode: '83139', Services: [] }, NOW)).toEqual({
      busStopCode: '83139',
      services: [],
    });
  });
});
