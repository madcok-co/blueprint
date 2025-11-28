import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const TransformNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#8b5cf6"
      icon="🔄"
    />
  );
};

export const ConditionNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#f59e0b"
      icon="❓"
    />
  );
};

export const LoopNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#ec4899"
      icon="🔁"
    />
  );
};
