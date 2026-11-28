const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const MONGO_DB = process.env.MONGO_DB || 'vgb';
const TTL = parseInt(process.env.TELEMETRY_TTL_SECONDS || '0', 10);

const TELEMETRY = 'telemetry';

let client;
let db;

/**
 * Time-Series collection design for hardware telemetry:
 *  - timeField:  `timestamp`  (BSON Date, required by every document)
 *  - metaField:  `metadata`   ({ sensorId, deviceType, unit }) - rarely-changing
 *                              labels; MongoDB buckets documents by this value,
 *                              which is what keeps storage small and queries fast.
 *  - granularity: "seconds"   (sensors emit at ~1Hz or faster)
 *  - measurements live at the top level (`value`, optionally more fields)
 */
async function ensureTelemetryCollection(database) {
  const existing = await database.listCollections({ name: TELEMETRY }).toArray();
  if (existing.length === 0) {
    const opts = {
      timeseries: {
        timeField: 'timestamp',
        metaField: 'metadata',
        granularity: 'seconds',
      },
    };
    if (TTL > 0) opts.expireAfterSeconds = TTL;
    await database.createCollection(TELEMETRY, opts);
    console.log(`[db] created time-series collection "${TELEMETRY}"`);
  } else {
    console.log(`[db] time-series collection "${TELEMETRY}" already exists`);
  }

  // Secondary index: fast "latest readings for sensor X" lookups.
  await database
    .collection(TELEMETRY)
    .createIndex({ 'metadata.sensorId': 1, timestamp: -1 });
}

async function connect() {
  client = new MongoClient(MONGO_URI, { maxPoolSize: 20 });
  await client.connect();
  db = client.db(MONGO_DB);

  const info = await db.admin().serverInfo();
  const major = parseInt(info.version.split('.')[0], 10);
  if (major < 5) {
    throw new Error(`MongoDB ${info.version} found; Time-Series collections need 5.0+`);
  }
  console.log(`[db] connected to MongoDB ${info.version} (${MONGO_DB})`);

  await ensureTelemetryCollection(db);
  return db;
}

function getTelemetry() {
  if (!db) throw new Error('Database not connected');
  return db.collection(TELEMETRY);
}

async function close() {
  if (client) await client.close();
}

module.exports = { connect, getTelemetry, close };
