import React from "react";
import type { NodeProps } from "reactflow";
import { BaseNode } from "./BaseNode";

export const HTTPTriggerNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#10b981" icon="🌐" hasInput={false} />;
};
