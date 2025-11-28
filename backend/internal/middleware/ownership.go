package middleware

import (
	"github.com/blueprint/backend/internal/services"
	"github.com/blueprint/backend/pkg/logger"
	"github.com/blueprint/backend/pkg/response"
	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

// RequireProjectOwnership verifies that the authenticated user owns the project
// Admin users can access any project, regular users can only access their own
func RequireProjectOwnership(projectService *services.ProjectService) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Extract project ID from URL params
		projectID := c.Param("id")
		if projectID == "" {
			projectID = c.Param("projectId")
		}

		if projectID == "" {
			logger.Error("Project ownership check failed: missing project ID",
				zap.String("path", c.Request.URL.Path),
			)
			response.BadRequest(c, "Project ID is required", nil)
			c.Abort()
			return
		}

		userID := c.GetString("user_id")
		userRole := c.GetString("user_role")
		userEmail := c.GetString("user_email")

		// Admin bypass - admins can access any project
		if userRole == "admin" {
			logger.Info("Admin accessing project",
				zap.String("project_id", projectID),
				zap.String("admin_email", userEmail),
			)
			c.Next()
			return
		}

		// Verify ownership for regular users
		project, err := projectService.GetByUser(c.Request.Context(), projectID, userID)
		if err != nil || project == nil {
			logger.Warn("Unauthorized project access attempt",
				zap.String("project_id", projectID),
				zap.String("user_id", userID),
				zap.String("user_email", userEmail),
				zap.Error(err),
			)
			response.Forbidden(c, "Access denied: you do not own this project")
			c.Abort()
			return
		}

		// Cache project in context to avoid duplicate queries
		c.Set("project", project)

		logger.Debug("Project ownership verified",
			zap.String("project_id", projectID),
			zap.String("user_id", userID),
		)

		c.Next()
	}
}
