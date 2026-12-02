// Export node types mapping for React Flow
import DataSourceNode from './DataSourceNode.jsx';
import MathNode from './MathNode.jsx';
import ActionNode from './ActionNode.jsx';

export const nodeTypes = {
  dataSource: DataSourceNode,
  math: MathNode,
  action: ActionNode,
};

// Provide default data shape for each node type (used when new node is dropped)
export const defaultData = {
  dataSource: { sensorId: '' },
  math: { operation: 'movingAverage', window: 5, threshold: 0, comparator: '>', min: 0, max: 100 },
  action: { actionType: 'webhook', url: '', payload: '{}', severity: 'info', cooldown: 0 },
};
