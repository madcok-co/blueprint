import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const ErrorCreateNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#ef4444"
      icon="⚠️"
    />
  );
};

export const ErrorCheckNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#dc2626"
      icon="✅"
    />
  );
};

export const ErrorWrapNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#b91c1c"
      icon="🎁"
    />
  );
};
