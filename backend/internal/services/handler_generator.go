package services

import (
	"bytes"
	"fmt"
	"strings"
	"text/template"

	"github.com/blueprint/backend/internal/models"
)

type HandlerGenerator struct {
	Handler    *models.HandlerFlow
	Project    *models.Project
	Service    *models.Service
	ModuleName string
}

type HandlerContext struct {
	PackageName       string
	HandlerName       string
	FunctionName      string
	HTTPMethod        string
	HTTPPath          string
	RequestType       string
	ResponseType      string
	HandlerBody       string
	Imports           []string
	HasHTTPTrigger    bool
	HasMessageTrigger bool
	HasCronTrigger    bool
	HasGRPCTrigger    bool
	MessageTopic      string
	CronSchedule      string
	GRPCService       string
	GRPCMethod        string
	Triggers          []TriggerInfo
}

type TriggerInfo struct {
	Type       string
	Method     string
	Path       string
	Topic      string
	Schedule   string
	Service    string
	GRPCMethod string
}

func (g *HandlerGenerator) Generate() (string, error) {
	ctx, err := g.buildContext()
	if err != nil {
		return "", err
	}

	tmpl := `package handlers

import (
	{{range .Imports}}"{{.}}"
	{{end}}
)

{{if .HasHTTPTrigger}}
type {{.RequestType}} struct {
	// TODO: Define request fields
}

type {{.ResponseType}} struct {
	// TODO: Define response fields
}
{{end}}

func {{.FunctionName}}(ctx *context.Context{{if .RequestType}}, req {{.RequestType}}{{end}}) (*{{.ResponseType}}, error) {
{{.HandlerBody}}
	return nil, nil
}

func Register{{.HandlerName}}(app *app.App) {
	handler := app.RegisterHandler({{.FunctionName}}).
		Named("{{.HandlerName}}")
	{{range .Triggers}}{{if eq .Type "http"}}.
		HTTP("{{.Method}}", "{{.Path}}"){{end}}{{if eq .Type "message"}}.
		Message("{{.Topic}}"){{end}}{{if eq .Type "cron"}}.
		Cron("{{.Schedule}}"){{end}}{{if eq .Type "grpc"}}.
		GRPC("{{.Service}}", "{{.GRPCMethod}}"){{end}}{{end}}.
		Done()
}
`

	t, err := template.New("handler").Parse(tmpl)
	if err != nil {
		return "", err
	}

	var buf bytes.Buffer
	if err := t.Execute(&buf, ctx); err != nil {
		return "", err
	}

	return buf.String(), nil
}

func (g *HandlerGenerator) buildContext() (*HandlerContext, error) {
	ctx := &HandlerContext{
		PackageName:  "handlers",
		HandlerName:  toPascalCase(g.Handler.Name),
		FunctionName: toPascalCase(g.Handler.Name),
		RequestType:  "Request",
		ResponseType: "Response",
		Imports: []string{
			"github.com/madcok-co/unicorn/core/pkg/app",
			"github.com/madcok-co/unicorn/core/pkg/context",
		},
		Triggers: []TriggerInfo{},
	}

	// Find all trigger nodes (multi-trigger support)
	for i := range g.Handler.Nodes {
		node := &g.Handler.Nodes[i]

		switch node.Type {
		case models.NodeTypeHTTPTrigger:
			ctx.HasHTTPTrigger = true
			trigger := TriggerInfo{Type: "http"}
			if node.Data.Config.Method != nil {
				trigger.Method = *node.Data.Config.Method
				ctx.HTTPMethod = *node.Data.Config.Method
			}
			if node.Data.Config.Path != nil {
				trigger.Path = *node.Data.Config.Path
				ctx.HTTPPath = *node.Data.Config.Path
			}
			if node.Data.Config.RequestType != nil {
				ctx.RequestType = *node.Data.Config.RequestType
			}
			if node.Data.Config.ResponseType != nil {
				ctx.ResponseType = *node.Data.Config.ResponseType
			}
			ctx.Triggers = append(ctx.Triggers, trigger)

		case models.NodeTypeMessageTrigger:
			ctx.HasMessageTrigger = true
			trigger := TriggerInfo{Type: "message"}
			if node.Data.Config.Topic != nil {
				trigger.Topic = *node.Data.Config.Topic
				ctx.MessageTopic = *node.Data.Config.Topic
			}
			ctx.Triggers = append(ctx.Triggers, trigger)

		case models.NodeTypeCronTrigger:
			ctx.HasCronTrigger = true
			trigger := TriggerInfo{Type: "cron"}
			if node.Data.Config.Schedule != nil {
				trigger.Schedule = *node.Data.Config.Schedule
				ctx.CronSchedule = *node.Data.Config.Schedule
			}
			ctx.Triggers = append(ctx.Triggers, trigger)

		case models.NodeTypeGRPCTrigger:
			ctx.HasGRPCTrigger = true
			trigger := TriggerInfo{Type: "grpc"}
			if node.Data.Config.ServiceName != nil {
				trigger.Service = *node.Data.Config.ServiceName
				ctx.GRPCService = *node.Data.Config.ServiceName
			}
			if node.Data.Config.MethodName != nil {
				trigger.GRPCMethod = *node.Data.Config.MethodName
				ctx.GRPCMethod = *node.Data.Config.MethodName
			}
			ctx.Triggers = append(ctx.Triggers, trigger)
		}
	}

	// No additional processing needed - all values set in switch statement above

	// Generate handler body from nodes
	body, err := g.generateHandlerBody()
	if err != nil {
		return nil, err
	}
	ctx.HandlerBody = body

	return ctx, nil
}

