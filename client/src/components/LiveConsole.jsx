import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

/**
 * Collapsible real-time event console wired to the backend Socket.IO stream
 * plus local studio events (validation, rule deploys).
 */
export default function LiveConsole({ events = [], onClear, onClose }) {
  const [wsConnected, setWsConnected] = useState(false);
  const [wsEvents, setWsEvents] = useState([]);

  useEffect(() => {
    const socket = io('/', { transports: ['websocket', 'polling'] });

    socket.on('connect', () => setWsConnected(true));
    socket.on('disconnect', () => setWsConnected(false));
    socket.on('ruleFired', (evt) => {
      setWsEvents((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time: new Date().toLocaleTimeString(),
          kind: 'fire',
          text: `Rule "${evt.ruleId}" · node ${evt.nodeId} fired → ${JSON.stringify(evt.payload)}`,
        },
        ...prev.slice(0, 49),
      ]);
    });

    return () => socket.disconnect();
  }, []);

  const merged = [...events, ...wsEvents].slice(0, 60);

  const handleClear = () => {
    setWsEvents([]);
    if (onClear) onClear();
  };

  return (
    <section className="live-console" aria-label="Live telemetry console">
      <div className="console-header">
        <div className="console-title">
          <span className={`dot ${wsConnected ? 'ok' : 'bad'}`} />
          <span>LIVE TELEMETRY &amp; RULE CONSOLE</span>
          <span className="console-badge">{wsConnected ? 'WS STREAMING' : 'WS OFFLINE'}</span>
        </div>
        <div className="console-actions">
          <button type="button" onClick={handleClear}>Clear</button>
          <button type="button" onClick={onClose}>Hide</button>
        </div>
      </div>

      <div className="console-body">
        {merged.length === 0 ? (
          <div className="console-empty">
            Listening for <code>ruleFired</code> WebSocket events and studio actions…
          </div>
        ) : (
          merged.map((entry) => (
            <div key={entry.id} className={`console-line console-${entry.kind || 'info'}`}>
              <span className="console-time">[{entry.time}]</span>
              <span className="console-msg">{entry.text}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
