package auth

import (
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestHashPassword(t *testing.T) {
	password := "SuperSecret123!"

	hash, err := HashPassword(password, 10)

	assert.NoError(t, err)
	assert.NotEmpty(t, hash)
	assert.NotEqual(t, password, hash)
	assert.True(t, len(hash) > 50, "Bcrypt hash should be long")
	assert.True(t, strings.HasPrefix(hash, "$2a$"), "Should be bcrypt hash")
}

func TestHashPassword_EmptyPassword(t *testing.T) {
	hash, err := HashPassword("", 10)

	// Bcrypt should still work with empty password
	assert.NoError(t, err)
	assert.NotEmpty(t, hash)
}

func TestHashPassword_LongPassword(t *testing.T) {
	// Bcrypt has a 72 byte limit - should return error for longer passwords
	password := strings.Repeat("a", 100)

	hash, err := HashPassword(password, 10)

	assert.Error(t, err, "Should reject password longer than 72 bytes")
	assert.Empty(t, hash)
}

func TestHashPassword_SpecialCharacters(t *testing.T) {
	passwords := []string{
		"P@ssw0rd!",
		"パスワード123",
		"contraseña_española",
		"пароль123",
		"🔒🔑secure123",
	}

	for _, pwd := range passwords {
		hash, err := HashPassword(pwd, 10)
		assert.NoError(t, err, "Should hash password: %s", pwd)
		assert.NotEmpty(t, hash)
	}
}

func TestHashPassword_Uniqueness(t *testing.T) {
	password := "SamePassword123!"

	hash1, err1 := HashPassword(password, 10)
	hash2, err2 := HashPassword(password, 10)

	assert.NoError(t, err1)
	assert.NoError(t, err2)
	assert.NotEqual(t, hash1, hash2, "Same password should produce different hashes (salt)")
}

func TestCheckPassword_Correct(t *testing.T) {
	password := "SuperSecret123!"
	hash, _ := HashPassword(password, 10)

	result := CheckPassword(password, hash)

	assert.True(t, result)
}

func TestCheckPassword_Incorrect(t *testing.T) {
	hash, _ := HashPassword("correct-password", 10)

	result := CheckPassword("wrong-password", hash)

	assert.False(t, result)
}

func TestCheckPassword_EmptyPassword(t *testing.T) {
	hash, _ := HashPassword("some-password", 10)

	result := CheckPassword("", hash)

	assert.False(t, result)
}

func TestCheckPassword_EmptyHash(t *testing.T) {
	result := CheckPassword("some-password", "")

	assert.False(t, result)
}

func TestCheckPassword_InvalidHash(t *testing.T) {
	invalidHashes := []string{
		"not-a-valid-hash",
		"$2a$10$invalid",
		"plaintext-password",
		"",
	}

	for _, hash := range invalidHashes {
		result := CheckPassword("password", hash)
		assert.False(t, result, "Should reject invalid hash: %s", hash)
	}
}

func TestCheckPassword_CaseSensitive(t *testing.T) {
	password := "Password123"
	hash, _ := HashPassword(password, 10)

	testCases := []struct {
		input       string
		shouldMatch bool
	}{
		{"Password123", true},
		{"password123", false},
		{"PASSWORD123", false},
		{"Password124", false},
	}

	for _, tc := range testCases {
		result := CheckPassword(tc.input, hash)
		if tc.shouldMatch {
			assert.True(t, result, "Should match: %s", tc.input)
		} else {
			assert.False(t, result, "Should not match: %s", tc.input)
		}
	}
}

func TestPasswordHashRoundtrip(t *testing.T) {
	testPasswords := []string{
		"Simple123",
		"C0mpl3x!P@ssw0rd#2024",
		"short",
		"スペシャル123",
		// Note: Not testing very long passwords as bcrypt has 72 byte limit
	}

	for _, pwd := range testPasswords {
		hash, err := HashPassword(pwd, 10)
		assert.NoError(t, err, "Failed to hash: %s", pwd)

		result := CheckPassword(pwd, hash)
		assert.True(t, result, "Failed to verify: %s", pwd)
	}
}

func TestHashPassword_Determinism(t *testing.T) {
	password := "TestPassword123"

	// Hash same password multiple times
	hashes := make([]string, 5)
	for i := 0; i < 5; i++ {
		hash, err := HashPassword(password, 10)
		assert.NoError(t, err)
		hashes[i] = hash

		// Each hash should verify the original password
		result := CheckPassword(password, hash)
		assert.True(t, result)
	}

	// All hashes should be different (due to random salt)
	for i := 0; i < len(hashes); i++ {
		for j := i + 1; j < len(hashes); j++ {
			assert.NotEqual(t, hashes[i], hashes[j], "Hashes should be unique")
		}
	}
}

// Benchmark tests
func BenchmarkHashPassword(b *testing.B) {
	password := "BenchmarkPassword123!"

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		HashPassword(password, 10)
	}
}

func BenchmarkCheckPassword(b *testing.B) {
	password := "BenchmarkPassword123!"
	hash, _ := HashPassword(password, 10)

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		CheckPassword(password, hash)
	}
}

func BenchmarkHashPassword_Parallel(b *testing.B) {
	password := "BenchmarkPassword123!"

	b.RunParallel(func(pb *testing.PB) {
		for pb.Next() {
			HashPassword(password, 10)
		}
	})
}
