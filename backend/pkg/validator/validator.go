package validator

import (
	"fmt"
	"regexp"
	"strings"

	"github.com/go-playground/validator/v10"
)

var validate *validator.Validate

func init() {
	validate = validator.New()

	// Register custom validators
	_ = validate.RegisterValidation("project_name", validateProjectName)
	_ = validate.RegisterValidation("module_name", validateModuleName)
	_ = validate.RegisterValidation("node_type", validateNodeType)
}

// Validate validates a struct
func Validate(data interface{}) error {
	return validate.Struct(data)
}

// FormatValidationErrors formats validation errors into a readable map
func FormatValidationErrors(err error) map[string]string {
	errors := make(map[string]string)

	if validationErrors, ok := err.(validator.ValidationErrors); ok {
		for _, e := range validationErrors {
			field := strings.ToLower(e.Field())
			errors[field] = formatError(e)
		}
	}

	return errors
}

func formatError(e validator.FieldError) string {
	switch e.Tag() {
	case "required":
		return fmt.Sprintf("%s is required", e.Field())
	case "email":
		return "Invalid email format"
	case "min":
		return fmt.Sprintf("%s must be at least %s characters", e.Field(), e.Param())
	case "max":
		return fmt.Sprintf("%s must be at most %s characters", e.Field(), e.Param())
	case "project_name":
		return "Project name can only contain letters, numbers, spaces, hyphens and underscores"
	case "module_name":
		return "Module name must be a valid Go module path (e.g., github.com/user/project)"
	case "node_type":
		return "Invalid node type"
	default:
		return fmt.Sprintf("%s is invalid", e.Field())
	}
}

// Custom validators

func validateProjectName(fl validator.FieldLevel) bool {
	projectName := fl.Field().String()
	// Allow letters, numbers, spaces, hyphens, underscores
	matched, _ := regexp.MatchString(`^[a-zA-Z0-9\s\-_]+$`, projectName)
	return matched
}

func validateModuleName(fl validator.FieldLevel) bool {
	moduleName := fl.Field().String()
	// Basic validation for Go module names
	// Should be like: github.com/user/repo or domain.com/path
	matched, _ := regexp.MatchString(`^[a-z0-9\-]+(\.[a-z0-9\-]+)+\/[a-z0-9\-\/]+$`, moduleName)
	return matched
}

func validateNodeType(fl validator.FieldLevel) bool {
	nodeType := fl.Field().String()
	validTypes := []string{
		"http_trigger", "message_trigger", "cron_trigger", "grpc_trigger",
		"transform", "if_condition", "for_loop", "variable",
		"database_query", "database_execute", "cache_get", "cache_set",
		"message_publish", "message_subscribe", "service_call",
		"log", "validate", "error_handler", "http_response",
	}

	for _, valid := range validTypes {
		if nodeType == valid {
			return true
		}
	}
	return false
}

// Sanitization helpers

// SanitizeString removes potentially dangerous characters
func SanitizeString(s string) string {
	// Remove null bytes
	s = strings.ReplaceAll(s, "\x00", "")
	// Trim whitespace
	s = strings.TrimSpace(s)
	return s
}

// SanitizeHTML removes HTML tags (basic)
func SanitizeHTML(s string) string {
	// Basic HTML tag removal
	re := regexp.MustCompile(`<[^>]*>`)
	return re.ReplaceAllString(s, "")
}
