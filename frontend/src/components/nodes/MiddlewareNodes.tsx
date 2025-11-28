import React from "react";
import type { NodeProps } from "reactflow";
import { BaseNode } from "./BaseNode";

export const MiddlewareLoggerNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#3b82f6" icon="📝" />;
};

export const MiddlewareCompressionNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#06b6d4" icon="🗜️" />;
};

export const MiddlewareCorsNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#10b981" icon="🌐" />;
};

export const MiddlewareCsrfNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#ef4444" icon="🔒" />;
};
