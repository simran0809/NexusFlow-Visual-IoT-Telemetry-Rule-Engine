import { Handle, Position, useReactFlow } from '@xyflow/react';

export default function ActionNode({ id, data, selected }) {
  const { updateNodeData } = useReactFlow();
  const kind = data.actionType || 'alert';

  return (
    <div className={`vgb-node vgb-action ${selected ? 'is-selected' : ''}`}>
      <Handle type="target" position={Position.Left} />
      <div className="vgb-node-header">
        <div className="vgb-node-title">⚡ Action Trigger</div>
        <span className="vgb-chip chip-action">ACT</span>
      </div>
      <label>
        Type
        <select
          className="nodrag"
          value={kind}
          onChange={(e) => updateNodeData(id, { actionType: e.target.value })}
        >
          <option value="alert">Alert</option>
          <option value="webhook">Webhook</option>
        </select>
      </label>
      {kind === 'webhook' ? (
        <label>
          Webhook URL
          <input
            className="nodrag"
            value={data.url || ''}
            placeholder="https://example.com/hook"
            onChange={(e) => updateNodeData(id, { url: e.target.value })}
          />
        </label>
      ) : (
        <label>
          Message
          <input
            className="nodrag"
            value={data.message || ''}
            placeholder="Turbine overheating!"
            onChange={(e) => updateNodeData(id, { message: e.target.value })}
          />
        </label>
      )}
    </div>
  );
}
