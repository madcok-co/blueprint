package models

import "time"

type HandlerFlow struct {
	ID          string     `json:"id" bson:"_id"`
	ProjectID   string     `json:"projectId" bson:"project_id"`
	ServiceID   string     `json:"serviceId" bson:"service_id"`
	Name        string     `json:"name" bson:"name"`
	Description string     `json:"description" bson:"description"`
	Nodes       []FlowNode `json:"nodes" bson:"nodes"`
	Edges       []FlowEdge `json:"edges" bson:"edges"`
	CreatedAt   time.Time  `json:"createdAt" bson:"created_at"`
	UpdatedAt   time.Time  `json:"updatedAt" bson:"updated_at"`
}

type FlowNode struct {
	ID       string   `json:"id" bson:"id"`
	Type     NodeType `json:"type" bson:"type"`
	Position Position `json:"position" bson:"position"`
	Data     NodeData `json:"data" bson:"data"`
	Selected bool     `json:"selected,omitempty" bson:"selected,omitempty"`
}

type FlowEdge struct {
	ID        string  `json:"id" bson:"id"`
	Source    string  `json:"source" bson:"source"`
	Target    string  `json:"target" bson:"target"`
	Label     *string `json:"label,omitempty" bson:"label,omitempty"`
	Condition *string `json:"condition,omitempty" bson:"condition,omitempty"`
}

type Position struct {
	X float64 `json:"x" bson:"x"`
	Y float64 `json:"y" bson:"y"`
}

type NodeData struct {
	Label     string     `json:"label" bson:"label"`
	Type      NodeType   `json:"type" bson:"type"`
	Config    NodeConfig `json:"config" bson:"config"`
	ServiceID *string    `json:"serviceId,omitempty" bson:"service_id,omitempty"`
}

type NodeConfig struct {
	Name            *string                `json:"name,omitempty" bson:"name,omitempty"`
	Description     *string                `json:"description,omitempty" bson:"description,omitempty"`
	Method          *string                `json:"method,omitempty" bson:"method,omitempty"`
	Path            *string                `json:"path,omitempty" bson:"path,omitempty"`
	Topic           *string                `json:"topic,omitempty" bson:"topic,omitempty"`
	Schedule        *string                `json:"schedule,omitempty" bson:"schedule,omitempty"`
	ServiceName     *string                `json:"serviceName,omitempty" bson:"service_name,omitempty"`
	MethodName      *string                `json:"methodName,omitempty" bson:"method_name,omitempty"`
	RequestType     *string                `json:"requestType,omitempty" bson:"request_type,omitempty"`
	ResponseType    *string                `json:"responseType,omitempty" bson:"response_type,omitempty"`
	Code            *string                `json:"code,omitempty" bson:"code,omitempty"`
	Variable        *string                `json:"variable,omitempty" bson:"variable,omitempty"`
	AdapterName     *string                `json:"adapterName,omitempty" bson:"adapter_name,omitempty"`
	Query           *string                `json:"query,omitempty" bson:"query,omitempty"`
	Operation       *string                `json:"operation,omitempty" bson:"operation,omitempty"`
	TargetServiceID *string                `json:"targetServiceId,omitempty" bson:"target_service_id,omitempty"`
	TargetEndpoint  *string                `json:"targetEndpoint,omitempty" bson:"target_endpoint,omitempty"`
	CallMethod      *string                `json:"callMethod,omitempty" bson:"call_method,omitempty"`
	ValidationRules map[string]interface{} `json:"validationRules,omitempty" bson:"validation_rules,omitempty"`
	ErrorMessage    *string                `json:"errorMessage,omitempty" bson:"error_message,omitempty"`
	StatusCode      *int                   `json:"statusCode,omitempty" bson:"status_code,omitempty"`

	// Transaction Management
	TransactionName *string `json:"transactionName,omitempty" bson:"transaction_name,omitempty"`
	IsolationLevel  *string `json:"isolationLevel,omitempty" bson:"isolation_level,omitempty"`
	TxCallback      *string `json:"txCallback,omitempty" bson:"tx_callback,omitempty"`
	AutoCommit      *bool   `json:"autoCommit,omitempty" bson:"auto_commit,omitempty"`
	AutoRollback    *bool   `json:"autoRollback,omitempty" bson:"auto_rollback,omitempty"`

	// Resilience Patterns
	MaxRetries              *int     `json:"maxRetries,omitempty" bson:"max_retries,omitempty"`
	RetryDelay              *string  `json:"retryDelay,omitempty" bson:"retry_delay,omitempty"`
	BackoffMultiplier       *float64 `json:"backoffMultiplier,omitempty" bson:"backoff_multiplier,omitempty"`
	CircuitBreakerThreshold *int     `json:"circuitBreakerThreshold,omitempty" bson:"circuit_breaker_threshold,omitempty"`
	CircuitBreakerTimeout   *string  `json:"circuitBreakerTimeout,omitempty" bson:"circuit_breaker_timeout,omitempty"`
	RateLimitPerSecond      *int     `json:"rateLimitPerSecond,omitempty" bson:"rate_limit_per_second,omitempty"`
	RateLimitBurst          *int     `json:"rateLimitBurst,omitempty" bson:"rate_limit_burst,omitempty"`

	// Middleware
	LogFormat        *string  `json:"logFormat,omitempty" bson:"log_format,omitempty"`
	LogHeaders       *bool    `json:"logHeaders,omitempty" bson:"log_headers,omitempty"`
	LogBody          *bool    `json:"logBody,omitempty" bson:"log_body,omitempty"`
	CompressionLevel *int     `json:"compressionLevel,omitempty" bson:"compression_level,omitempty"`
	CorsOrigins      []string `json:"corsOrigins,omitempty" bson:"cors_origins,omitempty"`
	CsrfTokenLength  *int     `json:"csrfTokenLength,omitempty" bson:"csrf_token_length,omitempty"`

	// Validation
	ValidationTags         *string `json:"validationTags,omitempty" bson:"validation_tags,omitempty"`
	ValidatorFunction      *string `json:"validatorFunction,omitempty" bson:"validator_function,omitempty"`
	ValidationErrorMessage *string `json:"validationErrorMessage,omitempty" bson:"validation_error_message,omitempty"`
	Format                 *string `json:"format,omitempty" bson:"format,omitempty"`
}

