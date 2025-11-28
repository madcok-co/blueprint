package services

import (
	"context"
	"time"

	"github.com/blueprint/backend/internal/models"
	"github.com/blueprint/backend/pkg/database"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
)

type HandlerFlowService struct {
	db         *database.MongoDB
	collection *mongo.Collection
}

func NewHandlerFlowService(db *database.MongoDB) *HandlerFlowService {
	return &HandlerFlowService{
		db:         db,
		collection: db.Collection("handler_flows"),
	}
}

func (s *HandlerFlowService) ListByProject(ctx context.Context, projectID string) ([]*models.HandlerFlow, error) {
	cursor, err := s.collection.Find(ctx, bson.M{"project_id": projectID})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var handlers []*models.HandlerFlow
	if err := cursor.All(ctx, &handlers); err != nil {
		return nil, err
	}

	return handlers, nil
}

func (s *HandlerFlowService) Get(ctx context.Context, id string) (*models.HandlerFlow, error) {
	var handler models.HandlerFlow
	err := s.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&handler)
	if err != nil {
		return nil, err
	}
	return &handler, nil
}

func (s *HandlerFlowService) Create(ctx context.Context, handler *models.HandlerFlow) error {
	_, err := s.collection.InsertOne(ctx, handler)
	return err
}

func (s *HandlerFlowService) Update(ctx context.Context, id string, req *models.UpdateHandlerFlowRequest) (*models.HandlerFlow, error) {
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
	if req.Nodes != nil {
		update["$set"].(bson.M)["nodes"] = *req.Nodes
	}
	if req.Edges != nil {
		update["$set"].(bson.M)["edges"] = *req.Edges
	}

	_, err := s.collection.UpdateOne(ctx, bson.M{"_id": id}, update)
	if err != nil {
		return nil, err
	}

	return s.Get(ctx, id)
}

func (s *HandlerFlowService) Delete(ctx context.Context, id string) error {
	_, err := s.collection.DeleteOne(ctx, bson.M{"_id": id})
	return err
}
