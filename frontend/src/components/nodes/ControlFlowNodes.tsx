import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const IfConditionNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#f59e0b"
      icon="❓"
    />
  );
};

export const IfElseNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#f97316"
      icon="🔀"
    />
  );
};

export const SwitchCaseNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#ea580c"
      icon="🎛️"
    />
  );
};

export const ForLoopNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#ec4899"
      icon="🔁"
    />
  );
};

export const ForRangeNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#db2777"
      icon="🔄"
    />
  );
};
