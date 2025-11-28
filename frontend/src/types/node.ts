import type { Node as ReactFlowNode } from 'reactflow';

export const NodeType = {
  // Trigger nodes
  HTTP_TRIGGER: "http_trigger",
  MESSAGE_TRIGGER: "message_trigger",
  CRON_TRIGGER: "cron_trigger",
  GRPC_TRIGGER: "grpc_trigger",
  
  // Variables & Constants
  VARIABLE_DECLARE: "variable_declare",
  VARIABLE_ASSIGN: "variable_assign",
  CONSTANT_DECLARE: "constant_declare",
  
  // Data Types & Structures
  STRUCT_DEFINE: "struct_define",
  INTERFACE_DEFINE: "interface_define",
  TYPE_ALIAS: "type_alias",
  ARRAY_CREATE: "array_create",
  SLICE_CREATE: "slice_create",
  MAP_CREATE: "map_create",
  CHANNEL_CREATE: "channel_create",
  
  // Control Flow
  IF_CONDITION: "if_condition",
  IF_ELSE: "if_else",
  SWITCH_CASE: "switch_case",
  FOR_LOOP: "for_loop",
  FOR_RANGE: "for_range",
  WHILE_LOOP: "while_loop",
  BREAK: "break",
  CONTINUE: "continue",
  GOTO: "goto",
  
  // Functions
  FUNCTION_CALL: "function_call",
  FUNCTION_DEFINE: "function_define",
  METHOD_CALL: "method_call",
  ANONYMOUS_FUNCTION: "anonymous_function",
  DEFER: "defer",
  
  // Concurrency
  GOROUTINE: "goroutine",
  CHANNEL_SEND: "channel_send",
  CHANNEL_RECEIVE: "channel_receive",
  SELECT_CASE: "select_case",
  MUTEX_LOCK: "mutex_lock",
  MUTEX_UNLOCK: "mutex_unlock",
  WAITGROUP: "waitgroup",
  
  // Error Handling
  ERROR_CREATE: "error_create",
  ERROR_CHECK: "error_check",
  PANIC: "panic",
  RECOVER: "recover",
  ERROR_WRAP: "error_wrap",
  
  // Type Operations
  TYPE_ASSERTION: "type_assertion",
  TYPE_CONVERSION: "type_conversion",
  TYPE_SWITCH: "type_switch",
  
  // Pointer Operations
  POINTER_DECLARE: "pointer_declare",
  POINTER_DEREFERENCE: "pointer_dereference",
  ADDRESS_OF: "address_of",
  
  // String Operations
  STRING_CONCAT: "string_concat",
  STRING_FORMAT: "string_format",
  STRING_SPLIT: "string_split",
  STRING_JOIN: "string_join",
  STRING_CONTAINS: "string_contains",
  STRING_REPLACE: "string_replace",
  
  // Array/Slice Operations
  APPEND: "append",
  SLICE_OPERATION: "slice_operation",
  COPY: "copy",
  MAKE: "make",
  LEN: "len",
  CAP: "cap",
  
  // Map Operations
  MAP_GET: "map_get",
  MAP_SET: "map_set",
  MAP_DELETE: "map_delete",
  MAP_ITERATE: "map_iterate",
  
  // JSON Operations
  JSON_MARSHAL: "json_marshal",
  JSON_UNMARSHAL: "json_unmarshal",
  JSON_ENCODE: "json_encode",
  JSON_DECODE: "json_decode",
  
  // File Operations
  FILE_OPEN: "file_open",
  FILE_READ: "file_read",
  FILE_WRITE: "file_write",
  FILE_CLOSE: "file_close",
  FILE_DELETE: "file_delete",
  DIR_CREATE: "dir_create",
  DIR_READ: "dir_read",
  
  // HTTP Client
  HTTP_GET: "http_get",
  HTTP_POST: "http_post",
  HTTP_PUT: "http_put",
  HTTP_DELETE: "http_delete",
  HTTP_REQUEST: "http_request",
  
  // Infrastructure nodes
  DATABASE_QUERY: "database_query",
  DATABASE_EXECUTE: "database_execute",
  DATABASE_TRANSACTION: "database_transaction",
  DATABASE_TRANSACTION_BEGIN: "database_transaction_begin",
  DATABASE_TRANSACTION_COMMIT: "database_transaction_commit",
  DATABASE_TRANSACTION_ROLLBACK: "database_transaction_rollback",
  DATABASE_WITH_TX: "database_with_tx",
  
  CACHE_GET: "cache_get",
  CACHE_SET: "cache_set",
  CACHE_DELETE: "cache_delete",
  CACHE_EXISTS: "cache_exists",
  
  MESSAGE_PUBLISH: "message_publish",
  MESSAGE_SUBSCRIBE: "message_subscribe",
  
  // Inter-service communication
  SERVICE_CALL: "service_call",
  GRPC_CALL: "grpc_call",
  
  // Utility nodes
  LOG_INFO: "log_info",
  LOG_ERROR: "log_error",
  LOG_WARN: "log_warn",
  LOG_DEBUG: "log_debug",
  
  VALIDATE: "validate",
  VALIDATE_STRUCT: "validate_struct",
  VALIDATE_EMAIL: "validate_email",
  VALIDATE_URL: "validate_url",
  VALIDATE_PHONE: "validate_phone",
  VALIDATE_CUSTOM: "validate_custom",
  SANITIZE: "sanitize",
  SANITIZE_HTML: "sanitize_html",
  SANITIZE_SQL: "sanitize_sql",
  
  SLEEP: "sleep",
  TIMEOUT: "timeout",
  RETRY: "retry",
  CIRCUIT_BREAKER: "circuit_breaker",
  RATE_LIMITER: "rate_limiter",
  
  // Middleware
  MIDDLEWARE_LOGGER: "middleware_logger",
  MIDDLEWARE_COMPRESSION: "middleware_compression",
  MIDDLEWARE_CORS: "middleware_cors",
  MIDDLEWARE_CSRF: "middleware_csrf",
  
  // Context Operations
  CONTEXT_CREATE: "context_create",
  CONTEXT_WITH_TIMEOUT: "context_with_timeout",
  CONTEXT_WITH_CANCEL: "context_with_cancel",
  CONTEXT_WITH_VALUE: "context_with_value",
  
  // Crypto Operations
  HASH_MD5: "hash_md5",
  HASH_SHA256: "hash_sha256",
  ENCRYPT: "encrypt",
  DECRYPT: "decrypt",
  GENERATE_UUID: "generate_uuid",
  
  // Time Operations
  TIME_NOW: "time_now",
  TIME_PARSE: "time_parse",
  TIME_FORMAT: "time_format",
  TIME_ADD: "time_add",
  TIME_DIFF: "time_diff",
  
  // Regex Operations
  REGEX_MATCH: "regex_match",
  REGEX_FIND: "regex_find",
  REGEX_REPLACE: "regex_replace",
  
  // Math Operations
  MATH_ADD: "math_add",
  MATH_SUBTRACT: "math_subtract",
  MATH_MULTIPLY: "math_multiply",
  MATH_DIVIDE: "math_divide",
  MATH_MODULO: "math_modulo",
  MATH_RANDOM: "math_random",
  
  // Comparison Operations
  COMPARE_EQUAL: "compare_equal",
  COMPARE_NOT_EQUAL: "compare_not_equal",
  COMPARE_GREATER: "compare_greater",
  COMPARE_LESS: "compare_less",
  
  // Logical Operations
  LOGICAL_AND: "logical_and",
  LOGICAL_OR: "logical_or",
  LOGICAL_NOT: "logical_not",
  
  // Custom Code
  CUSTOM_CODE: "custom_code",
  COMMENT: "comment",
  
  // Response nodes
  HTTP_RESPONSE: "http_response",
  MESSAGE_RESPONSE: "message_response",
  GRPC_RESPONSE: "grpc_response",
  RETURN: "return",
  
  // Legacy aliases for backwards compatibility
  TRANSFORM: "transform",
  CONDITION: "if_condition",
  LOOP: "for_loop",
} as const;

