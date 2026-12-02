// RuleRegistry.js
// Holds active rule pipelines, supports hot‑swap and versioning.

const { buildPipeline } = require('./RuleCompilerService');
const { getDb } = require('../db'); // simple helper to get db connection
const { Server } = require('socket.io');

// In‑memory map: ruleId -> { version, subscription, subjects }
const registry = new Map();

/** Initialize WebSocket server (called from index.js) */
let io = null;
function initWebSocket(httpServer) {
  io = new Server(httpServer, { cors: { origin: '*', methods: ['GET', 'POST'] } });
  io.on('connection', (socket) => {
    console.log('[ws] client connected');
    socket.on('disconnect', () => console.log('[ws] client disconnected'));
  });
}

/** Deploy a new rule version */
async function deployRule(ruleId, graph) {
  // Stop previous version if exists
  const existing = registry.get(ruleId);
  if (existing && existing.subscription) {
    existing.subscription.unsubscribe();
  }
  // Build new pipeline
  const nodeMap = buildPipeline({ ruleId, nodes: graph.nodes, edges: graph.edges });
  // Subscribe to all action nodes to emit events via WebSocket
  const actionNodeIds = graph.nodes.filter((n) => n.type === 'action').map((n) => n.id);
  const subscriptions = [];
  actionNodeIds.forEach((aid) => {
    const obs = nodeMap[aid];
    if (obs && io) {
      const sub = obs.subscribe((payload) => {
        io.emit('ruleFired', { ruleId, nodeId: aid, payload });
      });
      subscriptions.push(sub);
    }
  });
  // Determine next version number
  const db = await getDb();
  const latest = await db.collection('rules').find({ ruleId }).sort({ version: -1 }).limit(1).next();
  const nextVersion = (latest?.version || 0) + 1;
  // Store snapshot
  await db.collection('rules').insertOne({ ruleId, version: nextVersion, graph, createdAt: new Date() });
  // Save to registry
  registry.set(ruleId, { version: nextVersion, nodeMap, subscription: { unsubscribe: () => subscriptions.forEach((s) => s.unsubscribe()) } });
  return { version: nextVersion };
}

/** Rollback to a previous version */
async function rollbackRule(ruleId, targetVersion) {
  const db = await getDb();
  const snap = await db.collection('rules').findOne({ ruleId, version: targetVersion });
  if (!snap) throw new Error(`No snapshot for rule ${ruleId} version ${targetVersion}`);
  return deployRule(ruleId, snap.graph);
}

module.exports = { initWebSocket, deployRule, rollbackRule, registry };
