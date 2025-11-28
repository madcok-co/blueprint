import { useState } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ProjectList } from "./components/project/ProjectList";
import { CreateProjectModal } from "./components/project/CreateProjectModal";
import { FlowEditor } from "./components/editor/FlowEditor";
import { StructManager } from "./components/project/StructManager";
import { Login } from "./components/auth/Login";
import { Register } from "./components/auth/Register";
import { useProjectStore } from "./stores/projectStore";
import { useFlowStore } from "./stores/flowStore";
import { useAuthStore } from "./stores/authStore";
import type { Project, Service } from "./types/project";

type ViewMode = "projects" | "editor";
type EditorTab = "flows" | "structs";
type AuthView = "login" | "register";

function App() {
  const [authView, setAuthView] = useState<AuthView>("login");
  const { isAuthenticated, user, logout } = useAuthStore();
  const [viewMode, setViewMode] = useState<ViewMode>("projects");
  const [editorTab, setEditorTab] = useState<EditorTab>("flows");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const { currentProject, setCurrentProject, updateProject } =
    useProjectStore();
  const { handlers } = useFlowStore();

  const handleSelectProject = (project: Project) => {
    setCurrentProject(project);
    if (project.services.length > 0) {
      setSelectedService(project.services[0]);
    }
    setViewMode("editor");
  };

  const handleBackToProjects = () => {
    setCurrentProject(null);
    setSelectedService(null);
    setViewMode("projects");
  };

  const getHandlerCountByService = (serviceId: string) => {
    return handlers.filter((h) => h.serviceId === serviceId).length;
  };

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  // Show login/register if not authenticated
  if (!isAuthenticated) {
    if (authView === "login") {
      return <Login onSwitchToRegister={() => setAuthView("register")} />;
    }
    return <Register onSwitchToLogin={() => setAuthView("login")} />;
  }

  return (
    <ErrorBoundary>
      <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
        {viewMode === "projects" ? (
          <ProjectList
            onSelectProject={handleSelectProject}
            onCreateProject={() => setShowCreateModal(true)}
          />
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", height: "100%" }}
          >
            <div
              style={{
                padding: "12px 24px",
                background: "#f9fafb",
                borderBottom: "1px solid #e5e7eb",
                display: "flex",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <button
                onClick={handleBackToProjects}
                style={{
                  padding: "8px 16px",
                  background: "white",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: 500,
                }}
              >
                ← Back to Projects
              </button>

              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "16px" }}>
                  {currentProject?.name}
                </div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>
                  {currentProject?.moduleName}
                </div>
              </div>

              {/* User info and logout */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginRight: "12px",
                }}
              >
                <div style={{ fontSize: "14px", color: "#6b7280" }}>
                  {user?.name}
                </div>
                <button
                  onClick={handleLogout}
                  style={{
                    padding: "6px 12px",
                    background: "#ef4444",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 500,
                  }}
                >
                  Logout
                </button>
              </div>

              {/* Service Selector */}
              {currentProject && currentProject.services.length > 0 && (
                <div
                  style={{ display: "flex", gap: "8px", alignItems: "center" }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: 500,
                      color: "#6b7280",
                    }}
                  >
                    Service:
                  </span>
                  <select
                    value={selectedService?.id || ""}
                    onChange={(e) => {
                      const service = currentProject.services.find(
                        (s) => s.id === e.target.value,
                      );
                      setSelectedService(service || null);
                    }}
                    style={{
                      padding: "6px 12px",
                      border: `2px solid ${selectedService?.color || "#d1d5db"}`,
                      borderRadius: "6px",
                      fontSize: "13px",
                      fontWeight: 600,
                      background: "white",
                      cursor: "pointer",
                      outline: "none",
                    }}
                  >
                    {currentProject.services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} ({getHandlerCountByService(service.id)}{" "}
                        handlers)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Tab Navigation */}
              <div
                style={{
                  display: "flex",
                  gap: "4px",
                  background: "white",
                  padding: "4px",
                  borderRadius: "6px",
                  border: "1px solid #e5e7eb",
                }}
              >
                <button
                  onClick={() => setEditorTab("flows")}
                  style={{
                    padding: "6px 16px",
                    background:
                      editorTab === "flows" ? "#6366f1" : "transparent",
                    color: editorTab === "flows" ? "white" : "#6b7280",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 600,
                    transition: "all 0.2s",
                  }}
                >
                  Flows
                </button>
                <button
                  onClick={() => setEditorTab("structs")}
                  style={{
                    padding: "6px 16px",
                    background:
                      editorTab === "structs" ? "#6366f1" : "transparent",
                    color: editorTab === "structs" ? "white" : "#6b7280",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 600,
                    transition: "all 0.2s",
                  }}
                >
                  Structs
                </button>
              </div>

              <button
                style={{
                  padding: "8px 16px",
                  background: "#10b981",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: 600,
                }}
              >
                Generate Code
              </button>
            </div>

            <div style={{ flex: 1, overflow: "hidden" }}>
              {editorTab === "flows" ? (
                <FlowEditor selectedService={selectedService} />
              ) : (
                <StructManager
                  structs={currentProject?.structs || []}
                  onUpdate={(structs) => {
                    if (currentProject) {
                      updateProject(currentProject.id, {
                        ...currentProject,
                        structs,
                      });
                    }
                  }}
                />
              )}
            </div>
          </div>
        )}

        {showCreateModal && (
          <CreateProjectModal
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              setShowCreateModal(false);
            }}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}

export default App;
