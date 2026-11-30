// src/components/Canvas.jsx
import React, { useCallback, useEffect, useState } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useEdgesState,
  useNodesState,
  addEdge,
} from '@xyflow/react';
import { nodeTypes } from '../nodeTypes/CustomNodes';
import { Palette } from './Palette';
import { Inspector } from './Inspector';
import { ConsoleDrawer } from './ConsoleDrawer';
import { serializeGraph, validateGraph } from '../utils/graphUtils';
import './Canvas.css';

export const Canvas = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [logLines, setLogLines] = useState([]);

  // WebSocket for live rule‑fire events (backend will broadcast on ws://localhost:4000)
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:4000');
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type === 'ruleFire') {
        setLogLines((l) => [...l, `Rule ${msg.ruleId} fired → ${JSON.stringify(msg.payload)}`]);
      }
    };
    return () => ws.close();
  }, []);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#00ffcc' } }, eds)), []);

  const onNodeClick = (_, node) => setSelectedNode(node);

  const handleSerialize = () => {
    const errors = validateGraph(nodes, edges);
    if (errors.length) {
      alert('Validation errors:\n' + errors.join('\n'));
      return;
    }
    const json = serializeGraph(nodes, edges, { name: 'My Rule', version: 1 });
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rule-graph.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-layout dark">
      <Palette />
      <div className="canvas-wrapper">
        <button className="serialize-btn" onClick={handleSerialize}>Serialize & Validate Graph</button>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          fitView
        >
          <MiniMap />
          <Controls />
          <Background gap={12} />
        </ReactFlow>
      </div>
      <Inspector node={selectedNode} setNodes={setNodes} />
      <ConsoleDrawer logLines={logLines} />
    </div>
  );
};
