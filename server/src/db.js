const { MongoClient } = require('mongodb');

// If the environment variable USE_IN_MEMORY=1 is set, delegate all DB operations
// to the in‑memory MongoDB implementation (dbMemory.js) and skip the rest of this file.
if (process.env.USE_IN_MEMORY === '1') {
  module.exports = require('./dbMemory');
  // Prevent the rest of the file from being evaluated.
  return;
}

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const MONGO_DB = process.env.MONGO_DB || 'vgb';
const TTL = parseInt(process.env.TELEMETRY_TTL_SECONDS || '0', 10);

const TELEMETRY = 'telemetry';

/**
 * Ensure the time‑series collection exists. This helper is used by both the real
 * and in‑memory DB implementations.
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
  await database.collection(TELEMETRY).createIndex({ 'metadata.sensorId': 1, timestamp: -1 });
}

let client;
let db;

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

/** Get the raw MongoDB database handle */
function getDb() {
  if (!db) throw new Error('Database not connected');
  return db;
}

module.exports = { connect, getTelemetry, close, getDb };