func (g *HandlerGenerator) generateHandlerBody() (string, error) {
	var body strings.Builder

	// Build execution graph
	executionOrder := g.buildExecutionOrder()

	for _, nodeID := range executionOrder {
		node := g.findNodeByID(nodeID)
		if node == nil {
			continue
		}

		code, err := g.generateNodeCode(node)
		if err != nil {
			return "", err
		}

		if code != "" {
			body.WriteString("\t")
			body.WriteString(code)
			body.WriteString("\n")
		}
	}

	return body.String(), nil
}

func (g *HandlerGenerator) buildExecutionOrder() []string {
	// Find start node (trigger)
	var startNodeID string
	for i := range g.Handler.Nodes {
		node := &g.Handler.Nodes[i]
		if g.isTriggerNode(node.Type) {
			startNodeID = node.ID
			break
		}
	}

	if startNodeID == "" {
		return []string{}
	}

	// Build graph using edges
	var order []string
	visited := make(map[string]bool)
	g.traverseGraph(startNodeID, &order, visited)

	return order
}

func (g *HandlerGenerator) traverseGraph(nodeID string, order *[]string, visited map[string]bool) {
	if visited[nodeID] {
		return
	}

	node := g.findNodeByID(nodeID)
	if node == nil {
		return
	}

	visited[nodeID] = true
	*order = append(*order, nodeID)

	// Find outgoing edges
	for i := range g.Handler.Edges {
		edge := &g.Handler.Edges[i]
		if edge.Source == nodeID {
			g.traverseGraph(edge.Target, order, visited)
		}
	}
}

func (g *HandlerGenerator) generateNodeCode(node *models.FlowNode) (string, error) {
	switch node.Type {
	case models.NodeTypeHTTPTrigger:
		return "", nil // Trigger nodes don't generate code in body

	case models.NodeTypeDatabaseQuery:
		return g.generateDatabaseQueryCode(node)

	case models.NodeTypeDatabaseExecute:
		return g.generateDatabaseExecuteCode(node)

	case models.NodeTypeTransform:
		return g.generateTransformCode(node)

	case models.NodeTypeCondition:
		return g.generateConditionCode(node)

	case models.NodeTypeLog:
		return g.generateLogCode(node)

	case models.NodeTypeCacheGet:
		return g.generateCacheGetCode(node)

	case models.NodeTypeCacheSet:
		return g.generateCacheSetCode(node)

	case models.NodeTypeDatabaseTransactionBegin:
		return g.generateTransactionBeginCode(node)

	case models.NodeTypeDatabaseTransactionCommit:
		return g.generateTransactionCommitCode(node)

	case models.NodeTypeDatabaseTransactionRollback:
		return g.generateTransactionRollbackCode(node)

	case models.NodeTypeDatabaseWithTx:
		return g.generateWithTxCode(node)

	case models.NodeTypeCircuitBreaker:
		return g.generateCircuitBreakerCode(node)

	case models.NodeTypeRetry:
		return g.generateRetryCode(node)

	case models.NodeTypeRateLimiter:
		return g.generateRateLimiterCode(node)

	case models.NodeTypeMiddlewareLogger:
		return g.generateMiddlewareLoggerCode(node)

	case models.NodeTypeMiddlewareCompression:
		return g.generateMiddlewareCompressionCode(node)

	case models.NodeTypeMiddlewareCors:
		return g.generateMiddlewareCorsCode(node)

	case models.NodeTypeMiddlewareCsrf:
		return g.generateMiddlewareCsrfCode(node)

	case models.NodeTypeMessagePublish:
		return g.generateMessagePublishCode(node)

	case models.NodeTypeMessageSubscribe:
		return g.generateMessageSubscribeCode(node)

	case models.NodeTypeValidate, models.NodeTypeValidateStruct:
		return g.generateValidateStructCode(node)

	case models.NodeTypeValidateEmail:
		return g.generateValidateEmailCode(node)

	case models.NodeTypeValidateURL:
		return g.generateValidateURLCode(node)

	case models.NodeTypeValidatePhone:
		return g.generateValidatePhoneCode(node)

	case models.NodeTypeValidateCustom:
		return g.generateValidateCustomCode(node)

	case models.NodeTypeSanitize, models.NodeTypeSanitizeHTML:
		return g.generateSanitizeHTMLCode(node)

	case models.NodeTypeSanitizeSQL:
		return g.generateSanitizeSQLCode(node)

	case models.NodeTypeHTTPResponse:
		return "", nil // Response nodes are handled separately

	default:
		return fmt.Sprintf("// TODO: Implement %s", node.Type), nil
	}
}

