package services

import (
	"archive/zip"
	"bytes"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
	"text/template"

	"github.com/blueprint/backend/internal/models"
)

type GeneratorService struct {
	outputDir string
}

func NewGeneratorService(outputDir string) *GeneratorService {
	return &GeneratorService{
		outputDir: outputDir,
	}
}

func (s *GeneratorService) GenerateProject(project *models.Project, handlers []*models.HandlerFlow) (string, error) {
	projectDir := filepath.Join(s.outputDir, project.ID)

	// Create project directory
	if err := os.MkdirAll(projectDir, 0755); err != nil {
		return "", err
	}

	// Generate project structure
	if err := s.generateProjectStructure(projectDir, project); err != nil {
		return "", err
	}

	// Group handlers by service
	handlersByService := make(map[string][]*models.HandlerFlow)
	for _, handler := range handlers {
		handlersByService[handler.ServiceID] = append(handlersByService[handler.ServiceID], handler)
	}

	// Generate struct definitions for each service
	for _, service := range project.Services {
		if err := s.generateStructModels(projectDir, project, &service); err != nil {
			return "", err
		}
	}

	// Generate handlers for each service
	for serviceID, serviceHandlers := range handlersByService {
		service := s.findServiceByID(project, serviceID)
		if service == nil {
			continue
		}

		for _, handler := range serviceHandlers {
			if err := s.generateHandler(projectDir, project, service, handler); err != nil {
				return "", err
			}
		}
	}

	// Generate main files for each service
	for _, service := range project.Services {
		serviceHandlers := handlersByService[service.ID]
		if err := s.generateServiceMain(projectDir, project, &service, serviceHandlers); err != nil {
			return "", err
		}
	}

	// Generate docker-compose for multi-service setup
	if len(project.Services) > 1 {
		if err := s.generateDockerCompose(projectDir, project); err != nil {
			return "", err
		}
	}

	// Create zip file
	zipPath := filepath.Join(s.outputDir, project.ID+".zip")
	if err := s.zipProject(projectDir, zipPath); err != nil {
		return "", err
	}

	return fmt.Sprintf("/downloads/%s.zip", project.ID), nil
}

func (s *GeneratorService) generateProjectStructure(projectDir string, project *models.Project) error {
	// Create directories for each service
	for _, service := range project.Services {
		serviceName := toSnakeCase(service.Name)
		dirs := []string{
			fmt.Sprintf("services/%s/cmd", serviceName),
			fmt.Sprintf("services/%s/internal/handlers", serviceName),
			fmt.Sprintf("services/%s/internal/models", serviceName),
		}

		for _, dir := range dirs {
			if err := os.MkdirAll(filepath.Join(projectDir, dir), 0755); err != nil {
				return err
			}
		}
	}

	// Shared directories
	sharedDirs := []string{
		"pkg/config",
		"pkg/client",
	}

	for _, dir := range sharedDirs {
		if err := os.MkdirAll(filepath.Join(projectDir, dir), 0755); err != nil {
			return err
		}
	}

	// Generate go.mod
	goModContent := fmt.Sprintf(`module %s

go 1.21

require (
	github.com/madcok-co/unicorn v0.1.0
)
`, project.ModuleName)

	if err := os.WriteFile(filepath.Join(projectDir, "go.mod"), []byte(goModContent), 0644); err != nil {
		return err
	}

	// Generate shared config
	if err := s.generateSharedConfig(projectDir, project); err != nil {
		return err
	}

	// Generate inter-service client
	if err := s.generateServiceClient(projectDir, project); err != nil {
		return err
	}

	return nil
}

func (s *GeneratorService) generateHandler(projectDir string, project *models.Project, service *models.Service, handler *models.HandlerFlow) error {
	gen := &HandlerGenerator{
		Handler:    handler,
		Project:    project,
		Service:    service,
		ModuleName: project.ModuleName,
	}

	code, err := gen.Generate()
	if err != nil {
		return err
	}

	serviceName := toSnakeCase(service.Name)
	filename := fmt.Sprintf("%s_handler.go", toSnakeCase(handler.Name))
	filePath := filepath.Join(projectDir, "services", serviceName, "internal/handlers", filename)

	return os.WriteFile(filePath, []byte(code), 0644)
}

