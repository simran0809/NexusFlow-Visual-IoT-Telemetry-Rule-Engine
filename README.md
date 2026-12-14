# NexusFlow: Visual IoT Telemetry and Rule Engine

- **Backend** (`server/`): Express + MongoDB 5.0+ Time-Series collection, high-throughput ingestion, mock sensor generator
- **Frontend** (`client/`): React + React Flow drag-and-drop canvas with Data Source / Math / Action nodes and JSON export

NexusFlow provides a visual interface for building telemetry pipelines and evaluating alert rules without changing backend application code.

## Key capabilities
- Ingest single readings or batches of up to 5000 telemetry samples
- Build, validate, and dry-run rules from a visual node canvas
- Monitor sensor streams, alerts, audit history, and live WebSocket events
- Run locally with MongoDB or resettable in-memory storage

## Prerequisites
- Node.js 18+
- MongoDB 5.0+ running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI; alternatively, use the in-memory database for local development

## Run on localhost

For local development without installing MongoDB, set `USE_IN_MEMORY=1` in `server/.env`. The in-memory database is reset when the API server stops. To use a persistent MongoDB instance, leave `USE_IN_MEMORY=0` and configure `MONGO_URI`.

```bash
# Terminal 1: API (http://localhost:4000)
cd server
npm install
cp .env.example .env        # edit USE_IN_MEMORY or MONGO_URI as needed
npm start

# Terminal 2: canvas (http://localhost:5173)
cd client
npm install
npm run dev
```

Open http://localhost:5173 for the telemetry dashboard, http://localhost:5173/studio for the visual rule studio, or http://localhost:5173/landing.html for the NexusFlow landing page. The dashboard shows sensor streams, recent readings, and alert activity. In the studio, drag nodes from the left palette, connect handles, and edit their fields. Use **Inspect JSON** or **Download JSON** to view or export the graph; the graph autosaves in your browser. To generate sample telemetry, start the optional mock sensor in another terminal with `cd server && npm run mock`.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | liveness |
| POST | `/api/telemetry` | one reading `{sensorId, value, timestamp?, deviceType?, unit?}` |
| POST | `/api/telemetry/batch` | `{readings:[...]}` up to 5000 per call |
| GET | `/api/telemetry?sensorId=&from=&to=&limit=` | query readings (newest first) |
| GET | `/api/sensors` | distinct sensors + latest value |
| GET/POST | `/api/rules`, `/api/audit`, `/api/alerts`, `/api/dryrun` | rule deployment, audit, alerts, and dry-run operations |

Quick test:
```bash
curl -XPOST localhost:4000/api/telemetry -H 'content-type: application/json' \
  -d '{"sensorId":"turbine-1.rpm","value":14.2,"unit":"rpm"}'
```

## Time-Series design
Collection `telemetry`: `timeField: timestamp`, `metaField: metadata {sensorId, deviceType, unit}`, `granularity: seconds`, plus a secondary index on `metadata.sensorId + timestamp`. Set `TELEMETRY_TTL_SECONDS` in `.env` to auto-expire old data.

The rule engine supports visual pipeline validation, deployment, dry runs, audit history, alerts, and live WebSocket events.
