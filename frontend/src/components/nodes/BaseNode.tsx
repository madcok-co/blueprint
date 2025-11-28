import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import type { NodeData } from '../../types/node';

interface BaseNodeProps extends NodeProps {
  data: NodeData;
  color?: string;
  icon?: React.ReactNode;
  hasInput?: boolean;
  hasOutput?: boolean;
}

export const BaseNode: React.FC<BaseNodeProps> = ({
  data,
  color = '#6366f1',
  icon,
  hasInput = true,
  hasOutput = true,
  selected,
}) => {
  return (
    <div
      className={`base-node ${selected ? 'selected' : ''}`}
      style={{
        borderColor: color,
        backgroundColor: 'white',
        border: `2px solid ${color}`,
        borderRadius: '8px',
        padding: '12px',
        minWidth: '180px',
        boxShadow: selected ? `0 0 0 2px ${color}40` : '0 2px 8px rgba(0,0,0,0.1)',
      }}
    >
      {hasInput && (
        <Handle
          type="target"
          position={Position.Top}
          style={{ background: color }}
        />
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {icon && (
          <div style={{
            color: color,
            fontSize: '20px',
            display: 'flex',
            alignItems: 'center',
          }}>
            {icon}
          </div>
        )}
        <div style={{ flex: 1 }}>
          <div style={{
            fontWeight: 600,
            fontSize: '14px',
            color: '#1f2937',
            marginBottom: '4px',
          }}>
            {data.label}
          </div>
          {data.config.name && (
            <div style={{
              fontSize: '12px',
              color: '#6b7280',
            }}>
              {data.config.name}
            </div>
          )}
        </div>
      </div>

      {hasOutput && (
        <Handle
          type="source"
          position={Position.Bottom}
          style={{ background: color }}
        />
      )}
    </div>
  );
};
