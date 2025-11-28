package database

import (
	"context"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// CreateIndexes creates all necessary database indexes
func (db *MongoDB) CreateIndexes(ctx context.Context) error {
	// Users collection indexes
	usersCollection := db.Collection("users")

	userIndexes := []mongo.IndexModel{
		{
			Keys: bson.D{
				{Key: "email", Value: 1},
			},
			Options: options.Index().SetUnique(true).SetName("email_unique"),
		},
		{
			Keys: bson.D{
				{Key: "created_at", Value: -1},
			},
			Options: options.Index().SetName("created_at_-1"),
		},
	}

	_, err := usersCollection.Indexes().CreateMany(ctx, userIndexes)
	if err != nil {
		return err
	}

	// Projects collection indexes
	projectsCollection := db.Collection("projects")

	projectIndexes := []mongo.IndexModel{
		{
			Keys: bson.D{
				{Key: "name", Value: 1},
			},
			Options: options.Index().SetName("name_1"),
		},
		{
			Keys: bson.D{
				{Key: "module_name", Value: 1},
			},
			Options: options.Index().SetUnique(true).SetName("module_name_unique"),
		},
		{
			Keys: bson.D{
				{Key: "created_at", Value: -1},
			},
			Options: options.Index().SetName("created_at_-1"),
		},
		{
			Keys: bson.D{
				{Key: "updated_at", Value: -1},
			},
			Options: options.Index().SetName("updated_at_-1"),
		},
		// Index for user_id to optimize ownership queries
		{
			Keys: bson.D{
				{Key: "user_id", Value: 1},
			},
			Options: options.Index().SetName("user_id_1"),
		},
		// Compound index for user queries sorted by date
		{
			Keys: bson.D{
				{Key: "user_id", Value: 1},
				{Key: "created_at", Value: -1},
			},
			Options: options.Index().SetName("user_created_compound"),
		},
	}

	if _, err = projectsCollection.Indexes().CreateMany(ctx, projectIndexes); err != nil {
		return err
	}

	// Handler flows collection indexes
	handlersCollection := db.Collection("handler_flows")

	handlerIndexes := []mongo.IndexModel{
		{
			Keys: bson.D{
				{Key: "project_id", Value: 1},
			},
			Options: options.Index().SetName("project_id_1"),
		},
		{
			Keys: bson.D{
				{Key: "service_id", Value: 1},
			},
			Options: options.Index().SetName("service_id_1"),
		},
		{
			Keys: bson.D{
				{Key: "project_id", Value: 1},
				{Key: "service_id", Value: 1},
			},
			Options: options.Index().SetName("project_service_compound"),
		},
		{
			Keys: bson.D{
				{Key: "name", Value: 1},
				{Key: "project_id", Value: 1},
			},
			Options: options.Index().SetName("name_project_compound"),
		},
		{
			Keys: bson.D{
				{Key: "created_at", Value: -1},
			},
			Options: options.Index().SetName("created_at_-1"),
		},
	}

	_, err = handlersCollection.Indexes().CreateMany(ctx, handlerIndexes)
	if err != nil {
		return err
	}

	return nil
}

// EnsureIndexes ensures indexes exist with a timeout
func (db *MongoDB) EnsureIndexes() error {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	return db.CreateIndexes(ctx)
}
