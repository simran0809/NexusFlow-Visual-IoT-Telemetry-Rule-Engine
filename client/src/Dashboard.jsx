import { useCallback, useEffect, useMemo, useState } from 'react';

async function fetchJson(url) {
  const response = await fetch(url);
  const body = await response.text();
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    throw new Error(`Invalid JSON response (${response.status})`);
  }
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function formatTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

function describeAlert(alert) {
  if (alert.error) return alert.error;
  if (typeof alert.payload === 'string') return alert.payload;
  const detail = alert.payload?.message ?? alert.payload?.value ?? alert.payload?.sensorId;
  return detail == null ? 'Rule action triggered' : String(detail);
}

export default function Dashboard() {
  const [data, setData] = useState({ sensors: [], readings: [], alerts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [sensorData, telemetryData, alertData] = await Promise.all([
        fetchJson('/api/sensors'),
        fetchJson('/api/telemetry?limit=8'),
        fetchJson('/api/alerts'),
      ]);
      setData({
        sensors: sensorData.sensors || [],
        readings: telemetryData.readings || [],
        alerts: alertData.alerts || [],
      });
      setError('');
      setUpdatedAt(new Date());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, [refresh]);

  const totalReadings = useMemo(
    () => data.sensors.reduce((total, sensor) => total + (sensor.count || 0), 0),
    [data.sensors]
  );

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <a className="dashboard-brand" href="/" aria-label="NexusFlow dashboard">
          <span className="brand-mark">NF</span>
          <span>
            <strong>NexusFlow</strong>
            <small>TELEMETRY OVERVIEW</small>
          </span>
        </a>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <a className="dashboard-nav-active" href="/">Overview</a>
          <a href="/studio">Rule Studio</a>
        </nav>
        <div className="dashboard-header-actions">
          <span className={`service-status ${error ? 'service-offline' : loading ? 'service-loading' : 'service-online'}`}>
            <span />
            {error ? 'API unavailable' : loading ? 'Connecting…' : 'System online'}
          </span>
          <button type="button" onClick={refresh} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-intro">
          <div className="dashboard-intro-copy">
            <p className="dashboard-eyebrow">NEXUSFLOW / OPERATIONS</p>
            <h1>Telemetry at a glance</h1>
            <p className="dashboard-subtitle">
              A live view of your sensor fleet, incoming signals, and rule activity.
            </p>
          </div>
          <div className="dashboard-intro-actions">
            <p className="dashboard-updated">
              <span className="updated-indicator" />
              {updatedAt ? `Updated ${updatedAt.toLocaleTimeString()}` : 'Waiting for data'}
            </p>
            <a className="dashboard-primary-link" href="/studio">
              Open Rule Studio <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        {error && (
          <div className="dashboard-error" role="alert">
            <strong>Couldn’t load dashboard data.</strong> {error}
          </div>
        )}

        <div className={`dashboard-sync-bar${error ? ' dashboard-sync-error' : loading ? ' dashboard-sync-loading' : ''}`} role="status">
          <span className="sync-indicator" />
          <strong>{error ? 'Telemetry connection needs attention' : loading ? 'Syncing telemetry' : 'Live telemetry connected'}</strong>
          <span className="sync-detail">{error ? 'Live sync resumes when the API is reachable' : 'Dashboard refreshes every 30 seconds'}</span>
        </div>

        <section className="dashboard-stats" aria-label="Telemetry summary">
          <article className="dashboard-stat">
            <span className="stat-icon stat-cyan" aria-hidden="true">◉</span>
            <div><p>Connected sensors</p><strong>{data.sensors.length.toLocaleString()}</strong></div>
            <span className="stat-caption">Unique sensor streams</span>
          </article>
          <article className="dashboard-stat">
            <span className="stat-icon stat-violet" aria-hidden="true">⌁</span>
            <div><p>Telemetry readings</p><strong>{totalReadings.toLocaleString()}</strong></div>
            <span className="stat-caption">Readings stored across sensors</span>
          </article>
          <article className="dashboard-stat">
            <span className="stat-icon stat-amber" aria-hidden="true">!</span>
            <div><p>Alerts recorded</p><strong>{data.alerts.length}</strong></div>
            <span className="stat-caption">Alerts received by the rule engine</span>
          </article>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-eyebrow">LIVE INVENTORY</p>
              <h2>Sensor streams</h2>
            </div>
            <span>{data.sensors.length} {data.sensors.length === 1 ? 'sensor' : 'sensors'}</span>
          </div>
          {data.sensors.length ? (
            <div className="sensor-grid">
              {data.sensors.map((sensor) => (
                <article className="sensor-card" key={sensor.sensorId}>
                  <div className="sensor-card-top">
                    <span className="sensor-health">
                      <span className="sensor-indicator" />
                      <span>TRACKED</span>
                    </span>
                    <span className="sensor-type">{sensor.deviceType || 'generic'}</span>
                  </div>
                  <h3>{sensor.sensorId}</h3>
                  <p className="sensor-value">
                    {sensor.lastValue ?? '—'} <span>{sensor.unit || ''}</span>
                  </p>
                  <div className="sensor-card-footer">
                    <span>{(sensor.count || 0).toLocaleString()} readings</span>
                    <span>Last seen {formatTime(sensor.lastSeen)}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty">
              {loading ? 'Loading sensor streams…' : 'No sensor data yet. Start a sensor or send telemetry to see it here.'}
            </div>
          )}
        </section>

        <section className="dashboard-section readings-section">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-eyebrow">LATEST ACTIVITY</p>
              <h2>Recent readings</h2>
            </div>
            <a href="/studio">Open Rule Studio <span aria-hidden="true">→</span></a>
          </div>
          <div className="readings-table-wrap">
            <table className="readings-table">
              <thead>
                <tr><th>Sensor</th><th>Value</th><th>Device</th><th>Received</th></tr>
              </thead>
              <tbody>
                {data.readings.map((reading, index) => (
                  <tr key={reading._id || `${reading.metadata?.sensorId}-${reading.timestamp}-${index}`}>
                    <td>{reading.metadata?.sensorId || 'Unknown sensor'}</td>
                    <td className="reading-value">
                      {reading.value ?? '—'} <span>{reading.metadata?.unit || ''}</span>
                    </td>
                    <td>{reading.metadata?.deviceType || 'generic'}</td>
                    <td>{formatTime(reading.timestamp)}</td>
                  </tr>
                ))}
                {!data.readings.length && (
                  <tr><td colSpan="4" className="table-empty">
                    {loading ? 'Loading readings…' : 'No telemetry readings available.'}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dashboard-section alerts-section">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-eyebrow">RULE ENGINE</p>
              <h2>Recent alerts</h2>
            </div>
            <span>{data.alerts.length} {data.alerts.length === 1 ? 'alert' : 'alerts'}</span>
          </div>
          {data.alerts.length ? (
            <div className="alert-list">
              {data.alerts.slice(0, 6).map((alert, index) => {
                const status = String(alert.status || 'pending').toLowerCase();
                const statusTone = status === 'failed'
                  ? 'alert-status-failed'
                  : status === 'pending' || status === 'retrying'
                    ? 'alert-status-pending'
                    : 'alert-status-ok';
                return (
                  <article className="alert-item" key={alert._id || `${alert.ruleId}-${alert.nodeId}-${alert.timestamp}-${index}`}>
                    <span className={`alert-status ${statusTone}`}>
                      <span />
                      {status}
                    </span>
                    <div className="alert-details">
                      <strong>{alert.ruleId || 'Unknown rule'}</strong>
                      <span>{describeAlert(alert)}</span>
                    </div>
                    <span className="alert-node">{alert.nodeId || '—'}</span>
                    <time className="alert-time" dateTime={alert.timestamp || undefined}>
                      {formatTime(alert.timestamp)}
                    </time>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="dashboard-empty">
              {loading ? 'Loading alerts…' : 'No alerts recorded. Triggered rule actions will appear here.'}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
