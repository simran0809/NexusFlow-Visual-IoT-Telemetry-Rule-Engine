// Graph validation: cycles and illegal connections
export function validateGraph(nodes, edges) {
  const nodeMap = {};
  nodes.forEach((n) => (nodeMap[n.id] = n.type));

  // Build adjacency list
  const adj = {};
  nodes.forEach((n) => (adj[n.id] = []));
  edges.forEach((e) => {
    const srcType = nodeMap[e.source];
    const tgtType = nodeMap[e.target];
    // Disallow Action as source
    if (srcType === 'action')
      throw new Error(`Action node "${e.source}" cannot be a source`);
    // Disallow DataSource as target
    if (tgtType === 'dataSource')
      throw new Error(`Data Source node "${e.target}" cannot be a target`);
    adj[e.source].push(e.target);
  });

  // Detect cycles via DFS
  const visited = new Set();
  const stack = new Set();
  const dfs = (v) => {
    if (stack.has(v)) throw new Error('Graph contains a cycle');
    if (visited.has(v)) return;
    visited.add(v);
    stack.add(v);
    adj[v].forEach(dfs);
    stack.delete(v);
  };

  nodes.forEach((n) => dfs(n.id));
}
