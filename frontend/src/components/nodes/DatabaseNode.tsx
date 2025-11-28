import React from "react";
import type { NodeProps } from "reactflow";
import { BaseNode } from "./BaseNode";

export const DatabaseQueryNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#3b82f6" icon="💾" />;
};

export const DatabaseExecuteNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#2563eb" icon="⚡" />;
};
