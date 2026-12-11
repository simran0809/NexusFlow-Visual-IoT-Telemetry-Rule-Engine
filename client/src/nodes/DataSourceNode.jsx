import { useEffect, useState } from 'react';
import { Handle, Position, useReactFlow } from '@xyflow/react';

export default function DataSourceNode({ id, data, selected, isActive }) {
  const { updateNodeData } = useReactFlow();
  const [sensors, setSensors] = useState([]);

  useEffect(() => {
    fetch('/api/sensors')
      .then((response) => (response.ok ? response.json() : { sensors: [] }))
      .then((payload) => setSensors(payload.sensors || []))
      .catch(() => {});
  }, []);

  return (
    <div className={`vgb-node vgb-source ${selected ? 'is-selected' : ''} ${isActive ? 'active-node' : ''}`}>
      <div className="vgb-node-header">
        <div className="vgb-node-title">📡 Data Source</div>
        <span className="vgb-chip chip-source">SRC</span>
      </div>
      <label>
        Sensor ID
        <input
          className="nodrag"
          list={`sensors-${id}`}
          value={data.sensorId || ''}
          placeholder="turbine-1.rpm"
          onChange={(event) => updateNodeData(id, { sensorId: event.target.value })}
        />
        <datalist id={`sensors-${id}`}>
          {sensors.map((sensor) => (
            <option key={sensor.sensorId} value={sensor.sensorId} />
          ))}
        </datalist>
      </label>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
