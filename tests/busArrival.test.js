const request = require('supertest');

jest.mock('axios');
const axios = require('axios');
const app = require('../src/app');

const sampleRaw = {
  'odata.metadata': 'https://datamall2.mytransport.sg/$metadata#BusArrivalv3',
  BusStopCode: '83139',
  Services: [
    {
      ServiceNo: '15',
      Operator: 'GAS',
      NextBus: { EstimatedArrival: '2999-01-01T00:00:00Z', Load: 'SEA', Feature: 'WAB', Type: 'SD' },
      NextBus2: { EstimatedArrival: '', Load: '', Feature: '', Type: '' },
      NextBus3: { EstimatedArrival: '', Load: '', Feature: '', Type: '' },
    },
  ],
};

describe('GET /api/bus-arrival/:busStopCode', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns the simplified shape by default', async () => {
    axios.get.mockResolvedValue({ data: sampleRaw });

    const res = await request(app).get('/api/bus-arrival/83139');

    expect(res.status).toBe(200);
    expect(res.body.busStopCode).toBe('83139');
    expect(res.body.services[0].serviceNo).toBe('15');
    // metadata + raw code fields are stripped in the simplified shape
    expect(res.body).not.toHaveProperty('odata.metadata');
    expect(res.body.services[0].arrivals[0].load).toBe('Seats Available');
  });

  it('sends the AccountKey header and BusStopCode param upstream', async () => {
    axios.get.mockResolvedValue({ data: sampleRaw });

    await request(app).get('/api/bus-arrival/83139');

    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining('/v3/BusArrival'),
      expect.objectContaining({
        headers: expect.objectContaining({ AccountKey: expect.anything() }),
        params: expect.objectContaining({ BusStopCode: '83139' }),
      })
    );
  });

  it('returns the untouched LTA payload when ?raw=true', async () => {
    axios.get.mockResolvedValue({ data: sampleRaw });

    const res = await request(app).get('/api/bus-arrival/83139?raw=true');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(sampleRaw);
  });

  it('forwards an optional serviceNo filter to the upstream request', async () => {
    axios.get.mockResolvedValue({ data: sampleRaw });

    await request(app).get('/api/bus-arrival/83139?serviceNo=15');

    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining('/v3/BusArrival'),
      expect.objectContaining({ params: expect.objectContaining({ ServiceNo: '15' }) })
    );
  });

  it('rejects an invalid bus stop code', async () => {
    const res = await request(app).get('/api/bus-arrival/abc');
    expect(res.status).toBe(400);
    expect(axios.get).not.toHaveBeenCalled();
  });

  it('propagates upstream error status from LTA DataMall', async () => {
    axios.get.mockRejectedValue({ response: { status: 401, data: {} } });

    const res = await request(app).get('/api/bus-arrival/83139');

    expect(res.status).toBe(401);
  });
});
