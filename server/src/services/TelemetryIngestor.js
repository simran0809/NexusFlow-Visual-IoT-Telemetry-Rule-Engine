// server/src/services/TelemetryIngestor.js
/**
 * High‑throughput bulk ingestion buffer for telemetry readings.
 * Uses MongoDB time‑series collection "telemetry".
 * Buffers up to `maxBatch` documents and flushes every `flushInterval` ms.
 */
class TelemetryIngestor {
  /**
   * @param {object} source - either a MongoDB Db instance (has collection()) or a collection directly
   */
  constructor(source) {
    if (typeof source.collection === 'function') {
      this.collection = source.collection('telemetry');
    } else {
      // assume source is already the collection (in‑memory fallback)
      this.collection = source;
    }
    this.buffer = [];
    this.maxBatch = 2000; // tune for ~5k writes/sec
    this.flushIntervalMs = 200; // flush 5 times per second
    this.flushTimer = setInterval(() => this.flush(), this.flushIntervalMs);
  }

  push(reading) {
    this.buffer.push({
      timestamp: new Date(reading.timestamp || Date.now()),
      metadata: {
        sensorId: reading.sensorId,
        deviceType: reading.deviceType || 'unknown',
        unit: reading.unit || '',
      },
      value: reading.value,
    });
    if (this.buffer.length >= this.maxBatch) this.flush();
  }

  async flush() {
    if (!this.buffer.length) return;
    const batch = this.buffer.splice(0, this.maxBatch);
    try {
      await this.collection.insertMany(batch, { ordered: false });
    } catch (e) {
      console.error('Telemetry bulk insert error', e);
    }
  }
}

module.exports = TelemetryIngestor;