func (s *GeneratorService) generateServiceMain(projectDir string, project *models.Project, service *models.Service, handlers []*models.HandlerFlow) error {
	serviceName := toSnakeCase(service.Name)

	tmpl := `package main

import (
	"fmt"
	"log"

	"{{.ModuleName}}/services/{{.ServiceName}}/internal/handlers"
	"{{.ModuleName}}/pkg/config"
	"github.com/madcok-co/unicorn/core/pkg/app"
)

func main() {
	cfg := config.Load()

	application := app.New()

	// Register handlers
{{range .Handlers}}	handlers.Register{{.Name}}(application)
{{end}}

	// Start server
	port := cfg.Get("{{.ServiceNameUpper}}_PORT", "{{.Port}}")
	log.Printf("Starting {{.ServiceDisplayName}} on port %s", port)

	if err := application.RunOnPort(port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
`

	t, err := template.New("main").Parse(tmpl)
	if err != nil {
		return err
	}

	var buf bytes.Buffer
	data := struct {
		ModuleName         string
		ServiceName        string
		ServiceNameUpper   string
		ServiceDisplayName string
		Port               string
		Handlers           []*models.HandlerFlow
	}{
		ModuleName:         project.ModuleName,
		ServiceName:        serviceName,
		ServiceNameUpper:   strings.ToUpper(serviceName),
		ServiceDisplayName: service.Name,
		Port:               fmt.Sprintf("%d", service.Port),
		Handlers:           handlers,
	}

	if err := t.Execute(&buf, data); err != nil {
		return err
	}

	mainPath := filepath.Join(projectDir, "services", serviceName, "cmd/main.go")
	return os.WriteFile(mainPath, buf.Bytes(), 0644)
}

func (s *GeneratorService) generateSharedConfig(projectDir string, project *models.Project) error {
	configContent := `package config

import "os"

type Config struct {
	values map[string]string
}

func Load() *Config {
	return &Config{
		values: make(map[string]string),
	}
}

func (c *Config) Get(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
`

	configPath := filepath.Join(projectDir, "pkg/config/config.go")
	return os.WriteFile(configPath, []byte(configContent), 0644)
}

func (s *GeneratorService) generateStructModels(projectDir string, project *models.Project, service *models.Service) error {
	if len(project.Structs) == 0 {
		return nil
	}

	serviceName := toSnakeCase(service.Name)

	var buf bytes.Buffer
	buf.WriteString("package models\n\n")
	buf.WriteString("// Auto-generated struct definitions\n\n")

	for _, structDef := range project.Structs {
		// Add struct comment/description
		if structDef.Description != "" {
			buf.WriteString(fmt.Sprintf("// %s\n", structDef.Description))
		}

		// Start struct definition
		buf.WriteString(fmt.Sprintf("type %s struct {\n", structDef.Name))

		// Add fields
		for _, field := range structDef.Fields {
			// Build tags
			var tags []string
			if field.JSONTag != "" {
				tags = append(tags, fmt.Sprintf(`json:"%s"`, field.JSONTag))
			}
			if field.ValidationTag != "" {
				tags = append(tags, fmt.Sprintf(`validate:"%s"`, field.ValidationTag))
			}

			// Build tag string
			tagString := ""
			if len(tags) > 0 {
				tagString = fmt.Sprintf(" `%s`", strings.Join(tags, " "))
			}

			// Add field comment if exists
			if field.Description != "" {
				buf.WriteString(fmt.Sprintf("\t// %s\n", field.Description))
			}

			// Add field
			buf.WriteString(fmt.Sprintf("\t%s\t%s%s\n", field.Name, field.Type, tagString))
		}

		buf.WriteString("}\n\n")
	}

	modelsPath := filepath.Join(projectDir, "services", serviceName, "internal/models/models.go")
	return os.WriteFile(modelsPath, buf.Bytes(), 0644)
}

