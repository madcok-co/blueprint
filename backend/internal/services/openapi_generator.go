package services

import (
	"encoding/json"
	"fmt"
	"strings"

	"github.com/blueprint/backend/internal/models"
)

type OpenAPIGenerator struct {
	Project  *models.Project
	Handlers []*models.HandlerFlow
}

type OpenAPISpec struct {
	OpenAPI string                 `json:"openapi"`
	Info    OpenAPIInfo            `json:"info"`
	Servers []OpenAPIServer        `json:"servers"`
	Paths   map[string]interface{} `json:"paths"`
}

type OpenAPIInfo struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	Version     string `json:"version"`
}

type OpenAPIServer struct {
	URL         string `json:"url"`
	Description string `json:"description"`
}

func (g *OpenAPIGenerator) Generate() (string, error) {
	spec := OpenAPISpec{
		OpenAPI: "3.0.0",
		Info: OpenAPIInfo{
			Title:       g.Project.Name,
			Description: g.Project.Description,
			Version:     "1.0.0",
		},
		Servers: g.generateServers(),
		Paths:   make(map[string]interface{}),
	}

	// Generate paths from handlers
	for _, handler := range g.Handlers {
		if err := g.addHandlerToSpec(&spec, handler); err != nil {
			return "", err
		}
	}

	// Convert to JSON
	data, err := json.MarshalIndent(spec, "", "  ")
	if err != nil {
		return "", err
	}

	return string(data), nil
}

func (g *OpenAPIGenerator) generateServers() []OpenAPIServer {
	servers := []OpenAPIServer{}

	for _, service := range g.Project.Services {
		servers = append(servers, OpenAPIServer{
			URL:         fmt.Sprintf("http://localhost:%d", service.Port),
			Description: service.Description,
		})
	}

	if len(servers) == 0 {
		servers = append(servers, OpenAPIServer{
			URL:         "http://localhost:8080",
			Description: "Development server",
		})
	}

	return servers
}

func (g *OpenAPIGenerator) addHandlerToSpec(spec *OpenAPISpec, handler *models.HandlerFlow) error {
	// Find HTTP trigger
	var httpTrigger *models.FlowNode
	for i := range handler.Nodes {
		node := &handler.Nodes[i]
		if node.Type == models.NodeTypeHTTPTrigger {
			httpTrigger = node
			break
		}
	}

	if httpTrigger == nil {
		return nil // Skip non-HTTP handlers
	}

	path := "/"
	if httpTrigger.Data.Config.Path != nil {
		path = *httpTrigger.Data.Config.Path
	}

	method := "get"
	if httpTrigger.Data.Config.Method != nil {
		method = strings.ToLower(*httpTrigger.Data.Config.Method)
	}

	// Create path item if not exists
	if spec.Paths[path] == nil {
		spec.Paths[path] = make(map[string]interface{})
	}

	pathItem := spec.Paths[path].(map[string]interface{})

	// Create operation
	operation := map[string]interface{}{
		"summary":     handler.Name,
		"description": handler.Description,
		"operationId": toSnakeCase(handler.Name),
		"tags":        []string{g.getServiceName(handler.ServiceID)},
		"responses": map[string]interface{}{
			"200": map[string]interface{}{
				"description": "Successful response",
				"content": map[string]interface{}{
					"application/json": map[string]interface{}{
						"schema": map[string]interface{}{
							"type": "object",
						},
					},
				},
			},
			"400": map[string]interface{}{
				"description": "Bad request",
			},
			"500": map[string]interface{}{
				"description": "Internal server error",
			},
		},
	}

	// Add request body if POST/PUT/PATCH
	if method == "post" || method == "put" || method == "patch" {
		requestType := "Request"
		if httpTrigger.Data.Config.RequestType != nil {
			requestType = *httpTrigger.Data.Config.RequestType
		}

		operation["requestBody"] = map[string]interface{}{
			"required": true,
			"content": map[string]interface{}{
				"application/json": map[string]interface{}{
					"schema": map[string]interface{}{
						"$ref": fmt.Sprintf("#/components/schemas/%s", requestType),
					},
				},
			},
		}
	}

	// Add path parameters
	params := g.extractPathParameters(path)
	if len(params) > 0 {
		operation["parameters"] = params
	}

	pathItem[method] = operation
	spec.Paths[path] = pathItem

	return nil
}

func (g *OpenAPIGenerator) getServiceName(serviceID string) string {
	for _, service := range g.Project.Services {
		if service.ID == serviceID {
			return service.Name
		}
	}
	return "default"
}

func (g *OpenAPIGenerator) extractPathParameters(path string) []map[string]interface{} {
	params := []map[string]interface{}{}
	parts := strings.Split(path, "/")

	for _, part := range parts {
		if strings.HasPrefix(part, ":") {
			paramName := strings.TrimPrefix(part, ":")
			params = append(params, map[string]interface{}{
				"name":        paramName,
				"in":          "path",
				"required":    true,
				"description": fmt.Sprintf("The %s parameter", paramName),
				"schema": map[string]interface{}{
					"type": "string",
				},
			})
		}
	}

	return params
}
