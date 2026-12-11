// Ensure telemetry collection similar to real DB
async function ensureTelemetryCollection(database) {
  const existing = await database.listCollections({ name: 'telemetry' }).toArray();
  if (existing.length === 0) {
    const opts = {
      timeseries: {
        timeField: 'timestamp',
        metaField: 'metadata',
        granularity: 'seconds',
      },
    };
    await database.createCollection('telemetry', opts);
    console.log('[db] created in‑memory time-series collection "telemetry"');
  }
  await database.collection('telemetry').createIndex({ 'metadata.sensorId': 1, timestamp: -1 });
}

const { MongoMemoryServer } = require('mongodb-memory-server');
const { MongoClient } = require('mongodb');

let mongod; // MongoMemoryServer instance
let client;
let db;

/** Start an in‑memory MongoDB server and connect the client */
async function connect() {
  mongod = await MongoMemoryServer.create({ instance: { dbName: 'vgb' } });
  const uri = mongod.getUri();
  client = new MongoClient(uri, { maxPoolSize: 20 });
  await client.connect();
  db = client.db('vgb');
  console.log('[db] connected to in‑memory MongoDB');
  await ensureTelemetryCollection(db);
  return db;
}

function getTelemetry() {
  if (!db) throw new Error('Database not connected');
  return db.collection('telemetry');
}

async function close() {
  if (client) await client.close();
  if (mongod) await mongod.stop();
}

function getDb() {
  if (!db) throw new Error('Database not connected');
  return db;
}

module.exports = { connect, getTelemetry, close, getDb };

