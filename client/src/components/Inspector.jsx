// src/components/Inspector.jsx
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

/**
 * Simple inspector that shows a form for the selected node's data.
 * It updates the node in the React Flow state via setNodes callback.
 */
export const Inspector = ({ node, setNodes }) => {
  const { register, handleSubmit, reset } = useForm();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (node) {
      reset(node.data);
      setOpen(true);
    } else {
      setOpen(false);
    }
  }, [node, reset]);

  const onSubmit = (data) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === node.id) {
          return { ...n, data: { ...n.data, ...data } };
        }
        return n;
      })
    );
  };

  if (!open) return null;

  return (
    <div className="inspector dark">
      <h4>Inspector – {node.type}</h4>
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Dynamically render fields based on node type */}
        {node.type === 'dataSource' && (
          <>
            <label>Sensor ID
              <input {...register('sensorId')} />
            </label>
            <label>Metric
              <input {...register('metric')} />
            </label>
          </>
        )}
        {node.type === 'math' && (
          <>
            <label>Operation
              <select {...register('operation')}>
                <option value="movingAvg">Moving Avg</option>
                <option value="threshold">Threshold</option>
                <option value="delta">Delta</option>
                <option value="clamp">Clamp</option>
              </select>
            </label>
            {/* Params are free‑form JSON for simplicity */}
            <label>Params (JSON)
              <input {...register('params')} placeholder="{\"window\":5}" />
            </label>
          </>
        )}
        {node.type === 'action' && (
          <>
            <label>Action
              <select {...register('action')}>
                <option value="webhook">Webhook POST</option>
                <option value="alert">Alert (SMS/Email)</option>
              </select>
            </label>
            <label>URL (if webhook)
              <input {...register('config.url')} />
            </label>
            <label>Cooldown (s)
              <input type="number" {...register('config.cooldown')} />
            </label>
          </>
        )}
        <button type="submit">Save</button>
      </form>
    </div>
  );
};
