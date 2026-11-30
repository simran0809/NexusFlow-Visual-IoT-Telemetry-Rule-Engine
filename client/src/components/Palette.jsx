// src/components/Palette.jsx
import React from 'react';
import { useReactFlow } from '@xyflow/react';

// Simple palette of draggable node templates
export const Palette = () => {
  const { addNodes } = useReactFlow();
  const createNode = (type) => {
    const id = `${type}-${Date.now()}`;
    const position = { x: 0, y: 0 };
    const data = {};
    // default data per type
    if (type === 'dataSource') data.sensorId = 'turbine-01';
    if (type === 'math') data.operation = 'movingAvg';
    if (type === 'action') data.action = 'webhook';
    addNodes({ id, type, position, data });
  };
  return (
    <div className="palette dark">
      <h4>Node Palette</h4>
      <button onClick={() => createNode('dataSource')}>Data Source</button>
      <button onClick={() => createNode('math')}>Math / Filter</button>
      <button onClick={() => createNode('action')}>Action Trigger</button>
    </div>
  );
};
