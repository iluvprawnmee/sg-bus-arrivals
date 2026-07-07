# Bus Arrival API

Returns real-time Singapore bus arrival times by proxying the LTA DataMall
`BusArrival` v3 endpoint. Ships a JSON API plus a minimal web page.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and set `LTA_ACCOUNT_KEY` (request one at
   https://datamall.lta.gov.sg/content/datamall/en/request-for-api.html)
3. `npm run dev`
4. Open http://localhost:3000/ — enter a 5-digit bus stop code (e.g. `83139`)

## Endpoints

- `GET /health` — liveness check
- `GET /api/bus-arrival/:busStopCode` — simplified arrival data (minutes to
  arrival, load, bus type, wheelchair accessibility)
  - `?serviceNo=<no>` — filter to a single bus service
  - `?raw=true` — return LTA DataMall's untouched JSON instead

### Example

```bash
curl "http://localhost:3000/api/bus-arrival/83139"
curl "http://localhost:3000/api/bus-arrival/83139?serviceNo=15"
curl "http://localhost:3000/api/bus-arrival/83139?raw=true"
```

Simplified response:

```json
{
  "busStopCode": "83139",
  "services": [
    {
      "serviceNo": "15",
      "operator": "GAS",
      "arrivals": [
        {
          "estimatedArrival": "2024-01-01T12:03:30+08:00",
          "minutesToArrival": 4,
          "load": "Seats Available",
          "wheelchairAccessible": true,
          "busType": "Single Deck"
        }
      ]
    }
  ]
}
```

## Development

- `npm run lint` — lint
- `npm test` — run tests (no real API key required; axios is mocked)