type NodeType string

const (
	// Trigger nodes
	NodeTypeHTTPTrigger    NodeType = "http_trigger"
	NodeTypeMessageTrigger NodeType = "message_trigger"
	NodeTypeCronTrigger    NodeType = "cron_trigger"
	NodeTypeGRPCTrigger    NodeType = "grpc_trigger"

	// Logic nodes
	NodeTypeTransform NodeType = "transform"
	NodeTypeCondition NodeType = "condition"
	NodeTypeLoop      NodeType = "loop"
	NodeTypeVariable  NodeType = "variable"

	// Infrastructure nodes
	NodeTypeDatabaseQuery               NodeType = "database_query"
	NodeTypeDatabaseExecute             NodeType = "database_execute"
	NodeTypeDatabaseTransaction         NodeType = "database_transaction"
	NodeTypeDatabaseTransactionBegin    NodeType = "database_transaction_begin"
	NodeTypeDatabaseTransactionCommit   NodeType = "database_transaction_commit"
	NodeTypeDatabaseTransactionRollback NodeType = "database_transaction_rollback"
	NodeTypeDatabaseWithTx              NodeType = "database_with_tx"
	NodeTypeCacheGet                    NodeType = "cache_get"
	NodeTypeCacheSet                    NodeType = "cache_set"
	NodeTypeMessagePublish              NodeType = "message_publish"
	NodeTypeMessageSubscribe            NodeType = "message_subscribe"

	// Resilience Patterns
	NodeTypeCircuitBreaker NodeType = "circuit_breaker"
	NodeTypeRetry          NodeType = "retry"
	NodeTypeRateLimiter    NodeType = "rate_limiter"

	// Middleware
	NodeTypeMiddlewareLogger      NodeType = "middleware_logger"
	NodeTypeMiddlewareCompression NodeType = "middleware_compression"
	NodeTypeMiddlewareCors        NodeType = "middleware_cors"
	NodeTypeMiddlewareCsrf        NodeType = "middleware_csrf"

	// Inter-service communication
	NodeTypeServiceCall NodeType = "service_call"

	// Utility nodes
	NodeTypeLog            NodeType = "log"
	NodeTypeValidate       NodeType = "validate"
	NodeTypeValidateStruct NodeType = "validate_struct"
	NodeTypeValidateEmail  NodeType = "validate_email"
	NodeTypeValidateURL    NodeType = "validate_url"
	NodeTypeValidatePhone  NodeType = "validate_phone"
	NodeTypeValidateCustom NodeType = "validate_custom"
	NodeTypeSanitize       NodeType = "sanitize"
	NodeTypeSanitizeHTML   NodeType = "sanitize_html"
	NodeTypeSanitizeSQL    NodeType = "sanitize_sql"
	NodeTypeErrorHandler   NodeType = "error_handler"

	// Response nodes
	NodeTypeHTTPResponse    NodeType = "http_response"
	NodeTypeMessageResponse NodeType = "message_response"
	NodeTypeGRPCResponse    NodeType = "grpc_response"
)

type CreateHandlerFlowRequest struct {
	ProjectID   string     `json:"projectId" binding:"required"`
	ServiceID   string     `json:"serviceId" binding:"required"`
	Name        string     `json:"name" binding:"required"`
	Description string     `json:"description"`
	Nodes       []FlowNode `json:"nodes"`
	Edges       []FlowEdge `json:"edges"`
}

type UpdateHandlerFlowRequest struct {
	Name        *string     `json:"name"`
	Description *string     `json:"description"`
	Nodes       *[]FlowNode `json:"nodes"`
	Edges       *[]FlowEdge `json:"edges"`
}
