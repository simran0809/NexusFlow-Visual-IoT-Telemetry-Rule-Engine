// server/src/services/RuleCompilerService.js
const { Subject, merge } = require('rxjs');
const { map, filter, scan, bufferCount, throttleTime, tap } = require('rxjs/operators');
const topologicalSort = require('topological-sort');

/**
 * Service that converts a serialized graph (nodes + edges) into an RxJS pipeline.
 * It keeps a map of live pipelines keyed by ruleId so they can be hot‑swapped.
 */
class RuleCompilerService {
  constructor() {
    this.rules = new Map(); // ruleId => { pipeline$, subscription }
  }

  /** Build an RxJS Observable pipeline from a rule graph */
  buildPipeline(rule) {
    const { nodes, edges, ruleId } = rule;
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    // Topologically sort node ids based on edges (source -> target)
    const sortedIds = topologicalSort(
      nodes.map((n) => n.id),
      edges.map((e) => [e.source, e.target])
    );
    const subjects = {};
    // Create a Subject for each Data Source node (acts as source of raw values)
    sortedIds.forEach((id) => {
      const node = nodeMap.get(id);
      if (node.type === 'dataSource') subjects[id] = new Subject();
    });
    // Build operators per node and wire them together
    sortedIds.forEach((id) => {
      const node = nodeMap.get(id);
      const upstream = edges
        .filter((e) => e.target === id)
        .map((e) => subjects[e.source]);
      let out$;
      switch (node.type) {
        case 'dataSource':
          out$ = subjects[id]; // raw source
          break;
        case 'math':
          out$ = merge(...upstream).pipe(this._mathOperator(node.data));
          break;
        case 'action':
          out$ = merge(...upstream).pipe(this._actionOperator(node.data, ruleId, id));
          break;
        default:
          out$ = merge(...upstream);
      }
      subjects[id] = out$; // expose for downstream nodes
    });
    // Return a merged observable of all action nodes (the observable that fires rule events)
    const actionStreams = nodes
      .filter((n) => n.type === 'action')
      .map((n) => subjects[n.id]);
    return merge(...actionStreams);
  }

  /** Math / filter operator factory based on node data */
  _mathOperator(cfg) {
    const { operation, params = {} } = cfg;
    switch (operation) {
      case 'movingAvg':
        return scan((acc, val) => {
          acc.push(val);
          if (acc.length > (params.window || 5)) acc.shift();
          const sum = acc.reduce((a, b) => a + b, 0);
          return sum / acc.length;
        }, []);
      case 'threshold':
        return filter((v) => {
          const op = params.operator || '>';
          const target = params.value || 0;
          // simple eval – safe because values are numbers
          // eslint-disable-next-line no-eval
          return eval(`${v} ${op} ${target}`);
        });
      case 'delta':
        return scan((prev, cur) => (prev === null ? 0 : cur - prev), null);
      case 'clamp':
        return map((v) => Math.min(Math.max(v, params.min ?? 0), params.max ?? 100));
      default:
        return map((v) => v);
    }
  }

  /** Action operator – currently supports webhook and alert (mock log) */
  _actionOperator(cfg, ruleId, nodeId) {
    const { action, config = {} } = cfg;
    switch (action) {
      case 'webhook':
        return tap(async (value) => {
          try {
            await fetch(config.url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ruleId, nodeId, payload: value, template: config.payloadTemplate }),
            });
          } catch (e) {
            // push to dead‑letter collection
            const { logDeadLetter } = require('../services/DeadLetterService');
            await logDeadLetter({ ruleId, nodeId, error: e.message, payload: value });
          }
        });
      case 'alert':
        return tap((value) => {
          console.log(`[ALERT] Rule ${ruleId} – node ${nodeId} – value: ${value}`);
          // Could also store in dead‑letter for audit
        });
      default:
        return tap(() => {});
    }
  }

  /** Deploy a rule – hot‑swap if it already exists */
  async deploy(rule) {
    if (this.rules.has(rule.ruleId)) this.undeploy(rule.ruleId);
    const pipeline$ = this.buildPipeline(rule);
    const sub = pipeline$.subscribe((payload) => {
      // Emit to websocket manager for live UI
      const { wsManager } = require('../wsManager');
      wsManager.broadcast(JSON.stringify({ type: 'ruleFire', ruleId: rule.ruleId, payload }));
    });
    this.rules.set(rule.ruleId, { pipeline$, sub });
  }

  /** Undeploy a rule, cleaning up subscription */
  undeploy(ruleId) {
    const entry = this.rules.get(ruleId);
    if (entry) {
      entry.sub.unsubscribe();
      this.rules.delete(ruleId);
    }
  }
}

module.exports = new RuleCompilerService();
