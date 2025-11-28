import React from "react";
import type { NodeProps } from "reactflow";
import { BaseNode } from "./BaseNode";

export const DatabaseTransactionBeginNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#1d4ed8" icon="▶️" />;
};

export const DatabaseTransactionCommitNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#059669" icon="✅" />;
};

export const DatabaseTransactionRollbackNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#dc2626" icon="↩️" />;
};

export const DatabaseWithTxNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#2563eb" icon="🔄" />;
};
