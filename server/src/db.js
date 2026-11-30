const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const MONGO_DB = process.env.MONGO_DB || 'vgb';
const TTL = parseInt(process.env.TELEMETRY_TTL_SECONDS || '0', 10);

const TELEMETRY = 'telemetry';

let client;
let db;
let inMemoryTelemetry = [];

function matchesWhere(doc, query) {
  return Object.entries(query || {}).every(([path, expected]) => {
    const value = path.split('.').reduce((current, key) => current?.[key], doc);
    if (expected && typeof expected === 'object' && !(expected instanceof Date)) {
      if ('$gte' in expected && (!(value instanceof Date) || value < expected.$gte)) return false;
      if ('$lte' in expected && (!(value instanceof Date) || value > expected.$lte)) return false;
      return true;
    }
    return value === expected;
  });
}

function createMemoryCollection() {
  return {
    async insertOne(doc) {
      inMemoryTelemetry.push(doc);
      return { insertedId: null };
    },
    async insertMany(docs) {
      inMemoryTelemetry.push(...docs);
      return { insertedCount: docs.length };
    },
    async createIndex() {},
    find(query = {}) {
      let rows = inMemoryTelemetry.filter((doc) => matchesWhere(doc, query));
      return {
        sort(spec) {
          const [[path, direction]] = Object.entries(spec);
          rows = [...rows].sort((a, b) => {
            const av = path.split('.').reduce((current, key) => current?.[key], a);
            const bv = path.split('.').reduce((current, key) => current?.[key], b);
            if (av === bv) return 0;
            return (av > bv ? 1 : -1) * direction;
          });
          return this;
        },
        limit(count) {
          rows = rows.slice(0, count);
          return this;
        },
        async toArray() {
          return rows;
        },
      };
    },
    aggregate(pipeline) {
      let rows = inMemoryTelemetry.map((doc) => ({ ...doc }));
      for (const stage of pipeline) {
        if (stage.$sort) {
          const [[path, direction]] = Object.entries(stage.$sort);
          rows.sort((a, b) => {
            const av = path.split('.').reduce((current, key) => current?.[key], a);
            const bv = path.split('.').reduce((current, key) => current?.[key], b);
            if (av === bv) return 0;
            return (av > bv ? 1 : -1) * direction;
          });
        }
        if (stage.$group) {
          const groups = new Map();
          for (const doc of rows) {
            const sensorId = doc.metadata?.sensorId;
            if (!groups.has(sensorId)) {
              groups.set(sensorId, {
                _id: sensorId,
                deviceType: doc.metadata?.deviceType,
                unit: doc.metadata?.unit,
                lastValue: doc.value,
                lastSeen: doc.timestamp,
                count: 1,
              });
            } else {
              groups.get(sensorId).count += 1;
            }
          }
          rows = [...groups.values()];
        }
      }
      return {
        async toArray() {
          return rows;
        },
      };
    },
  };
}

let memoryCollection;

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
  try {
    await client.connect();
    db = client.db(MONGO_DB);

    const info = await db.admin().serverInfo();
    const major = parseInt(info.version.split('.')[0], 10);
    if (major < 5) {
      throw new Error(`MongoDB ${info.version} found; Time-Series collections need 5.0+`);
    }
    console.log(`[db] connected to MongoDB ${info.version} (${MONGO_DB})`);

    await ensureTelemetryCollection(db);
  } catch (error) {
    console.warn(`[db] MongoDB unavailable (${error.message}); using local in-memory telemetry`);
    db = null;
    memoryCollection = createMemoryCollection();
  }
  return db;
}

function getTelemetry() {
  if (db) return db.collection(TELEMETRY);
  if (!memoryCollection) memoryCollection = createMemoryCollection();
  return memoryCollection;
}

async function close() {
  if (client) await client.close();
}

module.exports = { connect, getTelemetry, close };
