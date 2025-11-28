package config

import (
	"log"
	"os"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	// Server
	ServerPort string
	ServerEnv  string
	ServerHost string

	// Database
	MongoURI string
	MongoDB  string

	// CORS
	CORSOrigin string

	// JWT
	JWTSecret     string
	JWTExpiration string

	// Rate Limiting
	RateLimitEnabled           bool
	RateLimitRequestsPerMinute int

	// Security
	BCryptCost    int
	SessionSecret string

	// Output
	OutputDir string

	// Logging
	LogLevel  string
	LogFormat string

	// Features
	EnableRegistration      bool
	EnableProjectGeneration bool
	MaxProjectsPerUser      int
}

func Load() *Config {
	// Load .env file if exists (ignore error in production)
	_ = godotenv.Load()

	cfg := &Config{
		ServerPort: getEnv("SERVER_PORT", "8080"),
		ServerEnv:  getEnv("SERVER_ENV", "development"),
		ServerHost: getEnv("SERVER_HOST", "localhost"),

		MongoURI: getEnv("MONGO_URI", "mongodb://localhost:27017"),
		MongoDB:  getEnv("MONGO_DB", "blueprint"),

		CORSOrigin: getEnv("CORS_ORIGIN", "http://localhost:5173"),

		JWTSecret:     getEnv("JWT_SECRET", "change-this-secret-in-production"),
		JWTExpiration: getEnv("JWT_EXPIRATION", "24h"),

		RateLimitEnabled:           getBoolEnv("RATE_LIMIT_ENABLED", true),
		RateLimitRequestsPerMinute: getIntEnv("RATE_LIMIT_REQUESTS_PER_MINUTE", 100),

		BCryptCost:    getIntEnv("BCRYPT_COST", 12),
		SessionSecret: getEnv("SESSION_SECRET", "change-this-secret-in-production"),

		OutputDir: getEnv("OUTPUT_DIR", "./generated"),

		LogLevel:  getEnv("LOG_LEVEL", "info"),
		LogFormat: getEnv("LOG_FORMAT", "json"),

		EnableRegistration:      getBoolEnv("ENABLE_REGISTRATION", true),
		EnableProjectGeneration: getBoolEnv("ENABLE_PROJECT_GENERATION", true),
		MaxProjectsPerUser:      getIntEnv("MAX_PROJECTS_PER_USER", 10),
	}

	// Validate critical config
	if cfg.ServerEnv == "production" {
		if cfg.JWTSecret == "change-this-secret-in-production" {
			log.Fatal("JWT_SECRET must be set in production")
		}
		if cfg.SessionSecret == "change-this-secret-in-production" {
			log.Fatal("SESSION_SECRET must be set in production")
		}
	}

	return cfg
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func getIntEnv(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		if intVal, err := strconv.Atoi(value); err == nil {
			return intVal
		}
	}
	return defaultValue
}

func getBoolEnv(key string, defaultValue bool) bool {
	if value := os.Getenv(key); value != "" {
		lower := strings.ToLower(value)
		return lower == "true" || lower == "1" || lower == "yes"
	}
	return defaultValue
}
