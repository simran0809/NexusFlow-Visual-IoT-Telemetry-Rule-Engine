import React from 'react';
import { createRoot } from 'react-dom/client';
import { ReactFlowProvider } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './styles.css';
import App from './App.jsx';
import Dashboard from './Dashboard.jsx';

const page = window.location.pathname === '/studio' ? (
  <ReactFlowProvider>
    <App />
  </ReactFlowProvider>
) : (
  <Dashboard />
);

createRoot(document.getElementById('root')).render(page);
