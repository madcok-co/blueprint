package main

import (
	"log"
	"os"
	"time"

	"github.com/blueprint/backend/internal/api"
	"github.com/blueprint/backend/internal/middleware"
	"github.com/blueprint/backend/internal/services"
	"github.com/blueprint/backend/pkg/auth"
	"github.com/blueprint/backend/pkg/config"
	"github.com/blueprint/backend/pkg/database"
	"github.com/blueprint/backend/pkg/logger"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

func main() {
	// Load config
	cfg := config.Load()

	// Initialize logger
	if err := logger.InitLogger(cfg.LogLevel, cfg.LogFormat); err != nil {
		log.Fatalf("Failed to initialize logger: %v", err)
	}
	defer logger.Sync()

	logger.Info("Starting Blueprint Server",
		zap.String("env", cfg.ServerEnv),
		zap.String("port", cfg.ServerPort),
	)

	// Set Gin mode
	if cfg.ServerEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// Connect to MongoDB
	db, err := database.NewMongoDB(cfg.MongoURI, cfg.MongoDB)
	if err != nil {
		logger.Fatal("Failed to connect to MongoDB", zap.Error(err))
	}
	defer db.Close()

	logger.Info("Connected to MongoDB")

	// Create indexes
	if err := db.EnsureIndexes(); err != nil {
		logger.Warn("Failed to create indexes", zap.Error(err))
	} else {
		logger.Info("Database indexes created successfully")
	}

	// Create output directory for generated projects
	if err := os.MkdirAll(cfg.OutputDir, 0755); err != nil {
		logger.Fatal("Failed to create output directory", zap.Error(err))
	}

	// Initialize services
	generatorService := services.NewGeneratorService(cfg.OutputDir)
	projectService := services.NewProjectService(db, generatorService)
	handlerFlowService := services.NewHandlerFlowService(db)
	userService := services.NewUserService(db, cfg.BCryptCost)

	// Initialize token service
	tokenExpiration, _ := time.ParseDuration(cfg.JWTExpiration)
	tokenService := auth.NewTokenService(cfg.JWTSecret, tokenExpiration)

	// Initialize handlers
	projectHandler := api.NewProjectHandler(projectService)
	handlerFlowHandler := api.NewHandlerFlowHandler(handlerFlowService)
	openAPIHandler := api.NewOpenAPIHandler(projectService, handlerFlowService)
	authHandler := api.NewAuthHandler(userService, tokenService)

	// Setup Gin router
	router := gin.New()

	// Global middleware
	router.Use(middleware.RequestID())
	router.Use(middleware.Logger())
	router.Use(middleware.Recovery())
	router.Use(middleware.SecurityHeaders())

	// Rate limiting
	if cfg.RateLimitEnabled {
		router.Use(middleware.NewRateLimiter(cfg.RateLimitRequestsPerMinute))
		logger.Info("Rate limiting enabled",
			zap.Int("requests_per_minute", cfg.RateLimitRequestsPerMinute),
		)
	}

	// CORS middleware
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{cfg.CORSOrigin},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization", "X-Request-ID"},
		AllowCredentials: true,
		ExposeHeaders:    []string{"X-Request-ID", "X-RateLimit-Limit", "X-RateLimit-Remaining"},
	}))

	router.Use(middleware.ErrorHandler())

	// Static files for downloads
	router.Static("/downloads", cfg.OutputDir)

	// API routes
	apiRoutes := router.Group("/api")
	{
		// Public auth routes
		auth := apiRoutes.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.POST("/refresh", authHandler.RefreshToken)
		}

		// Protected routes
		protected := apiRoutes.Group("")
		protected.Use(middleware.AuthMiddleware(tokenService))
		{
			// User routes
			protected.GET("/auth/me", authHandler.GetMe)
			protected.PUT("/auth/profile", authHandler.UpdateProfile)
			protected.POST("/auth/change-password", authHandler.ChangePassword)
			protected.POST("/auth/logout", authHandler.Logout)

			// Project routes
			projects := protected.Group("/projects")
			{
				// Public project routes (list and create don't need ownership check)
				projects.GET("", projectHandler.List)
				projects.POST("", projectHandler.Create)
				projects.GET("/:id", projectHandler.Get)

				// Create ownership middleware instance
				ownershipCheck := middleware.RequireProjectOwnership(projectService)

				// Protected project routes (require ownership verification)
				projects.PUT("/:id", ownershipCheck, projectHandler.Update)
				projects.DELETE("/:id", ownershipCheck, projectHandler.Delete)
				projects.POST("/:id/generate", ownershipCheck, projectHandler.Generate)
				projects.GET("/:id/openapi", ownershipCheck, openAPIHandler.GenerateOpenAPI)

				// Handler flow routes (all require project ownership)
				projects.GET("/:projectId/handlers", ownershipCheck, handlerFlowHandler.List)
				projects.POST("/:projectId/handlers", ownershipCheck, handlerFlowHandler.Create)
				projects.GET("/:projectId/handlers/:handlerId", ownershipCheck, handlerFlowHandler.Get)
				projects.PUT("/:projectId/handlers/:handlerId", ownershipCheck, handlerFlowHandler.Update)
				projects.DELETE("/:projectId/handlers/:handlerId", ownershipCheck, handlerFlowHandler.Delete)
			}
		}
	}

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// Start server
	addr := ":" + cfg.ServerPort
	logger.Info("Server starting", zap.String("address", addr))

	if err := router.Run(addr); err != nil {
		logger.Fatal("Failed to start server", zap.Error(err))
	}
}
