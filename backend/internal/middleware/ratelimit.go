package middleware

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type rateLimiter struct {
	requests map[string]*clientRate
	mu       sync.RWMutex
	limit    int
	window   time.Duration
}

type clientRate struct {
	count     int
	resetTime time.Time
}

// NewRateLimiter creates a new rate limiter middleware
func NewRateLimiter(requestsPerMinute int) gin.HandlerFunc {
	limiter := &rateLimiter{
		requests: make(map[string]*clientRate),
		limit:    requestsPerMinute,
		window:   time.Minute,
	}

	// Cleanup old entries every minute
	go limiter.cleanup()

	return func(c *gin.Context) {
		clientIP := c.ClientIP()

		limiter.mu.Lock()
		defer limiter.mu.Unlock()

		now := time.Now()
		rate, exists := limiter.requests[clientIP]

		if !exists || now.After(rate.resetTime) {
			limiter.requests[clientIP] = &clientRate{
				count:     1,
				resetTime: now.Add(limiter.window),
			}
			c.Next()
			return
		}

		if rate.count >= limiter.limit {
			c.Header("X-RateLimit-Limit", string(rune(limiter.limit)))
			c.Header("X-RateLimit-Remaining", "0")
			c.Header("X-RateLimit-Reset", string(rune(rate.resetTime.Unix())))
			c.JSON(http.StatusTooManyRequests, gin.H{
				"error": "Rate limit exceeded. Please try again later.",
			})
			c.Abort()
			return
		}

		rate.count++
		c.Header("X-RateLimit-Limit", string(rune(limiter.limit)))
		c.Header("X-RateLimit-Remaining", string(rune(limiter.limit-rate.count)))
		c.Next()
	}
}

func (rl *rateLimiter) cleanup() {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()

	for range ticker.C {
		rl.mu.Lock()
		now := time.Now()
		for ip, rate := range rl.requests {
			if now.After(rate.resetTime) {
				delete(rl.requests, ip)
			}
		}
		rl.mu.Unlock()
	}
}
