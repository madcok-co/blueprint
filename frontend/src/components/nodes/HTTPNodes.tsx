import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const HTTPGetNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#10b981"
      icon="⬇️"
    />
  );
};

export const HTTPPostNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#059669"
      icon="⬆️"
    />
  );
};

export const HTTPPutNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#047857"
      icon="🔄"
    />
  );
};

export const HTTPDeleteNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#dc2626"
      icon="🗑️"
    />
  );
};
