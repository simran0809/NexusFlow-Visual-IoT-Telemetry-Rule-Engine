// RuleCompilerService.js
// Parses a rule graph JSON, builds an RxJS pipeline, and returns an Observable.
// Uses Subject per data source and connects operators according to node types.

const { Subject, from } = require('rxjs');
const { map, filter, scan, bufferCount, throttleTime, share } = require('rxjs/operators');

/**
 * Validate that the graph is a DAG and contains only allowed connections.
 * Throws an Error with a descriptive message if invalid.
 */
function validateGraph(graph) {
  const { nodes, edges } = graph;
  // Build adjacency list
  const adj = {};
  nodes.forEach(n => (adj[n.id] = []));
  edges.forEach(e => {
    if (!adj[e.source]) throw new Error(`Invalid edge source ${e.source}`);
    adj[e.source].push(e.target);
  });
  // Detect cycles via DFS
  const visited = new Set();
  const recStack = new Set();
  function dfs(v) {
    if (recStack.has(v)) throw new Error('Graph contains a cycle');
    if (visited.has(v)) return;
    visited.add(v);
    recStack.add(v);
    for (const nb of adj[v]) dfs(nb);
    recStack.delete(v);
  }
  nodes.forEach(n => dfs(n.id));
  // Additional rule‑specific validation could be added here.
}

/**
 * Topologically sort the graph nodes.
 * Returns an array of node ids in execution order.
 */
function topologicalSort(graph) {
  const { nodes, edges } = graph;
  const indeg = {};
  nodes.forEach(n => (indeg[n.id] = 0));
  edges.forEach(e => indeg[e.target]++);
  const queue = [];
  for (const id in indeg) if (indeg[id] === 0) queue.push(id);
  const order = [];
  while (queue.length) {
    const v = queue.shift();
    order.push(v);
    edges
      .filter(e => e.source === v)
      .forEach(e => {
        indeg[e.target]--;
        if (indeg[e.target] === 0) queue.push(e.target);
      });
  }
  if (order.length !== nodes.length) throw new Error('Cycle detected during topological sort');
  return order;
}

/**
 * Build an RxJS pipeline based on the node definitions.
 * Returns a Subject that external code can feed data into (for DataSource nodes).
 */
function buildPipeline(ruleGraph) {
  validateGraph(ruleGraph);
  const order = topologicalSort(ruleGraph);
  const nodeMap = {};
  // Create a Subject for each DataSource node
  ruleGraph.nodes.forEach(node => {
    if (node.type === 'dataSource') {
      nodeMap[node.id] = new Subject();
    }
  });

  // Helper to get observable for a node (creates lazily if needed)
  function getObservable(nodeId) {
    if (nodeMap[nodeId]) return nodeMap[nodeId];
    const node = ruleGraph.nodes.find(n => n.id === nodeId);
    if (!node) throw new Error(`Node ${nodeId} not found`);
    // Gather upstream observables
    const upstreamEdges = ruleGraph.edges.filter(e => e.target === nodeId);
    const upstreamObs = upstreamEdges.map(e => getObservable(e.source));
    let obs = from([]);
    if (upstreamObs.length === 1) {
      obs = upstreamObs[0];
    } else if (upstreamObs.length > 1) {
      // merge multiple streams
      const { merge } = require('rxjs');
      obs = merge(...upstreamObs);
    }
    // Apply operator based on node.type and node.data
    switch (node.type) {
      case 'math':
        obs = applyMathOperator(obs, node.data);
        break;
      case 'action':
        // Action nodes are side‑effects; we simply tap and forward the payload.
        const { tap } = require('rxjs/operators');
        obs = obs.pipe(
          tap(payload => {
            // Emit a live event via WebSocket (handled elsewhere)
            // Placeholder – the caller will subscribe and emit to socket.
          })
        );
        break;
      default:
        throw new Error(`Unsupported node type ${node.type}`);
    }
    // Share so downstream branches see same events
    nodeMap[nodeId] = obs.pipe(share());
    return nodeMap[nodeId];
  }

  // Build pipelines for all nodes according to order
  order.forEach(id => getObservable(id));

  return nodeMap; // map of nodeId => observable/subject
}

function applyMathOperator(source$, data = {}) {
  const op = data.op || data.operation;
  switch (op) {
    case 'movingAverage': {
      const win = Math.max(1, Number(data.window) || 5);
      return source$.pipe(
        bufferCount(win, 1),
        map(arr => arr.reduce((a, b) => a + b, 0) / arr.length)
      );
    }
    case 'min': {
      const win = Math.max(1, Number(data.window) || 10);
      return source$.pipe(
        bufferCount(win, 1),
        map(arr => Math.min(...arr))
      );
    }
    case 'max': {
      const win = Math.max(1, Number(data.window) || 10);
      return source$.pipe(
        bufferCount(win, 1),
        map(arr => Math.max(...arr))
      );
    }
    case 'scale': {
      const factor = Number(data.factor ?? 1);
      return source$.pipe(map(v => v * factor));
    }
    case 'threshold':
      return source$.pipe(
        filter(v => {
          const cmp = data.comparator || '>';
          const val = Number(data.threshold ?? 0);
          switch (cmp) {
            case '>':
              return v > val;
            case '<':
              return v < val;
            case '>=':
              return v >= val;
            case '<=':
              return v <= val;
            case '==':
              return v == val;
            default:
              return false;
          }
        })
      );
    case 'delta':
      return source$.pipe(
        scan((prev, cur) => ({ delta: cur - prev.cur, cur }), { delta: 0, cur: 0 }),
        map(res => res.delta)
      );
    case 'clamp':
      return source$.pipe(
        map(v => Math.min(Math.max(v, Number(data.min ?? 0)), Number(data.max ?? 100)))
      );
    default:
      throw new Error(`Unsupported math operator ${op}`);
  }
}

module.exports = { buildPipeline, validateGraph, topologicalSort };
