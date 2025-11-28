package api

import (
	"github.com/blueprint/backend/internal/models"
	"github.com/blueprint/backend/internal/services"
	"github.com/blueprint/backend/pkg/auth"
	"github.com/blueprint/backend/pkg/logger"
	"github.com/blueprint/backend/pkg/response"
	"github.com/blueprint/backend/pkg/validator"
	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

type AuthHandler struct {
	userService  *services.UserService
	tokenService *auth.TokenService
}

func NewAuthHandler(userService *services.UserService, tokenService *auth.TokenService) *AuthHandler {
	return &AuthHandler{
		userService:  userService,
		tokenService: tokenService,
	}
}

// Register handles user registration
func (h *AuthHandler) Register(c *gin.Context) {
	var req models.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, "Invalid request", err.Error())
		return
	}

	// Validate request
	if err := validator.Validate(&req); err != nil {
		response.UnprocessableEntity(c, "Validation failed", validator.FormatValidationErrors(err))
		return
	}

	// Register user
	user, err := h.userService.Register(c.Request.Context(), &req)
	if err != nil {
		if err == services.ErrEmailAlreadyExists {
			response.Conflict(c, "Email already registered")
			return
		}
		logger.Error("Failed to register user", zap.Error(err))
		response.InternalServerError(c, "Failed to register user")
		return
	}

	// Generate tokens
	token, expiresAt, err := h.tokenService.GenerateToken(user.ID, user.Email, string(user.Role))
	if err != nil {
		logger.Error("Failed to generate token", zap.Error(err))
		response.InternalServerError(c, "Failed to generate token")
		return
	}

	refreshToken, err := h.tokenService.GenerateRefreshToken(user.ID, user.Email, string(user.Role))
	if err != nil {
		logger.Error("Failed to generate refresh token", zap.Error(err))
		response.InternalServerError(c, "Failed to generate refresh token")
		return
	}

	logger.Info("User registered", zap.String("user_id", user.ID), zap.String("email", user.Email))

	response.Created(c, models.LoginResponse{
		Token:        token,
		RefreshToken: refreshToken,
		User:         user.ToUserInfo(),
		ExpiresAt:    expiresAt,
	})
}

// Login handles user login
func (h *AuthHandler) Login(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, "Invalid request", err.Error())
		return
	}

	// Validate request
	if err := validator.Validate(&req); err != nil {
		response.UnprocessableEntity(c, "Validation failed", validator.FormatValidationErrors(err))
		return
	}

	// Authenticate user
	user, err := h.userService.Login(c.Request.Context(), &req)
	if err != nil {
		if err == services.ErrInvalidCredentials {
			response.Unauthorized(c, "Invalid email or password")
			return
		}
		logger.Error("Login failed", zap.Error(err))
		response.InternalServerError(c, "Login failed")
		return
	}

	// Generate tokens
	token, expiresAt, err := h.tokenService.GenerateToken(user.ID, user.Email, string(user.Role))
	if err != nil {
		logger.Error("Failed to generate token", zap.Error(err))
		response.InternalServerError(c, "Failed to generate token")
		return
	}

	refreshToken, err := h.tokenService.GenerateRefreshToken(user.ID, user.Email, string(user.Role))
	if err != nil {
		logger.Error("Failed to generate refresh token", zap.Error(err))
		response.InternalServerError(c, "Failed to generate refresh token")
		return
	}

	logger.Info("User logged in", zap.String("user_id", user.ID), zap.String("email", user.Email))

	response.Success(c, models.LoginResponse{
		Token:        token,
		RefreshToken: refreshToken,
		User:         user.ToUserInfo(),
		ExpiresAt:    expiresAt,
	})
}

// RefreshToken handles token refresh
func (h *AuthHandler) RefreshToken(c *gin.Context) {
	var req models.RefreshTokenRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, "Invalid request", err.Error())
		return
	}

	// Generate new access token
	token, expiresAt, err := h.tokenService.RefreshAccessToken(req.RefreshToken)
	if err != nil {
		if err == auth.ErrExpiredToken {
			response.Unauthorized(c, "Refresh token expired")
			return
		}
		response.Unauthorized(c, "Invalid refresh token")
		return
	}

	response.Success(c, gin.H{
		"token":     token,
		"expiresAt": expiresAt,
	})
}

// GetMe returns current user info
func (h *AuthHandler) GetMe(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		response.Unauthorized(c, "User not authenticated")
		return
	}

	user, err := h.userService.GetByID(c.Request.Context(), userID)
	if err != nil {
		if err == services.ErrUserNotFound {
			response.NotFound(c, "User not found")
			return
		}
		logger.Error("Failed to get user", zap.Error(err))
		response.InternalServerError(c, "Failed to get user")
		return
	}

	response.Success(c, user.ToUserInfo())
}

// UpdateProfile updates user profile
func (h *AuthHandler) UpdateProfile(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		response.Unauthorized(c, "User not authenticated")
		return
	}

	var req models.UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, "Invalid request", err.Error())
		return
	}

	// Validate request
	if err := validator.Validate(&req); err != nil {
		response.UnprocessableEntity(c, "Validation failed", validator.FormatValidationErrors(err))
		return
	}

	user, err := h.userService.UpdateProfile(c.Request.Context(), userID, &req)
	if err != nil {
		logger.Error("Failed to update profile", zap.Error(err))
		response.InternalServerError(c, "Failed to update profile")
		return
	}

	logger.Info("Profile updated", zap.String("user_id", userID))
	response.Success(c, user.ToUserInfo())
}

// ChangePassword changes user password
func (h *AuthHandler) ChangePassword(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		response.Unauthorized(c, "User not authenticated")
		return
	}

	var req models.ChangePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, "Invalid request", err.Error())
		return
	}

	// Validate request
	if err := validator.Validate(&req); err != nil {
		response.UnprocessableEntity(c, "Validation failed", validator.FormatValidationErrors(err))
		return
	}

	err := h.userService.ChangePassword(c.Request.Context(), userID, &req)
	if err != nil {
		if err == services.ErrInvalidPassword {
			response.BadRequest(c, "Current password is incorrect", nil)
			return
		}
		logger.Error("Failed to change password", zap.Error(err))
		response.InternalServerError(c, "Failed to change password")
		return
	}

	logger.Info("Password changed", zap.String("user_id", userID))
	response.Success(c, gin.H{"message": "Password changed successfully"})
}

// Logout handles user logout (client-side token removal)
func (h *AuthHandler) Logout(c *gin.Context) {
	userID := c.GetString("user_id")
	logger.Info("User logged out", zap.String("user_id", userID))
	response.Success(c, gin.H{"message": "Logged out successfully"})
}
