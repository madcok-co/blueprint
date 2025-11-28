export interface Project {
  id: string;
  name: string;
  description: string;
  moduleName: string; // e.g., "github.com/mycompany/myproject"
  createdAt: string;
  updatedAt: string;
  settings: ProjectSettings;
  services: Service[];
  structs: StructDefinition[]; // NEW: Struct definitions
}

export interface Service {
  id: string;
  name: string;
  description: string;
  port: number;
  color: string; // For visual grouping
}

export interface ProjectSettings {
  adapters: AdapterConfig[];
  environment: Record<string, string>;
  dependencies: string[];
}

export interface AdapterConfig {
  name: string; // Named adapter (e.g., "primary", "analytics")
  type: AdapterType;
  config: Record<string, any>;
}

export const AdapterType = {
  DATABASE: "database",
  CACHE: "cache",
  MESSAGE_BROKER: "message_broker",
  LOGGER: "logger",
  VALIDATOR: "validator",
} as const;

export type AdapterType = typeof AdapterType[keyof typeof AdapterType];

export interface StructDefinition {
  id: string;
  name: string;
  description: string;
  fields: StructField[];
  createdAt: string;
  updatedAt: string;
}

export interface StructField {
  name: string;
  type: string;
  jsonTag?: string;
  validationTag?: string;
  description?: string;
  required?: boolean;
}

export interface CreateProjectRequest {
  name: string;
  description: string;
  moduleName: string;
  settings: ProjectSettings;
  services: Service[];
  structs?: StructDefinition[];
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  settings?: ProjectSettings;
  structs?: StructDefinition[];
}
