package api

import (
	"net/http"
	"time"

	"github.com/blueprint/backend/internal/models"
	"github.com/blueprint/backend/internal/services"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type HandlerFlowHandler struct {
	service *services.HandlerFlowService
}

func NewHandlerFlowHandler(service *services.HandlerFlowService) *HandlerFlowHandler {
	return &HandlerFlowHandler{service: service}
}

func (h *HandlerFlowHandler) List(c *gin.Context) {
	projectID := c.Param("projectId")
	handlers, err := h.service.ListByProject(c.Request.Context(), projectID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, handlers)
}

func (h *HandlerFlowHandler) Get(c *gin.Context) {
	id := c.Param("handlerId")
	handler, err := h.service.Get(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Handler not found"})
		return
	}
	c.JSON(http.StatusOK, handler)
}

func (h *HandlerFlowHandler) Create(c *gin.Context) {
	projectID := c.Param("projectId")
	var req models.CreateHandlerFlowRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	handler := &models.HandlerFlow{
		ID:          uuid.New().String(),
		ProjectID:   projectID,
		ServiceID:   req.ServiceID,
		Name:        req.Name,
		Description: req.Description,
		Nodes:       req.Nodes,
		Edges:       req.Edges,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	if err := h.service.Create(c.Request.Context(), handler); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, handler)
}

func (h *HandlerFlowHandler) Update(c *gin.Context) {
	id := c.Param("handlerId")
	var req models.UpdateHandlerFlowRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	handler, err := h.service.Update(c.Request.Context(), id, &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, handler)
}

func (h *HandlerFlowHandler) Delete(c *gin.Context) {
	id := c.Param("handlerId")
	if err := h.service.Delete(c.Request.Context(), id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusNoContent, nil)
}
