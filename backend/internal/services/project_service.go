package services

import (
	"context"
	"time"

	"github.com/blueprint/backend/internal/models"
	"github.com/blueprint/backend/pkg/database"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
)

type ProjectService struct {
	db         *database.MongoDB
	collection *mongo.Collection
	generator  *GeneratorService
}

func NewProjectService(db *database.MongoDB, generator *GeneratorService) *ProjectService {
	return &ProjectService{
		db:         db,
		collection: db.Collection("projects"),
		generator:  generator,
	}
}

func (s *ProjectService) List(ctx context.Context) ([]*models.Project, error) {
	cursor, err := s.collection.Find(ctx, bson.M{})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var projects []*models.Project
	if err := cursor.All(ctx, &projects); err != nil {
		return nil, err
	}

	return projects, nil
}

func (s *ProjectService) ListByUser(ctx context.Context, userID string) ([]*models.Project, error) {
	cursor, err := s.collection.Find(ctx, bson.M{"user_id": userID})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var projects []*models.Project
	if err := cursor.All(ctx, &projects); err != nil {
		return nil, err
	}

	return projects, nil
}

func (s *ProjectService) Get(ctx context.Context, id string) (*models.Project, error) {
	var project models.Project
	err := s.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&project)
	if err != nil {
		return nil, err
	}
	return &project, nil
}

func (s *ProjectService) GetByUser(ctx context.Context, id, userID string) (*models.Project, error) {
	var project models.Project
	err := s.collection.FindOne(ctx, bson.M{"_id": id, "user_id": userID}).Decode(&project)
	if err != nil {
		return nil, err
	}
	return &project, nil
}

func (s *ProjectService) Create(ctx context.Context, project *models.Project) error {
	_, err := s.collection.InsertOne(ctx, project)
	return err
}

func (s *ProjectService) Update(ctx context.Context, id string, req *models.UpdateProjectRequest) (*models.Project, error) {
	update := bson.M{
		"$set": bson.M{
			"updated_at": time.Now(),
		},
	}

	if req.Name != nil {
		update["$set"].(bson.M)["name"] = *req.Name
	}
	if req.Description != nil {
		update["$set"].(bson.M)["description"] = *req.Description
	}
	if req.Settings != nil {
		update["$set"].(bson.M)["settings"] = *req.Settings
	}

	_, err := s.collection.UpdateOne(ctx, bson.M{"_id": id}, update)
	if err != nil {
		return nil, err
	}

	return s.Get(ctx, id)
}

func (s *ProjectService) Delete(ctx context.Context, id string) error {
	_, err := s.collection.DeleteOne(ctx, bson.M{"_id": id})
	return err
}

func (s *ProjectService) GenerateProject(ctx context.Context, projectID string) (string, error) {
	project, err := s.Get(ctx, projectID)
	if err != nil {
		return "", err
	}

	// Get all handlers for this project
	handlerService := NewHandlerFlowService(s.db)
	handlers, err := handlerService.ListByProject(ctx, projectID)
	if err != nil {
		return "", err
	}

	// Generate the project
	downloadURL, err := s.generator.GenerateProject(project, handlers)
	if err != nil {
		return "", err
	}

	return downloadURL, nil
}
