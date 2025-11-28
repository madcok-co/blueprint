package api

import (
	"net/http"

	"github.com/blueprint/backend/internal/services"
	"github.com/gin-gonic/gin"
)

type OpenAPIHandler struct {
	projectService *services.ProjectService
	handlerService *services.HandlerFlowService
}

func NewOpenAPIHandler(projectService *services.ProjectService, handlerService *services.HandlerFlowService) *OpenAPIHandler {
	return &OpenAPIHandler{
		projectService: projectService,
		handlerService: handlerService,
	}
}

func (h *OpenAPIHandler) GenerateOpenAPI(c *gin.Context) {
	projectID := c.Param("id")

	// Get project
	project, err := h.projectService.Get(c.Request.Context(), projectID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
		return
	}

	// Get all handlers for this project
	handlers, err := h.handlerService.ListByProject(c.Request.Context(), projectID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Generate OpenAPI spec
	generator := &services.OpenAPIGenerator{
		Project:  project,
		Handlers: handlers,
	}

	spec, err := generator.Generate()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Return as JSON string
	c.Data(http.StatusOK, "application/json", []byte(spec))
}
