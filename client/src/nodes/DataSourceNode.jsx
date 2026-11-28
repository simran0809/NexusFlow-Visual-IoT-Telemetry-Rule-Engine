import { useEffect, useState } from 'react';
import { Handle, Position, useReactFlow } from '@xyflow/react';

export default function DataSourceNode({ id, data }) {
  const { updateNodeData } = useReactFlow();
  const [sensors, setSensors] = useState([]);

  useEffect(() => {
    fetch('/api/sensors')
      .then((r) => (r.ok ? r.json() : { sensors: [] }))
      .then((d) => setSensors(d.sensors || []))
      .catch(() => {});
  }, []);

  return (
    <div className="vgb-node vgb-source">
      <div className="vgb-node-title">📡 Data Source</div>
      <label>
        Sensor ID
        <input
          className="nodrag"
          list={`sensors-${id}`}
          value={data.sensorId || ''}
          placeholder="turbine-1.rpm"
          onChange={(e) => updateNodeData(id, { sensorId: e.target.value })}
        />
        <datalist id={`sensors-${id}`}>
          {sensors.map((s) => (
            <option key={s.sensorId} value={s.sensorId} />
          ))}
        </datalist>
      </label>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