export type NodeType = typeof NodeType[keyof typeof NodeType];

export interface NodeData {
  label: string;
  type: NodeType;
  config: NodeConfig;
  serviceId?: string;
  comment?: string; // Comment for this node
}

export interface NodeConfig {
  // Common fields
  name?: string;
  description?: string;
  comment?: string; // Code comment
  
  // Trigger-specific
  method?: string;
  path?: string;
  topic?: string;
  schedule?: string;
  serviceName?: string;
  methodName?: string;
  
  // Request/Response
  requestType?: string;
  responseType?: string;
  
  // Variables
  variableName?: string;
  variableType?: string;
  variableValue?: string;
  isPointer?: boolean;
  
  // Structs & Types
  structName?: string;
  structFields?: Array<{name: string; type: string; tag?: string}>;
  interfaceName?: string;
  interfaceMethods?: Array<{name: string; params: string; returns: string}>;
  
  // Arrays, Slices, Maps
  elementType?: string;
  keyType?: string;
  valueType?: string;
  size?: number;
  capacity?: number;
  
  // Control Flow
  condition?: string;
  cases?: Array<{condition: string; label?: string}>;
  loopVariable?: string;
  loopRange?: string;
  loopCondition?: string;
  
  // Functions
  functionName?: string;
  parameters?: Array<{name: string; type: string}>;
  returnTypes?: string[];
  functionBody?: string;
  isMethod?: boolean;
  receiverType?: string;
  
