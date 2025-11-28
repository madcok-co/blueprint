import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const ServiceCallNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#f59e0b"
      icon="📞"
    />
  );
};
