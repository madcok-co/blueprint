package api

import (
	"net/http"
	"time"

	"github.com/blueprint/backend/internal/models"
	"github.com/blueprint/backend/internal/services"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type ProjectHandler struct {
	service *services.ProjectService
}

func NewProjectHandler(service *services.ProjectService) *ProjectHandler {
	return &ProjectHandler{service: service}
}

func (h *ProjectHandler) List(c *gin.Context) {
	userID := c.GetString("user_id")
	userRole := c.GetString("user_role")

	var projects []*models.Project
	var err error

	// Admin can see all projects, users see only their own
	if userRole == "admin" {
		projects, err = h.service.List(c.Request.Context())
	} else {
		projects, err = h.service.ListByUser(c.Request.Context(), userID)
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, projects)
}

func (h *ProjectHandler) Get(c *gin.Context) {
	id := c.Param("id")
	userID := c.GetString("user_id")
	userRole := c.GetString("user_role")

	var project *models.Project
	var err error

	// Admin can see any project, users see only their own
	if userRole == "admin" {
		project, err = h.service.Get(c.Request.Context(), id)
	} else {
		project, err = h.service.GetByUser(c.Request.Context(), id, userID)
	}

	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
		return
	}
	c.JSON(http.StatusOK, project)
}

func (h *ProjectHandler) Create(c *gin.Context) {
	var req models.CreateProjectRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID := c.GetString("user_id")

	project := &models.Project{
		ID:          uuid.New().String(),
		UserID:      userID,
		Name:        req.Name,
		Description: req.Description,
		ModuleName:  req.ModuleName,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
		Settings:    req.Settings,
		Services:    req.Services,
		Structs:     req.Structs,
	}

	if err := h.service.Create(c.Request.Context(), project); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, project)
}

func (h *ProjectHandler) Update(c *gin.Context) {
	id := c.Param("id")
	var req models.UpdateProjectRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	project, err := h.service.Update(c.Request.Context(), id, &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, project)
}

func (h *ProjectHandler) Delete(c *gin.Context) {
	id := c.Param("id")
	if err := h.service.Delete(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}

func (h *ProjectHandler) Generate(c *gin.Context) {
	id := c.Param("id")

	downloadURL, err := h.service.GenerateProject(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"downloadUrl": downloadURL})
}
