import React from "react";
import type { NodeProps } from "reactflow";
import { BaseNode } from "./BaseNode";

export const ValidateNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#f59e0b" icon="✓" />;
};

export const ValidateStructNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#f59e0b" icon="📋" />;
};

export const ValidateEmailNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#f59e0b" icon="📧" />;
};

export const ValidateURLNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#f59e0b" icon="🔗" />;
};

export const ValidatePhoneNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#f59e0b" icon="📱" />;
};

export const ValidateCustomNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#f59e0b" icon="⚙️" />;
};

export const SanitizeNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#14b8a6" icon="🧹" />;
};

export const SanitizeHTMLNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#14b8a6" icon="🏷️" />;
};

export const SanitizeSQLNode: React.FC<NodeProps> = (props) => {
  return <BaseNode {...props} color="#14b8a6" icon="💾" />;
};