func (s *GeneratorService) generateServiceClient(projectDir string, project *models.Project) error {
	clientContent := `package client

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
)

type ServiceClient struct {
	baseURL string
	client  *http.Client
}

func NewServiceClient(baseURL string) *ServiceClient {
	return &ServiceClient{
		baseURL: baseURL,
		client:  &http.Client{},
	}
}

func (c *ServiceClient) Call(method, endpoint string, body interface{}) ([]byte, error) {
	var reqBody io.Reader
	if body != nil {
		jsonData, err := json.Marshal(body)
		if err != nil {
			return nil, err
		}
		reqBody = bytes.NewBuffer(jsonData)
	}

	req, err := http.NewRequest(method, c.baseURL+endpoint, reqBody)
	if err != nil {
		return nil, err
	}

	req.Header.Set("Content-Type", "application/json")

	resp, err := c.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		return nil, fmt.Errorf("request failed with status %d", resp.StatusCode)
	}

	return io.ReadAll(resp.Body)
}
`

	clientPath := filepath.Join(projectDir, "pkg/client/service_client.go")
	return os.WriteFile(clientPath, []byte(clientContent), 0644)
}

func (s *GeneratorService) generateDockerCompose(projectDir string, project *models.Project) error {
	tmpl := `version: '3.8'

services:
{{range .Services}}
  {{.ServiceName}}:
    build:
      context: .
      dockerfile: services/{{.ServiceName}}/Dockerfile
    container_name: {{$.ProjectName}}-{{.ServiceName}}
    ports:
      - "{{.Port}}:{{.Port}}"
    environment:
      {{.ServiceNameUpper}}_PORT: {{.Port}}
    networks:
      - {{$.ProjectName}}-network
{{end}}

networks:
  {{.ProjectName}}-network:
    driver: bridge
`

	t, err := template.New("docker-compose").Parse(tmpl)
	if err != nil {
		return err
	}

	type ServiceData struct {
		ServiceName      string
		ServiceNameUpper string
		Port             int
	}

	var services []ServiceData
	for _, service := range project.Services {
		services = append(services, ServiceData{
			ServiceName:      toSnakeCase(service.Name),
			ServiceNameUpper: strings.ToUpper(toSnakeCase(service.Name)),
			Port:             service.Port,
		})
	}

	var buf bytes.Buffer
	data := struct {
		ProjectName string
		Services    []ServiceData
	}{
		ProjectName: toSnakeCase(project.Name),
		Services:    services,
	}

	if err := t.Execute(&buf, data); err != nil {
		return err
	}

	dockerComposePath := filepath.Join(projectDir, "docker-compose.yml")
	return os.WriteFile(dockerComposePath, buf.Bytes(), 0644)
}

func (s *GeneratorService) findServiceByID(project *models.Project, serviceID string) *models.Service {
	for i := range project.Services {
		if project.Services[i].ID == serviceID {
			return &project.Services[i]
		}
	}
	return nil
}

func (s *GeneratorService) zipProject(source, target string) error {
	zipFile, err := os.Create(target)
	if err != nil {
		return err
	}
	defer zipFile.Close()

	archive := zip.NewWriter(zipFile)
	defer archive.Close()

	filepath.Walk(source, func(path string, info os.FileInfo, err error) error {
		if err != nil {
			return err
		}

		if info.IsDir() {
			return nil
		}

		header, err := zip.FileInfoHeader(info)
		if err != nil {
			return err
		}

		relPath, err := filepath.Rel(source, path)
		if err != nil {
			return err
		}
		header.Name = relPath

		writer, err := archive.CreateHeader(header)
		if err != nil {
			return err
		}

		file, err := os.Open(path)
		if err != nil {
			return err
		}
		defer file.Close()

		_, err = io.Copy(writer, file)
		return err
	})

	return nil
}

func toSnakeCase(s string) string {
	s = strings.ReplaceAll(s, " ", "_")
	s = strings.ReplaceAll(s, "-", "_")
	return strings.ToLower(s)
}