func (g *HandlerGenerator) generateDatabaseQueryCode(node *models.FlowNode) (string, error) {
	adapterName := "primary"
	if node.Data.Config.AdapterName != nil {
		adapterName = *node.Data.Config.AdapterName
	}

	query := ""
	if node.Data.Config.Query != nil {
		query = *node.Data.Config.Query
	}

	return fmt.Sprintf(`db := ctx.DB("%s")
	var result interface{}
	err := db.Raw("%s").Scan(&result).Error
	if err != nil {
		return nil, err
	}`, adapterName, query), nil
}

func (g *HandlerGenerator) generateDatabaseExecuteCode(node *models.FlowNode) (string, error) {
	adapterName := "primary"
	if node.Data.Config.AdapterName != nil {
		adapterName = *node.Data.Config.AdapterName
	}

	query := ""
	if node.Data.Config.Query != nil {
		query = *node.Data.Config.Query
	}

	return fmt.Sprintf(`db := ctx.DB("%s")
	err := db.Exec("%s").Error
	if err != nil {
		return nil, err
	}`, adapterName, query), nil
}

func (g *HandlerGenerator) generateTransformCode(node *models.FlowNode) (string, error) {
	if node.Data.Config.Code != nil {
		return *node.Data.Config.Code, nil
	}
	return "// TODO: Add transformation logic", nil
}

func (g *HandlerGenerator) generateConditionCode(node *models.FlowNode) (string, error) {
	condition := "true"
	if node.Data.Config.Code != nil {
		condition = *node.Data.Config.Code
	}

	return fmt.Sprintf(`if %s {
		// TODO: Handle true branch
	} else {
		// TODO: Handle false branch
	}`, condition), nil
}

func (g *HandlerGenerator) generateLogCode(node *models.FlowNode) (string, error) {
	return `ctx.Logger().Info("Log message")`, nil
}

func (g *HandlerGenerator) generateCacheGetCode(node *models.FlowNode) (string, error) {
	adapterName := "primary"
	if node.Data.Config.AdapterName != nil {
		adapterName = *node.Data.Config.AdapterName
	}

	key := "key"
	if node.Data.Config.Query != nil {
		key = *node.Data.Config.Query
	}

	return fmt.Sprintf(`cache := ctx.Cache("%s")
	var value interface{}
	err := cache.Get("%s", &value)
	if err != nil {
		return nil, err
	}`, adapterName, key), nil
}

func (g *HandlerGenerator) generateCacheSetCode(node *models.FlowNode) (string, error) {
	adapterName := "primary"
	if node.Data.Config.AdapterName != nil {
		adapterName = *node.Data.Config.AdapterName
	}

	key := "key"
	if node.Data.Config.Query != nil {
		key = *node.Data.Config.Query
	}

	return fmt.Sprintf(`cache := ctx.Cache("%s")
	err := cache.Set("%s", value, 0)
	if err != nil {
		return nil, err
	}`, adapterName, key), nil
}

func (g *HandlerGenerator) findNodeByID(id string) *models.FlowNode {
	for i := range g.Handler.Nodes {
		if g.Handler.Nodes[i].ID == id {
			return &g.Handler.Nodes[i]
		}
	}
	return nil
}

