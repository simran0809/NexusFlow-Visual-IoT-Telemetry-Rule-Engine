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

const STORAGE_KEY = 'vgb-graph-v1';

const PALETTE = [
  { type: 'dataSource', label: '📡 Data Source', hint: 'Turbine / sensor stream' },
  { type: 'math', label: '🧮 Math Operation', hint: 'Moving average, threshold…' },
  { type: 'action', label: '⚡ Action Trigger', hint: 'Alert or webhook' },
];

const initial = {
  nodes: [
    { id: 'n1', type: 'dataSource', position: { x: 40, y: 80 }, data: { sensorId: 'turbine-1.temp' } },
    { id: 'n2', type: 'math', position: { x: 330, y: 60 }, data: { operation: 'threshold', threshold: 60 } },
    { id: 'n3', type: 'action', position: { x: 630, y: 80 }, data: { actionType: 'alert', message: 'Turbine 1 overheating' } },
  ],
  edges: [
    { id: 'e1-2', source: 'n1', target: 'n2' },
    { id: 'e2-3', source: 'n2', target: 'n3' },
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

import React from 'react';
import { Canvas } from './components/Canvas';

export default function App() { return <Canvas />;
  const saved = useRef(loadSaved()).current;
  const [nodes, setNodes, onNodesChange] = useNodesState(saved.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(saved.edges);
  const [showJson, setShowJson] = useState(false);
  const [health, setHealth] = useState(null);
  const { screenToFlowPosition } = useReactFlow();
  const idCounter = useRef(
    Math.max(0, ...saved.nodes.map((n) => parseInt(String(n.id).replace(/\D/g, ''), 10) || 0)) + 1
  );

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
    (params) =>
      setEdges((eds) => addEdge({ ...params, markerEnd: { type: MarkerType.ArrowClosed } }, eds)),
    [setEdges]
  );

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/vgb-node');
      if (!type) return;
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const id = `n${idCounter.current++}`;
      setNodes((nds) => nds.concat({ id, type, position, data: { ...defaultData[type] } }));
    },
    [screenToFlowPosition, setNodes]
  );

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
        setEdges((g.edges || []).map((ed) => ({ ...ed, markerEnd: { type: MarkerType.ArrowClosed } })));
        idCounter.current =
          Math.max(0, ...(g.nodes || []).map((n) => parseInt(String(n.id).replace(/\D/g, ''), 10) || 0)) + 1;
      } catch {
        alert('Invalid graph JSON');
      }
    });
    e.target.value = '';
  };

  const clearAll = () => {
    if (confirm('Clear the canvas?')) {
      setNodes([]);
      setEdges([]);
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <h1>Graph Builder</h1>
        <p className="muted">Drag nodes onto the canvas, then connect their handles.</p>
        {PALETTE.map((p) => (
          <div
            key={p.type}
            className={`palette-item palette-${p.type}`}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/vgb-node', p.type);
              e.dataTransfer.effectAllowed = 'move';
            }}
          >
            <strong>{p.label}</strong>
            <span>{p.hint}</span>
          </div>
        ))}

        <div className="sidebar-actions">
          <button onClick={() => setShowJson((s) => !s)}>{showJson ? 'Hide' : 'Show'} JSON</button>
          <button onClick={download}>Download JSON</button>
          <label className="btn">
            Import JSON
            <input type="file" accept="application/json" hidden onChange={importFile} />
          </label>
          <button className="danger" onClick={clearAll}>Clear canvas</button>
        </div>

        <div className="status">
          <span className={`dot ${health === null ? '' : health ? 'ok' : 'bad'}`} />
          API {health === null ? 'checking…' : health ? 'connected' : 'offline'}
        </div>
      </aside>

      <main className="canvas">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          defaultEdgeOptions={{ markerEnd: { type: MarkerType.ArrowClosed } }}
          deleteKeyCode={['Backspace', 'Delete']}
          fitView
        >
          <Background gap={20} />
          <Controls />
          <MiniMap pannable zoomable />
        </ReactFlow>
        {showJson && <pre className="json-panel">{json}</pre>}
      </main>
    </div>
  );
}
