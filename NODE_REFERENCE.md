# Complete Node Reference

Dokumentasi lengkap semua node types yang tersedia di Blueprint dengan contoh generated code.

## 📋 Table of Contents

- [Trigger Nodes](#trigger-nodes)
- [Variables & Constants](#variables--constants)
- [Data Types & Structures](#data-types--structures)
- [Control Flow](#control-flow)
- [Functions](#functions)
- [Concurrency](#concurrency)
- [Error Handling](#error-handling)
- [Type Operations](#type-operations)
- [Pointer Operations](#pointer-operations)
- [String Operations](#string-operations)
- [Array/Slice Operations](#arrayslice-operations)
- [Map Operations](#map-operations)
- [JSON Operations](#json-operations)
- [File Operations](#file-operations)
- [HTTP Client](#http-client)
- [Database Operations](#database-operations)
- [Cache Operations](#cache-operations)
- [Message Queue](#message-queue)
- [Inter-Service Communication](#inter-service-communication)
- [Logging](#logging)
- [Validation](#validation)
- [Context Operations](#context-operations)
- [Crypto Operations](#crypto-operations)
- [Time Operations](#time-operations)
- [Regex Operations](#regex-operations)
- [Math Operations](#math-operations)
- [Comparison & Logical](#comparison--logical)
- [Response Nodes](#response-nodes)

---

## Trigger Nodes

### HTTP Trigger 🌐
**Entry point untuk HTTP requests**

**Config:**
- Method: GET, POST, PUT, DELETE, PATCH
- Path: `/users/:id`
- Request Type: Go struct name
- Response Type: Go struct name
- Comment: Handler description

**Generated Code:**
```go
// Get user by ID
func GetUser(ctx *context.Context, req GetUserRequest) (*User, error) {
    // Handler implementation
}

app.RegisterHandler(GetUser).
    Named("get-user").
    HTTP("GET", "/users/:id").
    Done()
```

### Message Trigger 📨
**Entry point untuk message broker events**

**Config:**
- Topic: `user.created`
- Request Type: Message struct
- Comment: Message handler description

**Generated Code:**
```go
// Handle user created event
func HandleUserCreated(ctx *context.Context, msg UserCreatedMessage) error {
    // Handler implementation
}

app.RegisterHandler(HandleUserCreated).
    Named("handle-user-created").
    Message("user.created").
    Done()
```

### Cron Trigger ⏰
**Scheduled tasks**

**Config:**
- Schedule: `0 */5 * * *` (every 5 minutes)
- Comment: Task description

**Generated Code:**
```go
// Cleanup expired tokens every 5 minutes
func CleanupTokens(ctx *context.Context) error {
    // Cleanup logic
}

app.RegisterHandler(CleanupTokens).
    Named("cleanup-tokens").
    Cron("0 */5 * * *").
    Done()
```

---

## Variables & Constants

### Variable Declare 📦
**Declare new variable**

**Config:**
- Name: `userID`
- Type: `string`
- Value: `"user-123"` (optional)
- Comment: Variable purpose

**Generated Code:**
```go
// Store user ID from request
var userID string = "user-123"
```

### Variable Assign 📝
**Assign value to existing variable**

**Config:**
- Name: `count`
- Value: `count + 1`
- Comment: Assignment purpose

**Generated Code:**
```go
// Increment counter
count = count + 1
```

### Constant Declare 🔒
**Declare constant**

**Config:**
- Name: `MaxRetries`
- Type: `int`
- Value: `3`
- Comment: Constant purpose

**Generated Code:**
```go
// Maximum number of retry attempts
const MaxRetries int = 3
```

---

## Data Types & Structures

### Struct Define 📐
**Define custom struct**

**Config:**
- Name: `User`
- Fields: [{name: "ID", type: "string", tag: "json:\"id\""}, ...]
- Comment: Struct purpose

**Generated Code:**
```go
// User represents a system user
type User struct {
    ID    string `json:"id"`
    Name  string `json:"name"`
    Email string `json:"email"`
}
```

### Interface Define 🔌
**Define interface**

**Config:**
- Name: `UserRepository`
- Methods: [{name: "GetByID", params: "id string", returns: "(*User, error)"}]
- Comment: Interface purpose

**Generated Code:**
```go
// UserRepository defines user data access operations
type UserRepository interface {
    GetByID(id string) (*User, error)
    Create(user *User) error
}
```

### Slice Create 📚
**Create slice**

**Config:**
- Name: `users`
- Element Type: `User`
- Capacity: `10` (optional)
- Comment: Slice purpose

**Generated Code:**
```go
// Store list of users
users := make([]User, 0, 10)
```

### Map Create 🗺️
**Create map**

**Config:**
- Name: `userMap`
- Key Type: `string`
- Value Type: `*User`
- Comment: Map purpose

**Generated Code:**
```go
// Map user ID to user object
userMap := make(map[string]*User)
```

### Channel Create 📡
**Create channel**

**Config:**
- Name: `userChan`
- Type: `User`
- Buffer: `5` (optional)
- Comment: Channel purpose

**Generated Code:**
```go
// Channel for user processing pipeline
userChan := make(chan User, 5)
```

---

## Control Flow

### If Condition ❓
**Simple if statement**

**Config:**
- Condition: `user.Age >= 18`
- Comment: Condition purpose

**Generated Code:**
```go
// Check if user is adult
if user.Age >= 18 {
    // Handle adult user
}
```

### If-Else 🔀
**If-else statement**

**Config:**
- Condition: `err != nil`
- Comment: Branch logic

**Generated Code:**
```go
// Handle error or continue
if err != nil {
    // Handle error
} else {
    // Continue normal flow
}
```

### Switch Case 🎛️
**Switch statement**

**Config:**
- Variable: `status`
- Cases: [{condition: "active"}, {condition: "pending"}, ...]
- Comment: Switch purpose

**Generated Code:**
```go
// Handle different user statuses
switch status {
case "active":
    // Handle active
case "pending":
    // Handle pending
default:
    // Handle unknown
}
```

### For Loop 🔁
**Traditional for loop**

**Config:**
- Variable: `i`
- Condition: `i < 10`
- Increment: `i++`
- Comment: Loop purpose

**Generated Code:**
```go
// Process 10 items
for i := 0; i < 10; i++ {
    // Process item
}
```

### For Range 🔄
**Range over collection**

**Config:**
- Variable: `user`
- Range: `users`
- Comment: Iteration purpose

**Generated Code:**
```go
// Process each user
for _, user := range users {
    // Process user
}
```

---

## Functions

### Function Call 📞
**Call function**

**Config:**
- Function: `ProcessUser`
- Args: `user, options`
- Assign To: `result, err` (optional)
- Comment: Call purpose

**Generated Code:**
```go
// Process user with default options
result, err := ProcessUser(user, options)
```

### Function Define 🔧
**Define custom function**

**Config:**
- Name: `CalculateTotal`
- Parameters: [{name: "price", type: "float64"}, {name: "qty", type: "int"}]
- Returns: ["float64"]
- Body: `return price * float64(qty)`
- Comment: Function purpose

**Generated Code:**
```go
// Calculate total price from unit price and quantity
func CalculateTotal(price float64, qty int) float64 {
    return price * float64(qty)
}
```

### Method Call 📱
**Call method on object**

**Config:**
- Receiver: `user`
- Method: `Validate`
- Args: (optional)
- Comment: Method purpose

**Generated Code:**
```go
// Validate user data
err := user.Validate()
```

### Defer ⏳
**Defer function execution**

**Config:**
- Function: `file.Close()`
- Comment: Defer purpose

**Generated Code:**
```go
// Ensure file is closed when function exits
defer file.Close()
```

---

## Concurrency

### Goroutine 🚀
**Launch goroutine**

**Config:**
- Function: `ProcessInBackground`
- Args: `data`
- Comment: Goroutine purpose

**Generated Code:**
```go
// Process data in background
go ProcessInBackground(data)
```

### Channel Send 📤
**Send to channel**

**Config:**
- Channel: `userChan`
- Value: `user`
- Comment: Send purpose

**Generated Code:**
```go
// Send user to processing channel
userChan <- user
```

### Channel Receive 📥
**Receive from channel**

**Config:**
- Channel: `userChan`
- Assign To: `user`
- Comment: Receive purpose

**Generated Code:**
```go
// Receive user from channel
user := <-userChan
```

### Select Case 🎯
**Select on multiple channels**

**Config:**
- Cases: [{channel: "userChan", operation: "receive"}, {channel: "done", operation: "receive"}]
- Comment: Select purpose

**Generated Code:**
```go
// Wait for user or done signal
select {
case user := <-userChan:
    // Process user
case <-done:
    // Cleanup and exit
}
```

### WaitGroup ⏱️
**Synchronize goroutines**

**Config:**
- Name: `wg`
- Operation: `Add(1)` | `Wait()` | `Done()`
- Comment: WaitGroup operation

**Generated Code:**
```go
// Wait for all goroutines to complete
var wg sync.WaitGroup
wg.Add(1)
// ... launch goroutine
wg.Wait()
```

---

## Error Handling

### Error Create ⚠️
**Create error**

**Config:**
- Message: `user not found`
- Variable: `err`
- Comment: Error purpose

**Generated Code:**
```go
// Return user not found error
err := errors.New("user not found")
```

### Error Check ✅
**Check and handle error**

**Config:**
- Variable: `err`
- Comment: Error handling logic

**Generated Code:**
```go
// Check for errors from database operation
if err != nil {
    return nil, err
}
```

### Error Wrap 🎁
**Wrap error with context**

**Config:**
- Error: `err`
- Message: `failed to create user`
- Comment: Wrap purpose

**Generated Code:**
```go
// Add context to database error
if err != nil {
    return nil, fmt.Errorf("failed to create user: %w", err)
}
```

### Panic 💥
**Trigger panic**

**Config:**
- Message: `critical error occurred`
- Comment: Panic reason

**Generated Code:**
```go
// Critical configuration error, cannot continue
panic("critical error occurred")
```

### Recover 🔄
**Recover from panic**

**Config:**
- Assign To: `r`
- Comment: Recovery logic

**Generated Code:**
```go
// Recover from panic and log error
defer func() {
    if r := recover(); r != nil {
        log.Printf("Recovered from panic: %v", r)
    }
}()
```

---

## String Operations

### String Concat ➕
**Concatenate strings**

**Config:**
- Strings: `["Hello", " ", "World"]`
- Assign To: `greeting`
- Comment: Concat purpose

**Generated Code:**
```go
// Build greeting message
greeting := "Hello" + " " + "World"
```

### String Format 📝
**Format string with values**

**Config:**
- Format: `User %s has %d points`
- Args: `user.Name, user.Points`
- Assign To: `message`
- Comment: Format purpose

**Generated Code:**
```go
// Format user status message
message := fmt.Sprintf("User %s has %d points", user.Name, user.Points)
```

### String Split ✂️
**Split string**

**Config:**
- String: `email`
- Separator: `@`
- Assign To: `parts`
- Comment: Split purpose

**Generated Code:**
```go
// Extract email username and domain
parts := strings.Split(email, "@")
```

---

## JSON Operations

### JSON Marshal 📦
**Convert struct to JSON**

**Config:**
- Variable: `user`
- Assign To: `jsonData, err`
- Comment: Marshal purpose

**Generated Code:**
```go
// Convert user to JSON bytes
jsonData, err := json.Marshal(user)
if err != nil {
    return nil, err
}
```

### JSON Unmarshal 📂
**Parse JSON to struct**

**Config:**
- JSON: `jsonData`
- Target: `&user`
- Comment: Unmarshal purpose

**Generated Code:**
```go
// Parse JSON into user struct
var user User
err := json.Unmarshal(jsonData, &user)
if err != nil {
    return nil, err
}
```

---

## Database Operations

### Database Query 💾
**Execute SELECT query**

**Config:**
- Adapter: `primary`
- Query: `SELECT * FROM users WHERE id = ?`
- Args: `userID`
- Assign To: `user`
- Comment: Query purpose

**Generated Code:**
```go
// Fetch user from database by ID
db := ctx.DB("primary")
var user User
err := db.Raw("SELECT * FROM users WHERE id = ?", userID).Scan(&user).Error
if err != nil {
    return nil, err
}
```

### Database Execute ⚡
**Execute INSERT/UPDATE/DELETE**

**Config:**
- Adapter: `primary`
- Query: `INSERT INTO users (name, email) VALUES (?, ?)`
- Args: `user.Name, user.Email`
- Comment: Execute purpose

**Generated Code:**
```go
// Insert new user into database
db := ctx.DB("primary")
err := db.Exec("INSERT INTO users (name, email) VALUES (?, ?)", user.Name, user.Email).Error
if err != nil {
    return nil, err
}
```

### Database Transaction 🔄
**Start transaction**

**Config:**
- Adapter: `primary`
- Name: `tx`
- Comment: Transaction purpose

**Generated Code:**
```go
// Begin database transaction for atomic operations
tx := ctx.DB("primary").Begin()
defer func() {
    if r := recover(); r != nil {
        tx.Rollback()
    }
}()
```

---

## Logging

### Log Info ℹ️
**Info level log**

**Config:**
- Message: `User created successfully`
- Fields: `{userID: user.ID, email: user.Email}`
- Comment: Log purpose

**Generated Code:**
```go
// Log successful user creation
ctx.Logger().Info("User created successfully",
    "userID", user.ID,
    "email", user.Email,
)
```

### Log Error ❌
**Error level log**

**Config:**
- Message: `Failed to create user`
- Error: `err`
- Comment: Error log purpose

**Generated Code:**
```go
// Log user creation error
ctx.Logger().Error("Failed to create user", "error", err)
```

---

## Service Call 📞
**Call another microservice**

**Config:**
- Target Service: `user-service`
- Method: `GET`
- Endpoint: `/users/:id`
- Assign To: `userData`
- Comment: Service call purpose

**Generated Code:**
```go
// Fetch user data from user-service
client := client.NewServiceClient("http://user-service:8081")
userData, err := client.Call("GET", "/users/" + userID, nil)
if err != nil {
    return nil, fmt.Errorf("failed to fetch user: %w", err)
}
```

---

## Custom Code 💻
**Insert custom Go code**

**Config:**
- Code: Your custom Go code
- Comment: Code purpose

**Generated Code:**
```go
// Custom business logic implementation
// Your code here exactly as entered
```

---

## Response Nodes

### HTTP Response 📤
**Return HTTP response**

**Config:**
- Status Code: `200`
- Body: `user` (variable to return)
- Comment: Response description

**Generated Code:**
```go
// Return user data with 200 OK status
return user, nil
```

### Return 🔙
**Return from function**

**Config:**
- Values: `result, nil`
- Comment: Return description

**Generated Code:**
```go
// Return calculation result
return result, nil
```

---

## 💡 Comment Generation

**Setiap node akan generate comment berdasarkan:**

1. **Node Comment Field**: Custom comment yang ditulis user
2. **Auto-generated**: Jika tidak ada comment, generate dari config
3. **Code Documentation**: Following Go conventions

**Example:**
```go
// Node Comment: "Validate user age before registration"
if user.Age < 18 {
    // Auto-generated: Check minimum age requirement
    return nil, errors.New("user must be 18 or older")
}
```

---

## 🎯 Best Practices

1. **Always add comments** untuk business logic yang complex
2. **Use descriptive node names** yang explain purpose
3. **Group related nodes** dalam logical sections
4. **Handle errors properly** dengan Error Check nodes
5. **Log important operations** untuk debugging

---

Total: **150+ Node Types** covering all Golang features! 🚀