func (g *HandlerGenerator) isTriggerNode(nodeType models.NodeType) bool {
	return nodeType == models.NodeTypeHTTPTrigger ||
		nodeType == models.NodeTypeMessageTrigger ||
		nodeType == models.NodeTypeCronTrigger ||
		nodeType == models.NodeTypeGRPCTrigger
}

// Transaction Management Code Generators

func (g *HandlerGenerator) generateTransactionBeginCode(node *models.FlowNode) (string, error) {
	adapterName := "primary"
	if node.Data.Config.AdapterName != nil {
		adapterName = *node.Data.Config.AdapterName
	}

	isolationLevel := ""
	if node.Data.Config.IsolationLevel != nil {
		isolationLevel = fmt.Sprintf(`.WithIsolationLevel(%s)`, *node.Data.Config.IsolationLevel)
	}

	txName := "tx"
	if node.Data.Config.TransactionName != nil {
		txName = *node.Data.Config.TransactionName
	}

	return fmt.Sprintf(`// Begin Transaction
	%s := ctx.DB("%s").Begin()%s
	if %s.Error != nil {
		return nil, %s.Error
	}`, txName, adapterName, isolationLevel, txName, txName), nil
}

func (g *HandlerGenerator) generateTransactionCommitCode(node *models.FlowNode) (string, error) {
	txName := "tx"
	if node.Data.Config.TransactionName != nil {
		txName = *node.Data.Config.TransactionName
	}

	return fmt.Sprintf(`// Commit Transaction
	if err := %s.Commit().Error; err != nil {
		return nil, err
	}`, txName), nil
}

func (g *HandlerGenerator) generateTransactionRollbackCode(node *models.FlowNode) (string, error) {
	txName := "tx"
	if node.Data.Config.TransactionName != nil {
		txName = *node.Data.Config.TransactionName
	}

	return fmt.Sprintf(`// Rollback Transaction
	if err := %s.Rollback().Error; err != nil {
		return nil, err
	}`, txName), nil
}

func (g *HandlerGenerator) generateWithTxCode(node *models.FlowNode) (string, error) {
	adapterName := "primary"
	if node.Data.Config.AdapterName != nil {
		adapterName = *node.Data.Config.AdapterName
	}

	callback := "// TODO: Add transaction operations here"
	if node.Data.Config.TxCallback != nil {
		callback = *node.Data.Config.TxCallback
	}

	return fmt.Sprintf(`// Execute within Transaction
	err := ctx.DB("%s").WithTx(func(tx *gorm.DB) error {
		%s
		return nil
	})
	if err != nil {
		return nil, err
	}`, adapterName, callback), nil
}

// Resilience Pattern Code Generators

func (g *HandlerGenerator) generateCircuitBreakerCode(node *models.FlowNode) (string, error) {
	threshold := 5
	if node.Data.Config.CircuitBreakerThreshold != nil {
		threshold = *node.Data.Config.CircuitBreakerThreshold
	}

	timeout := "30s"
	if node.Data.Config.CircuitBreakerTimeout != nil {
		timeout = *node.Data.Config.CircuitBreakerTimeout
	}

	return fmt.Sprintf(`// Circuit Breaker
	cb := ctx.CircuitBreaker().
		WithThreshold(%d).
		WithTimeout("%s")

	err := cb.Execute(func() error {
		// TODO: Add protected operation here
		return nil
	})
	if err != nil {
		return nil, err
	}`, threshold, timeout), nil
}

func (g *HandlerGenerator) generateRetryCode(node *models.FlowNode) (string, error) {
	maxRetries := 3
	if node.Data.Config.MaxRetries != nil {
		maxRetries = *node.Data.Config.MaxRetries
	}

	retryDelay := "1s"
	if node.Data.Config.RetryDelay != nil {
		retryDelay = *node.Data.Config.RetryDelay
	}

	backoffMultiplier := 2.0
	if node.Data.Config.BackoffMultiplier != nil {
		backoffMultiplier = *node.Data.Config.BackoffMultiplier
	}

	return fmt.Sprintf(`// Retry with Exponential Backoff
	err := ctx.Retry().
		WithMaxRetries(%d).
		WithDelay("%s").
		WithBackoffMultiplier(%.1f).
		Execute(func() error {
			// TODO: Add operation to retry
			return nil
		})
	if err != nil {
		return nil, err
	}`, maxRetries, retryDelay, backoffMultiplier), nil
}

