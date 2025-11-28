import React from "react";
import type { NodeProps } from "reactflow";
import { BaseNode } from "./BaseNode";

export const CircuitBreakerNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#ea580c" icon="🔌" />;
};

export const RetryNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#d97706" icon="🔁" />;
};

export const RateLimiterNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#dc2626" icon="⏱️" />;
};
