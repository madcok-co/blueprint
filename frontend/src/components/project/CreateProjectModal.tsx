import React, { useState } from "react";
import { projectApi } from "../../services/api";
import { useProjectStore } from "../../stores/projectStore";
import { ServiceManager } from "./ServiceManager";
import type { CreateProjectRequest } from "../../types/project";

interface CreateProjectModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  onClose,
  onSuccess,
}) => {
  const addProject = useProjectStore((state) => state.addProject);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<CreateProjectRequest>({
    name: "",
    description: "",
    moduleName: "",
    settings: {
      adapters: [],
      environment: {},
      dependencies: [],
    },
    services: [],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.services.length === 0) {
      setError("Please add at least one microservice");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const project = await projectApi.create(formData);
      addProject(project);
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "24px",
          width: "90%",
          maxWidth: "600px",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <h2 style={{ margin: "0 0 20px 0", fontSize: "24px", fontWeight: 700 }}>
          Create New Project
        </h2>

        {error && (
          <div
            style={{
              padding: "12px",
              background: "#fee2e2",
              color: "#991b1b",
              borderRadius: "6px",
              marginBottom: "16px",
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Project Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="E-Commerce Backend"
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Complete backend system with multiple microservices"
              rows={3}
            />
          </div>

          <div className="field">
            <label>Go Module Name *</label>
            <input
              type="text"
              required
              value={formData.moduleName}
              onChange={(e) =>
                setFormData({ ...formData, moduleName: e.target.value })
              }
              placeholder="github.com/username/ecommerce-backend"
            />
            <small style={{ fontSize: "12px", color: "#6b7280" }}>
              This will be used as the Go module name in go.mod
            </small>
          </div>

          <ServiceManager
            services={formData.services}
            onServicesChange={(services) =>
              setFormData({ ...formData, services })
            }
          />

          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: "24px",
            }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              style={{
                flex: 1,
                padding: "12px",
                background: "#f3f4f6",
                color: "#374151",
                border: "none",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                flex: 1,
                padding: "12px",
                background: loading ? "#9ca3af" : "#6366f1",
                color: "white",
                border: "none",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>

        <style>{`
          .field {
            margin-bottom: 16px;
          }
          .field label {
            display: block;
            margin-bottom: 6px;
            font-size: 13px;
            font-weight: 600;
            color: #374151;
          }
          .field input,
          .field textarea {
            width: 100%;
            padding: 10px 12px;
            border: 1px solid #d1d5db;
            borderRadius: 6px;
            font-size: 14px;
            font-family: inherit;
            box-sizing: border-box;
          }
          .field input:focus,
          .field textarea:focus {
            outline: none;
            border-color: #6366f1;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
          }
        `}</style>
      </div>
    </div>
  );
};
