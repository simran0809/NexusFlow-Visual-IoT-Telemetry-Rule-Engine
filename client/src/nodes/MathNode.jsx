import { Handle, Position, useReactFlow } from '@xyflow/react';

export const MATH_OPS = [
  { value: 'movingAverage', label: 'Moving average', param: 'window', paramLabel: 'Window (samples)', def: 5 },
  { value: 'threshold', label: 'Threshold check', param: 'threshold', paramLabel: 'Threshold (>)', def: 80 },
  { value: 'min', label: 'Rolling min', param: 'window', paramLabel: 'Window (samples)', def: 10 },
  { value: 'max', label: 'Rolling max', param: 'window', paramLabel: 'Window (samples)', def: 10 },
  { value: 'scale', label: 'Scale (× factor)', param: 'factor', paramLabel: 'Factor', def: 1 },
];

export default function MathNode({ id, data, selected }) {
  const { updateNodeData } = useReactFlow();
  const op = MATH_OPS.find((o) => o.value === data.operation) || MATH_OPS[0];

  const onOpChange = (e) => {
    const next = MATH_OPS.find((o) => o.value === e.target.value);
    updateNodeData(id, { operation: next.value, [next.param]: data[next.param] ?? next.def });
  };

  return (
    <div className={`vgb-node vgb-math ${selected ? 'is-selected' : ''}`}>
      <Handle type="target" position={Position.Left} />
      <div className="vgb-node-header">
        <div className="vgb-node-title">🧮 Math Operation</div>
        <span className="vgb-chip chip-math">OP</span>
      </div>
      <label>
        Operation
        <select className="nodrag" value={op.value} onChange={onOpChange}>
          {MATH_OPS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        {op.paramLabel}
        <input
          className="nodrag"
          type="number"
          value={data[op.param] ?? op.def}
          onChange={(e) => updateNodeData(id, { [op.param]: Number(e.target.value) })}
        />
      </label>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
