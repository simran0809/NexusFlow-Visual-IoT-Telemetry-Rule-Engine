// server/src/models/telemetry.js
module.exports = async function ensureTelemetryCollection(db) {
  const collInfo = await db.listCollections({ name: 'telemetry' }).next();
  if (!collInfo) {
    await db.createCollection('telemetry', {
      timeseries: {
        timeField: 'timestamp',
        metaField: 'metadata',
        granularity: 'seconds',
      },
    });
    console.log('Created time‑series collection "telemetry"');
  } else {
    console.log('Telemetry collection already exists');
  }
};
