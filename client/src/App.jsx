import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  MarkerType,
} from '@xyflow/react';
import { nodeTypes, defaultData } from './nodes/index.js';
import Inspector from './components/Inspector.jsx';
import LiveConsole from './components/LiveConsole.jsx';
import { validateGraph } from './utils/graphValidator';

const STORAGE_KEY = 'vgb-graph-v1';

const PALETTE = [
  { type: 'dataSource', badge: 'SRC', label: '📡 Data Source', hint: 'Turbine / sensor stream' },
  { type: 'math', badge: 'OP', label: '🧮 Math Operation', hint: 'Moving average, threshold…' },
  { type: 'action', badge: 'ACT', label: '⚡ Action Trigger', hint: 'Alert or webhook' },
];

const initial = {
  nodes: [
    { id: 'n1', type: 'dataSource', position: { x: 40, y: 90 }, data: { sensorId: 'turbine-1.temp' } },
    { id: 'n2', type: 'math', position: { x: 340, y: 70 }, data: { operation: 'threshold', threshold: 60 } },
    { id: 'n3', type: 'action', position: { x: 650, y: 90 }, data: { actionType: 'alert', message: 'Turbine 1 overheating' } },
  ],
  edges: [
    { id: 'e1-2', source: 'n1', target: 'n2', animated: true },
    { id: 'e2-3', source: 'n2', target: 'n3', animated: true },
  ],
};

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const g = JSON.parse(raw);
      if (Array.isArray(g.nodes) && Array.isArray(g.edges)) return g;
    }
  } catch {}
  return initial;
}

/** Strip React Flow runtime fields so the JSON is a clean, backend-friendly graph. */
export function serializeGraph(nodes, edges) {
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.type,
      position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
      data: n.data,
    })),
    edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target })),
  };
}