func (g *HandlerGenerator) generateRateLimiterCode(node *models.FlowNode) (string, error) {
	perSecond := 10
	if node.Data.Config.RateLimitPerSecond != nil {
		perSecond = *node.Data.Config.RateLimitPerSecond
	}

	burst := 20
	if node.Data.Config.RateLimitBurst != nil {
		burst = *node.Data.Config.RateLimitBurst
	}

	return fmt.Sprintf(`// Rate Limiter
	limiter := ctx.RateLimiter().
		WithRate(%d).
		WithBurst(%d)

	if !limiter.Allow() {
		return nil, fmt.Errorf("rate limit exceeded")
	}`, perSecond, burst), nil
}

// Middleware Code Generators

func (g *HandlerGenerator) generateMiddlewareLoggerCode(node *models.FlowNode) (string, error) {
	logHeaders := false
	if node.Data.Config.LogHeaders != nil {
		logHeaders = *node.Data.Config.LogHeaders
	}

	logBody := false
	if node.Data.Config.LogBody != nil {
		logBody = *node.Data.Config.LogBody
	}

	return fmt.Sprintf(`// Request/Response Logger Middleware
	// Note: This should be configured in main.go middleware chain
	// Example:
	// app.Use(middleware.Logger().
	//     WithHeaders(%t).
	//     WithBody(%t))`, logHeaders, logBody), nil
}

func (g *HandlerGenerator) generateMiddlewareCompressionCode(node *models.FlowNode) (string, error) {
	level := 6
	if node.Data.Config.CompressionLevel != nil {
		level = *node.Data.Config.CompressionLevel
	}

	return fmt.Sprintf(`// Compression Middleware
	// Note: This should be configured in main.go middleware chain
	// Example:
	// app.Use(middleware.Compression().WithLevel(%d))`, level), nil
}

func (g *HandlerGenerator) generateMiddlewareCorsCode(node *models.FlowNode) (string, error) {
	origins := []string{"*"}
	if node.Data.Config.CorsOrigins != nil && len(node.Data.Config.CorsOrigins) > 0 {
		origins = node.Data.Config.CorsOrigins
	}

	originsStr := strings.Join(origins, `", "`)

	return fmt.Sprintf(`// CORS Middleware
	// Note: This should be configured in main.go middleware chain
	// Example:
	// app.Use(middleware.CORS().
	//     WithOrigins("%s"))`, originsStr), nil
}

func (g *HandlerGenerator) generateMiddlewareCsrfCode(node *models.FlowNode) (string, error) {
	tokenLength := 32
	if node.Data.Config.CsrfTokenLength != nil {
		tokenLength = *node.Data.Config.CsrfTokenLength
	}

	return fmt.Sprintf(`// CSRF Protection Middleware
	// Note: This should be configured in main.go middleware chain
	// Example:
	// app.Use(middleware.CSRF().
	//     WithTokenLength(%d))`, tokenLength), nil
}

// Validation Code Generators

func (g *HandlerGenerator) generateValidateStructCode(node *models.FlowNode) (string, error) {
	variable := "request"
	if node.Data.Config.Variable != nil {
		variable = *node.Data.Config.Variable
	}

	tags := ""
	if node.Data.Config.ValidationTags != nil {
		tags = *node.Data.Config.ValidationTags
	}

	return fmt.Sprintf(`// Validate Struct
	validator := ctx.Validator()
	if err := validator.Struct(%s); err != nil {
		return nil, fmt.Errorf("validation failed: %%w", err)
	}
	// Tags used: %s`, variable, tags), nil
}

func (g *HandlerGenerator) generateValidateEmailCode(node *models.FlowNode) (string, error) {
	variable := "email"
	if node.Data.Config.Variable != nil {
		variable = *node.Data.Config.Variable
	}

	errMsg := "invalid email format"
	if node.Data.Config.ValidationErrorMessage != nil {
		errMsg = *node.Data.Config.ValidationErrorMessage
	}

	return fmt.Sprintf(`// Validate Email
	if !isValidEmail(%s) {
		return nil, fmt.Errorf("%s")
	}`, variable, errMsg), nil
}

func (g *HandlerGenerator) generateValidateURLCode(node *models.FlowNode) (string, error) {
	variable := "url"
	if node.Data.Config.Variable != nil {
		variable = *node.Data.Config.Variable
	}

	return fmt.Sprintf(`// Validate URL
	if _, err := url.Parse(%s); err != nil {
		return nil, fmt.Errorf("invalid URL: %%w", err)
	}`, variable), nil
}

