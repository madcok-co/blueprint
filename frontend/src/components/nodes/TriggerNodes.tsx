import React from "react";
import type { NodeProps } from "reactflow";
import { BaseNode } from "./BaseNode";

export const MessageTriggerNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#10b981" icon="📨" />;
};

export const CronTriggerNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#10b981" icon="⏰" />;
};

export const GRPCTriggerNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#10b981" icon="⚡" />;
};
