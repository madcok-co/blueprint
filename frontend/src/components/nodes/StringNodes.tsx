import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const StringFormatNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#0891b2"
      icon="📝"
    />
  );
};

export const StringSplitNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#06b6d4"
      icon="✂️"
    />
  );
};

export const StringJoinNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#0e7490"
      icon="🔗"
    />
  );
};
