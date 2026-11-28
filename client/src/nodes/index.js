import DataSourceNode from './DataSourceNode.jsx';
import MathNode from './MathNode.jsx';
import ActionNode from './ActionNode.jsx';

export const nodeTypes = {
  dataSource: DataSourceNode,
  math: MathNode,
  action: ActionNode,
};

// Default `data` for each node type when dropped on the canvas.
export const defaultData = {
  dataSource: { sensorId: '' },
  math: { operation: 'movingAverage', window: 5 },
  action: { actionType: 'alert', message: '' },
};
