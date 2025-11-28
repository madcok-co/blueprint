package test

import (
	"context"
	"os"
	"testing"
	"time"

	"github.com/blueprint/backend/internal/models"
	"github.com/blueprint/backend/pkg/auth"
	"github.com/blueprint/backend/pkg/config"
	"github.com/blueprint/backend/pkg/database"
	"github.com/google/uuid"
	"go.mongodb.org/mongo-driver/mongo"
)

var (
	testDB           *database.MongoDB
	testConfig       *config.Config
	testTokenService *auth.TokenService
)

// TestMain runs before all tests
func TestMain(m *testing.M) {
	// Setup test configuration
	testConfig = &config.Config{
		MongoURI:         getEnv("TEST_MONGO_URI", "mongodb://localhost:27017"),
		MongoDB:          getEnv("TEST_MONGO_DB", "blueprint_test"),
		JWTSecret:        "test-secret-key-for-testing-only",
		JWTExpiration:    "1h",
		BCryptCost:       4, // Lower cost for faster tests
		ServerEnv:        "test",
		ServerPort:       "8080",
		CORSOrigin:       "http://localhost:5173",
		OutputDir:        "./test_output",
		RateLimitEnabled: false,
	}

	// Connect to test database
	db, err := database.NewMongoDB(testConfig.MongoURI, testConfig.MongoDB)
	if err != nil {
		panic("Failed to connect to test database: " + err.Error())
	}
	testDB = db

	// Initialize token service
	testTokenService = auth.NewTokenService(testConfig.JWTSecret, 1*time.Hour)

	// Create output directory for tests
	os.MkdirAll(testConfig.OutputDir, 0755)

	// Run tests
	code := m.Run()

	// Cleanup
	cleanup()

	os.Exit(code)
}

// cleanup removes all test data
func cleanup() {
	ctx := context.Background()

	// Drop all collections
	collections := []string{"users", "projects", "handler_flows"}
	for _, coll := range collections {
		testDB.Collection(coll).Drop(ctx)
	}

	// Remove test output directory
	os.RemoveAll(testConfig.OutputDir)

	// Close database connection
	testDB.Close()
}

// getEnv gets environment variable with default value
func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

// Helper functions for creating test data

// CreateTestUser creates a user for testing
func CreateTestUser(t *testing.T, email, name, role string) *models.User {
	hashedPassword, err := auth.HashPassword("Password123!", testConfig.BCryptCost)
	if err != nil {
		t.Fatalf("Failed to hash password: %v", err)
	}

	user := &models.User{
		ID:        uuid.New().String(),
		Email:     email,
		Password:  hashedPassword,
		Name:      name,
		Role:      models.UserRole(role),
		Active:    true,
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}

	_, err = testDB.Collection("users").InsertOne(context.Background(), user)
	if err != nil {
		t.Fatalf("Failed to create test user: %v", err)
	}

	return user
}

// CreateTestProject creates a project for testing
func CreateTestProject(t *testing.T, userID, name, moduleName string) *models.Project {
	project := &models.Project{
		ID:          uuid.New().String(),
		UserID:      userID,
		Name:        name,
		Description: "Test project",
		ModuleName:  moduleName,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
		Settings:    models.ProjectSettings{},
		Services:    []models.Service{},
		Structs:     []models.StructDefinition{},
	}

	_, err := testDB.Collection("projects").InsertOne(context.Background(), project)
	if err != nil {
		t.Fatalf("Failed to create test project: %v", err)
	}

	return project
}

// CreateTestHandler creates a handler flow for testing
func CreateTestHandler(t *testing.T, projectID, serviceID, name string) *models.HandlerFlow {
	handler := &models.HandlerFlow{
		ID:          uuid.New().String(),
		ProjectID:   projectID,
		ServiceID:   serviceID,
		Name:        name,
		Description: "Test handler",
		Nodes:       []models.FlowNode{},
		Edges:       []models.FlowEdge{},
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	_, err := testDB.Collection("handler_flows").InsertOne(context.Background(), handler)
	if err != nil {
		t.Fatalf("Failed to create test handler: %v", err)
	}

	return handler
}

// GetAuthToken generates a JWT token for testing
func GetAuthToken(t *testing.T, userID, email, role string) string {
	token, _, err := testTokenService.GenerateToken(userID, email, role)
	if err != nil {
		t.Fatalf("Failed to generate auth token: %v", err)
	}
	return token
}

// ClearCollection removes all documents from a collection
func ClearCollection(collectionName string) error {
	ctx := context.Background()
	_, err := testDB.Collection(collectionName).DeleteMany(ctx, map[string]interface{}{})
	return err
}

// GetCollection returns a MongoDB collection for testing
func GetCollection(name string) *mongo.Collection {
	return testDB.Collection(name)
}

// GetTestDB returns the test database instance
func GetTestDB() *database.MongoDB {
	return testDB
}

// GetTestConfig returns the test configuration
func GetTestConfig() *config.Config {
	return testConfig
}

// GetTestTokenService returns the test token service
func GetTestTokenService() *auth.TokenService {
	return testTokenService
}
