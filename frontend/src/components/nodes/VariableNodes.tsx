import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const VariableDeclareNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#6366f1"
      icon="📦"
    />
  );
};

export const VariableAssignNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#8b5cf6"
      icon="📝"
    />
  );
};

export const ConstantDeclareNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#7c3aed"
      icon="🔒"
    />
  );
};