  // Concurrency
  goroutineFunction?: string;
  channelType?: string;
  channelBuffer?: number;
  selectCases?: Array<{channel: string; operation: string}>;
  
  // Error Handling
  errorMessage?: string;
  errorVariable?: string;
  panicMessage?: string;
  
  // Type Operations
  assertType?: string;
  convertToType?: string;
  
  // String Operations
  stringValue?: string;
  separator?: string;
  replacement?: string;
  format?: string;
  args?: string[];
  
  // JSON
  jsonVariable?: string;
  jsonStruct?: string;
  
  // File Operations
  filePath?: string;
  fileMode?: string;
  fileContent?: string;
  
  // HTTP Client
  url?: string;
  headers?: Record<string, string>;
  body?: string;
  
  // Database
  adapterName?: string;
  query?: string;
  operation?: string;
  transactionName?: string;
  isolationLevel?: string;
  
  // Transaction Management
  txCallback?: string;
  autoCommit?: boolean;
  autoRollback?: boolean;
  
  // Cache
  cacheKey?: string;
  cacheValue?: string;
  ttl?: number;
  
  // Inter-service communication
  targetServiceId?: string;
  targetEndpoint?: string;
  callMethod?: string;
  
  // Logging
  logLevel?: string;
  logMessage?: string;
  logFields?: Record<string, string>;
  
  // Validation
  validationRules?: Record<string, any>;
  validationTags?: string;
  validatorFunction?: string;
  validationErrorMessage?: string;
  
  // Resilience Patterns
  maxRetries?: number;
  retryDelay?: string;
  backoffMultiplier?: number;
  circuitBreakerThreshold?: number;
  circuitBreakerTimeout?: string;
  rateLimitPerSecond?: number;
  rateLimitBurst?: number;
  
  // Middleware
  logFormat?: string;
  logHeaders?: boolean;
  logBody?: boolean;
  compressionLevel?: number;
  corsOrigins?: string[];
  csrfTokenLength?: number;
  
  // Context
  contextKey?: string;
  contextValue?: string;
  timeout?: number;
  
  // Crypto
  algorithm?: string;
  key?: string;
  
  // Time
  timeFormat?: string;
  duration?: string;
  
  // Regex
  pattern?: string;
  
  // Math
  operand1?: string;
  operand2?: string;
  operator?: string;
  
  // Custom
  customCode?: string;
  
  // Legacy fields for backwards compatibility
  variable?: string;
  code?: string;
  
  // Response
  statusCode?: number;
  responseBody?: string;
  returnValue?: string;
}

export interface FlowNode extends ReactFlowNode {
  data: NodeData;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  condition?: string;
}

export interface HandlerFlow {
  id: string;
  projectId: string;
  serviceId: string;
  name: string;
  description: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateHandlerFlowRequest {
  projectId: string;
  serviceId: string;
  name: string;
  description: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface UpdateHandlerFlowRequest {
  name?: string;
  description?: string;
  nodes?: FlowNode[];
  edges?: FlowEdge[];
}