func (g *HandlerGenerator) generateValidatePhoneCode(node *models.FlowNode) (string, error) {
	variable := "phone"
	if node.Data.Config.Variable != nil {
		variable = *node.Data.Config.Variable
	}

	countryCode := "ID"
	if node.Data.Config.Format != nil {
		countryCode = *node.Data.Config.Format
	}

	return fmt.Sprintf(`// Validate Phone Number
	if !isValidPhone(%s, "%s") {
		return nil, fmt.Errorf("invalid phone number")
	}`, variable, countryCode), nil
}

func (g *HandlerGenerator) generateValidateCustomCode(node *models.FlowNode) (string, error) {
	variable := "data"
	if node.Data.Config.Variable != nil {
		variable = *node.Data.Config.Variable
	}

	validatorFunc := "// TODO: Implement custom validator"
	if node.Data.Config.ValidatorFunction != nil {
		validatorFunc = *node.Data.Config.ValidatorFunction
	}

	return fmt.Sprintf(`// Custom Validation
	customValidator := %s
	if err := customValidator(%s); err != nil {
		return nil, fmt.Errorf("validation failed: %%w", err)
	}`, validatorFunc, variable), nil
}

func (g *HandlerGenerator) generateSanitizeHTMLCode(node *models.FlowNode) (string, error) {
	variable := "content"
	if node.Data.Config.Variable != nil {
		variable = *node.Data.Config.Variable
	}

	allowedTags := "p,br,strong,em"
	if node.Data.Config.Format != nil {
		allowedTags = *node.Data.Config.Format
	}

	return fmt.Sprintf(`// Sanitize HTML
	%s = sanitizeHTML(%s, []string{%s})`, variable, variable, wrapInQuotes(allowedTags)), nil
}

func (g *HandlerGenerator) generateSanitizeSQLCode(node *models.FlowNode) (string, error) {
	variable := "query"
	if node.Data.Config.Variable != nil {
		variable = *node.Data.Config.Variable
	}

	return fmt.Sprintf(`// Sanitize SQL
	%s = sanitizeSQL(%s)`, variable, variable), nil
}

func wrapInQuotes(s string) string {
	parts := strings.Split(s, ",")
	for i, part := range parts {
		parts[i] = fmt.Sprintf(`"%s"`, strings.TrimSpace(part))
	}
	return strings.Join(parts, ", ")
}

// Message Broker Code Generators

func (g *HandlerGenerator) generateMessagePublishCode(node *models.FlowNode) (string, error) {
	adapterName := "primary"
	if node.Data.Config.AdapterName != nil {
		adapterName = *node.Data.Config.AdapterName
	}

	topic := "events"
	if node.Data.Config.Topic != nil {
		topic = *node.Data.Config.Topic
	}

	variable := "message"
	if node.Data.Config.Variable != nil {
		variable = *node.Data.Config.Variable
	}

	return fmt.Sprintf(`// Publish Message to Broker
	broker := ctx.Broker("%s")
	err := broker.Publish("%s", %s)
	if err != nil {
		return nil, fmt.Errorf("failed to publish message: %%w", err)
	}`, adapterName, topic, variable), nil
}

func (g *HandlerGenerator) generateMessageSubscribeCode(node *models.FlowNode) (string, error) {
	adapterName := "primary"
	if node.Data.Config.AdapterName != nil {
		adapterName = *node.Data.Config.AdapterName
	}

	topic := "events"
	if node.Data.Config.Topic != nil {
		topic = *node.Data.Config.Topic
	}

	consumerGroup := "default"
	if node.Data.Config.Variable != nil {
		consumerGroup = *node.Data.Config.Variable
	}

	return fmt.Sprintf(`// Subscribe to Messages
	broker := ctx.Broker("%s")
	err := broker.Subscribe("%s", "%s", func(msg []byte) error {
		// TODO: Process message
		ctx.Logger().Info("Received message", "topic", "%s", "size", len(msg))
		return nil
	})
	if err != nil {
		return nil, fmt.Errorf("failed to subscribe: %%w", err)
	}`, adapterName, topic, consumerGroup, topic), nil
}

func toPascalCase(s string) string {
	words := strings.FieldsFunc(s, func(r rune) bool {
		return r == ' ' || r == '-' || r == '_'
	})

	for i, word := range words {
		words[i] = strings.Title(strings.ToLower(word))
	}

	return strings.Join(words, "")
}
