import { useReactFlow } from '@xyflow/react';
import { MATH_OPS } from '../nodes/MathNode.jsx';

/** Inspector drawer synchronized with the currently selected node. */
export default function Inspector({ selectedNode, onClose }) {
  const { updateNodeData } = useReactFlow();

  if (!selectedNode) return null;
  const data = selectedNode.data || {};

  const updateField = (field, rawValue, isNumeric = false) => {
    const value = isNumeric ? (rawValue === '' ? '' : Number(rawValue)) : rawValue;
    updateNodeData(selectedNode.id, { [field]: value });
  };

  const renderFields = () => {
    switch (selectedNode.type) {
      case 'dataSource':
        return (
          <label>
            Sensor ID
            <input
              className="nodrag"
              value={data.sensorId || ''}
              onChange={(e) => updateField('sensorId', e.target.value)}
              placeholder="turbine-1.temp"
            />
          </label>
        );
      case 'math': {
        const currentOp = MATH_OPS.find((o) => o.value === data.operation) || MATH_OPS[0];
        return (
          <>
            <label>
              Operation
              <select
                value={currentOp.value}
                onChange={(e) => {
                  const next = MATH_OPS.find((o) => o.value === e.target.value);
                  updateNodeData(selectedNode.id, {
                    operation: next.value,
                    [next.param]: data[next.param] ?? next.def,
                  });
                }}
              >
                {MATH_OPS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              {currentOp.paramLabel}
              <input
                type="number"
                value={data[currentOp.param] ?? currentOp.def}
                onChange={(e) => updateField(currentOp.param, e.target.value, true)}
              />
            </label>

            {currentOp.value === 'threshold' && (
              <label>
                Comparator
                <select
                  value={data.comparator || '>'}
                  onChange={(e) => updateField('comparator', e.target.value)}
                >
                  <option value=">">&gt; Greater than</option>
                  <option value="<">&lt; Less than</option>
                  <option value=">=">&gt;= At least</option>
                  <option value="<=">&lt;= At most</option>
                  <option value="==">== Equal</option>
                </select>
              </label>
            )}
          </>
        );
      }
      case 'action': {
        const kind = data.actionType || 'alert';
        return (
          <>
            <label>
              Action Type
              <select
                value={kind}
                onChange={(e) => updateField('actionType', e.target.value)}
              >
                <option value="alert">Alert (log)</option>
                <option value="webhook">Webhook POST</option>
              </select>
            </label>

            {kind === 'webhook' ? (
              <>
                <label>
                  Webhook URL
                  <input
                    value={data.url || ''}
                    onChange={(e) => updateField('url', e.target.value)}
                    placeholder="https://example.com/hook"
                  />
                </label>
                <label>
                  Payload (JSON)
                  <textarea
                    value={data.payload || '{}'}
                    onChange={(e) => updateField('payload', e.target.value)}
                    rows={3}
                  />
                </label>
              </>
            ) : (
              <label>
                Alert Message
                <input
                  value={data.message || ''}
                  onChange={(e) => updateField('message', e.target.value)}
                  placeholder="Turbine overheating!"
                />
              </label>
            )}

            <label>
              Cooldown (sec)
              <input
                type="number"
                min="0"
                value={data.cooldown ?? 0}
                onChange={(e) => updateField('cooldown', e.target.value, true)}
              />
            </label>
          </>
        );
      }
      default:
        return null;
    }
  };

  const title =
    selectedNode.type === 'dataSource'
      ? 'Data Source'
      : selectedNode.type === 'math'
        ? 'Math Operation'
        : 'Action Trigger';

  return (
    <aside className="inspector" aria-label="Node inspector">
      <header>
        <div className="inspector-heading">
          <span className={`node-tag node-tag-${selectedNode.type}`}>{selectedNode.id}</span>
          <h3>{title}</h3>
        </div>
        <button type="button" onClick={onClose} aria-label="Close inspector">
          ✕
        </button>
      </header>
      <form className="inspector-form" onSubmit={(e) => e.preventDefault()}>
        {renderFields()}
      </form>
    </aside>
  );
}
