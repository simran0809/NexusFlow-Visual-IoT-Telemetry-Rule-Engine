// src/components/ConsoleDrawer.jsx
import React from 'react';
import './ConsoleDrawer.css';

export const ConsoleDrawer = ({ logLines }) => {
  const [open, setOpen] = React.useState(true);

  return (
    <div className={`console-drawer ${open ? 'open' : 'closed'}`}>
      <div className="header" onClick={() => setOpen(!open)}>
        <strong>Live Console {open ? '▼' : '►'}</strong>
      </div>
      {open && (
        <pre className="log-content">
          {logLines.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </pre>
      )}
    </div>
  );
};
