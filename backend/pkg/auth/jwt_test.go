package auth

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
)

func TestGenerateToken(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	token, expiresAt, err := service.GenerateToken("user123", "test@example.com", "user")

	assert.NoError(t, err)
	assert.NotEmpty(t, token)
	assert.True(t, expiresAt.After(time.Now()))
	assert.True(t, expiresAt.Before(time.Now().Add(2*time.Hour)))
}

func TestGenerateToken_EmptyUserID(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	token, expiresAt, err := service.GenerateToken("", "test@example.com", "user")

	// Should still work - validation should happen at business logic layer
	assert.NoError(t, err)
	assert.NotEmpty(t, token)
	assert.True(t, expiresAt.After(time.Now()))
}

func TestValidateToken_Valid(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)
	token, _, _ := service.GenerateToken("user123", "test@example.com", "user")

	claims, err := service.ValidateToken(token)

	assert.NoError(t, err)
	assert.Equal(t, "user123", claims.UserID)
	assert.Equal(t, "test@example.com", claims.Email)
	assert.Equal(t, "user", claims.Role)
}

func TestValidateToken_Expired(t *testing.T) {
	service := NewTokenService("test-secret-key", -1*time.Hour) // Negative duration = already expired
	token, _, _ := service.GenerateToken("user123", "test@example.com", "user")

	// Wait a moment to ensure expiration
	time.Sleep(10 * time.Millisecond)

	_, err := service.ValidateToken(token)

	assert.Error(t, err)
	assert.Equal(t, ErrExpiredToken, err)
}

func TestValidateToken_InvalidSignature(t *testing.T) {
	service1 := NewTokenService("secret1", 1*time.Hour)
	service2 := NewTokenService("secret2", 1*time.Hour)

	token, _, _ := service1.GenerateToken("user123", "test@example.com", "user")

	_, err := service2.ValidateToken(token) // Different secret

	assert.Error(t, err)
	assert.Equal(t, ErrInvalidToken, err)
}

func TestValidateToken_InvalidFormat(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	_, err := service.ValidateToken("not-a-valid-jwt-token")

	assert.Error(t, err)
	assert.Equal(t, ErrInvalidToken, err)
}

func TestValidateToken_EmptyToken(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	_, err := service.ValidateToken("")

	assert.Error(t, err)
	assert.Equal(t, ErrInvalidToken, err)
}

func TestValidateToken_MalformedToken(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	testCases := []string{
		"eyJ.invalid.token",
		"only.two.parts",
		"",
		"not-jwt-format",
	}

	for _, tc := range testCases {
		_, err := service.ValidateToken(tc)
		assert.Error(t, err)
		assert.Equal(t, ErrInvalidToken, err, "Should reject token: %s", tc)
	}
}

func TestGenerateRefreshToken(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	refreshToken, err := service.GenerateRefreshToken("user123", "test@example.com", "user")

	assert.NoError(t, err)
	assert.NotEmpty(t, refreshToken)

	// Validate the refresh token to check expiry
	claims, err := service.ValidateToken(refreshToken)
	assert.NoError(t, err)
	assert.True(t, claims.ExpiresAt.Time.After(time.Now()))
}

func TestRefreshToken_Lifecycle(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	// Generate refresh token
	refreshToken, err := service.GenerateRefreshToken("user123", "test@example.com", "user")
	assert.NoError(t, err)

	// Validate refresh token
	claims, err := service.ValidateToken(refreshToken)
	assert.NoError(t, err)
	assert.Equal(t, "user123", claims.UserID)

	// Use refresh token to generate new access token
	newAccessToken, _, err := service.GenerateToken(claims.UserID, claims.Email, claims.Role)
	assert.NoError(t, err)
	assert.NotEmpty(t, newAccessToken)

	// Validate new access token
	newClaims, err := service.ValidateToken(newAccessToken)
	assert.NoError(t, err)
	assert.Equal(t, claims.UserID, newClaims.UserID)
	assert.Equal(t, claims.Email, newClaims.Email)
}

func TestTokenService_DifferentExpiration(t *testing.T) {
	shortService := NewTokenService("test-secret", 1*time.Second)
	longService := NewTokenService("test-secret", 1*time.Hour)

	shortToken, shortExpiry, _ := shortService.GenerateToken("user123", "test@example.com", "user")
	longToken, longExpiry, _ := longService.GenerateToken("user123", "test@example.com", "user")

	assert.NotEmpty(t, shortToken)
	assert.NotEmpty(t, longToken)
	assert.True(t, longExpiry.After(shortExpiry))
}

func TestTokenClaims_RolePreserved(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	roles := []string{"user", "admin", "guest", "moderator"}

	for _, role := range roles {
		token, _, err := service.GenerateToken("user123", "test@example.com", role)
		assert.NoError(t, err)

		claims, err := service.ValidateToken(token)
		assert.NoError(t, err)
		assert.Equal(t, role, claims.Role, "Role should be preserved: %s", role)
	}
}

func TestTokenClaims_EmailPreserved(t *testing.T) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	emails := []string{
		"test@example.com",
		"user.name+tag@domain.co.uk",
		"admin@localhost",
	}

	for _, email := range emails {
		token, _, err := service.GenerateToken("user123", email, "user")
		assert.NoError(t, err)

		claims, err := service.ValidateToken(token)
		assert.NoError(t, err)
		assert.Equal(t, email, claims.Email, "Email should be preserved: %s", email)
	}
}

// Benchmark tests
func BenchmarkGenerateToken(b *testing.B) {
	service := NewTokenService("test-secret-key", 1*time.Hour)

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		service.GenerateToken("user123", "test@example.com", "user")
	}
}

func BenchmarkValidateToken(b *testing.B) {
	service := NewTokenService("test-secret-key", 1*time.Hour)
	token, _, _ := service.GenerateToken("user123", "test@example.com", "user")

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		service.ValidateToken(token)
	}
}
