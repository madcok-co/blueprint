import React from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';

export const HTTPResponseNode: React.FC<NodeProps> = (props) => {
  return (
    <BaseNode
      {...props}
      color="#059669"
      icon="📤"
      hasOutput={false}
    />
  );
};
