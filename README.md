# NexusFlow: Visual IoT Telemetry and Rule Engine

- **Backend** (`server/`): Express + MongoDB 5.0+ Time-Series collection, high-throughput ingestion, mock sensor generator
- **Frontend** (`client/`): React + React Flow drag-and-drop canvas with Data Source / Math / Action nodes and JSON export

NexusFlow provides a visual interface for building telemetry pipelines and evaluating alert rules without changing backend application code.

## Prerequisites
- Node.js 18+
- MongoDB 5.0+ running locally (`mongodb://127.0.0.1:27017`), or a free MongoDB Atlas URI

## Run on localhost (3 terminals)

Set `USE_IN_MEMORY=1` in `server/.env` to use MongoDB Memory Server without a separate MongoDB installation.

```bash
# Terminal 1: API  (http://localhost:4000)
cd server
npm install
cp .env.example .env        # edit MONGO_URI if needed
npm start

# Terminal 2: mock sensors (optional, pushes fake turbine data)
cd server
npm run mock                # or: node scripts/mockSensor.js --hz 5 --sensors 4

# Terminal 3: canvas  (http://localhost:5173)
cd client
npm install
npm run dev
```

Open http://localhost:5173. Drag nodes from the left palette, connect handles, edit fields inside nodes, and use **Show JSON / Download JSON** to see the serialized graph. The graph autosaves in your browser.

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

## Next (Week 2+)
RxJS stream compiler, WebSocket broadcast of live metrics and alerts.