export default function App() {
  const saved = useRef(loadSaved()).current;
  const [nodes, setNodes, onNodesChange] = useNodesState(saved.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    saved.edges.map((e) => ({ animated: true, markerEnd: { type: MarkerType.ArrowClosed }, ...e }))
  );
  const [showJson, setShowJson] = useState(false);
  const [showConsole, setShowConsole] = useState(true);
  const [health, setHealth] = useState(null);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [deploying, setDeploying] = useState(false);
  const [ruleId, setRuleId] = useState('turbine-overheat-v1');
  const [toast, setToast] = useState(null);
  const [consoleEvents, setConsoleEvents] = useState([]);
  const { screenToFlowPosition } = useReactFlow();

  const idCounter = useRef(
    Math.max(0, ...saved.nodes.map((n) => parseInt(String(n.id).replace(/\D/g, ''), 10) || 0)) + 1
  );

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

  const pushLog = useCallback((kind, text) => {
    setConsoleEvents((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: new Date().toLocaleTimeString(),
        kind,
        text,
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Backend status indicator
  useEffect(() => {
    const check = () =>
      fetch('/api/sensors')
        .then((r) => setHealth(r.ok))
        .catch(() => setHealth(false));
    check();
    const t = setInterval(check, 5000);
    return () => clearInterval(t);
  }, []);

  // Autosave
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeGraph(nodes, edges)));
    } catch {}
  }, [nodes, edges]);

  const onConnect = useCallback(
    (params) => {
      const testEdges = [...edges, { ...params, id: `tmp-${Date.now()}` }];
      try {
        validateGraph(nodes, testEdges);
        setEdges((eds) =>
          addEdge({ ...params, animated: true, markerEnd: { type: MarkerType.ArrowClosed } }, eds)
        );
        pushLog('info', `Connected ${params.source} → ${params.target}`);
      } catch (e) {
        showToast('error', `Cannot connect: ${e.message}`);
        pushLog('error', `Blocked edge ${params.source} → ${params.target}: ${e.message}`);
      }
    },
    [setEdges, nodes, edges, pushLog, showToast]
  );

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const addNodeAt = useCallback(
    (type, position) => {
      const id = `n${idCounter.current++}`;
      setNodes((nds) => nds.concat({ id, type, position, data: { ...defaultData[type] } }));
      setSelectedNodeId(id);
      pushLog('info', `Added ${type} node (${id})`);
    },
    [setNodes, pushLog]
  );

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/vgb-node');
      if (!type) return;
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      addNodeAt(type, position);
    },
    [screenToFlowPosition, addNodeAt]
  );

  const handleValidate = () => {
    try {
      validateGraph(nodes, edges);
      const msg = `Graph valid (${nodes.length} nodes, ${edges.length} edges)`;
      showToast('ok', msg);
      pushLog('ok', msg);
    } catch (e) {
      showToast('error', e.message);
      pushLog('error', `Validation failed: ${e.message}`);
    }
  };

  const handleDeploy = async () => {
    try {
      validateGraph(nodes, edges);
    } catch (e) {
      showToast('error', `Fix graph first: ${e.message}`);
      pushLog('error', `Deploy blocked: ${e.message}`);
      return;
    }

    setDeploying(true);
    try {
      const res = await fetch('/api/rules/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ruleId: ruleId.trim() || 'default-rule',
          graph: serializeGraph(nodes, edges),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      const msg = `Deployed "${ruleId}" (version ${data.version})`;
      showToast('ok', msg);
      pushLog('ok', msg);
    } catch (e) {
      showToast('error', `Deploy failed: ${e.message}`);
      pushLog('error', `Deploy failed: ${e.message}`);
    } finally {
      setDeploying(false);
    }
  };

  const json = JSON.stringify(serializeGraph(nodes, edges), null, 2);

  const download = () => {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'graph.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        const g = JSON.parse(txt);
        setNodes(g.nodes || []);
        setEdges(
          (g.edges || []).map((ed) => ({
            ...ed,
            animated: true,
            markerEnd: { type: MarkerType.ArrowClosed },
          }))
        );
        idCounter.current =
          Math.max(0, ...(g.nodes || []).map((n) => parseInt(String(n.id).replace(/\D/g, ''), 10) || 0)) + 1;
        setSelectedNodeId(null);
        showToast('ok', `Imported ${g.nodes?.length || 0} nodes`);
      } catch {
        showToast('error', 'Invalid graph JSON');
      }
    });
    e.target.value = '';
  };

  const clearAll = () => {
    if (confirm('Clear the canvas?')) {
      setNodes([]);
      setEdges([]);
      setSelectedNodeId(null);
      pushLog('info', 'Canvas cleared');
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">NF</div>
          <div>
            <h1>NexusFlow</h1>
            <span className="brand-sub">IoT Telemetry Rule Studio</span>
          </div>
        </div>
        <a className="studio-dashboard-link" href="/">← Telemetry dashboard</a>

        <p className="muted">Drag modules onto the cockpit canvas or double-click to spawn, then wire handles.</p>

        <div className="section-label">NODE PALETTE</div>
        <div className="palette-list">
          {PALETTE.map((p) => (
            <div
              key={p.type}
              className={`palette-item palette-${p.type}`}
              draggable
              onDoubleClick={() => addNodeAt(p.type, { x: 240 + nodes.length * 24, y: 180 + nodes.length * 18 })}
              onDragStart={(e) => {
                e.dataTransfer.setData('application/vgb-node', p.type);
                e.dataTransfer.effectAllowed = 'move';
              }}
            >
              <div className="palette-row">
                <strong>{p.label}</strong>
                <span className={`vgb-chip chip-${p.type}`}>{p.badge}</span>
              </div>
              <span>{p.hint}</span>
            </div>
          ))}
        </div>

        <div className="section-label">RULE TARGET</div>
        <input
          className="rule-id-input"
          value={ruleId}
          onChange={(e) => setRuleId(e.target.value)}
          placeholder="Rule ID"
          aria-label="Rule ID"
        />

        <div className="sidebar-actions">
          <button type="button" className="btn-accent" onClick={handleDeploy} disabled={deploying}>
            {deploying ? 'Deploying…' : '⚡ Deploy Pipeline'}
          </button>
          <button type="button" onClick={() => setShowJson((s) => !s)}>
            {showJson ? 'Hide' : 'Inspect'} JSON
          </button>
          <button type="button" onClick={download}>Download JSON</button>
          <label className="btn">
            Import JSON
            <input type="file" accept="application/json" hidden onChange={importFile} />
          </label>
          <button type="button" className="danger" onClick={clearAll}>Clear Canvas</button>
        </div>

        <div className="status">
          <span className={`dot ${health === null ? '' : health ? 'ok' : 'bad'}`} />
          <span>API {health === null ? 'checking…' : health ? 'online · :4000' : 'offline'}</span>
        </div>
      </aside>

      <main className={showConsole ? 'canvas has-console' : 'canvas'}>
        <div className="hud-bar">
          <div className="hud-metrics">
            <span className="hud-pill">{nodes.length} Nodes</span>
            <span className="hud-pill">{edges.length} Edges</span>
          </div>
          <div className="hud-actions">
            <button type="button" onClick={handleValidate}>✓ Validate DAG</button>
            <button type="button" onClick={() => setShowConsole((c) => !c)}>
              {showConsole ? 'Hide Console' : 'Live Console'}
            </button>
          </div>
        </div>

        {toast && (
          <div className={`studio-toast toast-${toast.type}`} role="status">
            {toast.message}
          </div>
        )}

        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onNodeClick={(_event, node) => setSelectedNodeId(node.id)}
          onPaneClick={() => setSelectedNodeId(null)}
          defaultEdgeOptions={{ animated: true, markerEnd: { type: MarkerType.ArrowClosed } }}
          deleteKeyCode={['Backspace', 'Delete']}
          fitView
        >
          <Background gap={22} size={1.2} color="#1e293b" />
          <Controls />
          <MiniMap
            pannable
            zoomable
            nodeColor={(n) =>
              n.type === 'dataSource' ? '#22d3ee' : n.type === 'math' ? '#a78bfa' : '#fb923c'
            }
          />
        </ReactFlow>

        {showJson && <pre className="json-panel">{json}</pre>}

        {selectedNode && (
          <Inspector selectedNode={selectedNode} onClose={() => setSelectedNodeId(null)} />
        )}

        {showConsole && (
          <LiveConsole
            events={consoleEvents}
            onClear={() => setConsoleEvents([])}
            onClose={() => setShowConsole(false)}
          />
        )}
      </main>
    </div>
  );
}
