import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const JSONMarshalNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#14b8a6"
      icon="📦"
    />
  );
};

export const JSONUnmarshalNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#0d9488"
      icon="📂"
    />
  );
};
