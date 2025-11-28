import React from "react";
import type { NodeProps } from "reactflow";
import { BaseNode } from "./BaseNode";

export const MessagePublishNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#8b5cf6" icon="📤" />;
};

export const MessageSubscribeNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#7c3aed" icon="📥" />;
};
