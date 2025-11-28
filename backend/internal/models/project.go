package models

import "time"

type Project struct {
	ID          string             `json:"id" bson:"_id"`
	UserID      string             `json:"userId" bson:"user_id"`
	Name        string             `json:"name" bson:"name"`
	Description string             `json:"description" bson:"description"`
	ModuleName  string             `json:"moduleName" bson:"module_name"`
	CreatedAt   time.Time          `json:"createdAt" bson:"created_at"`
	UpdatedAt   time.Time          `json:"updatedAt" bson:"updated_at"`
	Settings    ProjectSettings    `json:"settings" bson:"settings"`
	Services    []Service          `json:"services" bson:"services"`
	Structs     []StructDefinition `json:"structs" bson:"structs"`
}

type Service struct {
	ID          string `json:"id" bson:"id"`
	Name        string `json:"name" bson:"name"`
	Description string `json:"description" bson:"description"`
	Port        int    `json:"port" bson:"port"`
	Color       string `json:"color" bson:"color"`
}

type ProjectSettings struct {
	Adapters     []AdapterConfig   `json:"adapters" bson:"adapters"`
	Environment  map[string]string `json:"environment" bson:"environment"`
	Dependencies []string          `json:"dependencies" bson:"dependencies"`
}

type AdapterConfig struct {
	Name   string                 `json:"name" bson:"name"`
	Type   AdapterType            `json:"type" bson:"type"`
	Config map[string]interface{} `json:"config" bson:"config"`
}

type AdapterType string

const (
	AdapterTypeDatabase      AdapterType = "database"
	AdapterTypeCache         AdapterType = "cache"
	AdapterTypeMessageBroker AdapterType = "message_broker"
	AdapterTypeLogger        AdapterType = "logger"
	AdapterTypeValidator     AdapterType = "validator"
)

type StructDefinition struct {
	ID          string        `json:"id" bson:"id"`
	Name        string        `json:"name" bson:"name"`
	Description string        `json:"description" bson:"description"`
	Fields      []StructField `json:"fields" bson:"fields"`
	CreatedAt   string        `json:"createdAt" bson:"created_at"`
	UpdatedAt   string        `json:"updatedAt" bson:"updated_at"`
}

type StructField struct {
	Name          string `json:"name" bson:"name"`
	Type          string `json:"type" bson:"type"`
	JSONTag       string `json:"jsonTag,omitempty" bson:"json_tag,omitempty"`
	ValidationTag string `json:"validationTag,omitempty" bson:"validation_tag,omitempty"`
	Description   string `json:"description,omitempty" bson:"description,omitempty"`
	Required      bool   `json:"required,omitempty" bson:"required,omitempty"`
}

type CreateProjectRequest struct {
	Name        string             `json:"name" binding:"required" validate:"required,min=3,max=100,project_name"`
	Description string             `json:"description" validate:"max=500"`
	ModuleName  string             `json:"moduleName" binding:"required" validate:"required,module_name"`
	Settings    ProjectSettings    `json:"settings"`
	Services    []Service          `json:"services" validate:"required,min=1,max=10,dive"`
	Structs     []StructDefinition `json:"structs" validate:"max=50,dive"`
}

type UpdateProjectRequest struct {
	Name        *string             `json:"name"`
	Description *string             `json:"description"`
	Settings    *ProjectSettings    `json:"settings"`
	Structs     *[]StructDefinition `json:"structs"`
}
