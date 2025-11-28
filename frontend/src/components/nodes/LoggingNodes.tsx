import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const LogInfoNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#3b82f6"
      icon="ℹ️"
    />
  );
};

export const LogErrorNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#ef4444"
      icon="❌"
    />
  );
};

export const LogWarnNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#f59e0b"
      icon="⚠️"
    />
  );
};

export const LogDebugNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#64748b"
      icon="🐛"
    />
  );
};
