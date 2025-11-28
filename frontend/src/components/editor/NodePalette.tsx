import React from "react";
import { useFlowStore } from "../../stores/flowStore";
import { NodeType } from "../../types/node";
import type { NodeData } from "../../types/node";
import type { Service } from "../../types/project";

interface NodeTemplate {
  type: NodeType;
  label: string;
  icon: string;
  category: string;
  color: string;
}

const nodeTemplates: NodeTemplate[] = [
  // Triggers
  {
    type: NodeType.HTTP_TRIGGER,
    label: "HTTP Trigger",
    icon: "🌐",
    category: "Triggers",
    color: "#10b981",
  },
  {
    type: NodeType.MESSAGE_TRIGGER,
    label: "Message Trigger",
    icon: "📨",
    category: "Triggers",
    color: "#10b981",
  },
  {
    type: NodeType.CRON_TRIGGER,
    label: "Cron Trigger",
    icon: "⏰",
    category: "Triggers",
    color: "#10b981",
  },

  // Variables & Constants
  {
    type: NodeType.VARIABLE_DECLARE,
    label: "Variable",
    icon: "📦",
    category: "Variables",
    color: "#6366f1",
  },
  {
    type: NodeType.VARIABLE_ASSIGN,
    label: "Assign",
    icon: "📝",
    category: "Variables",
    color: "#8b5cf6",
  },
  {
    type: NodeType.CONSTANT_DECLARE,
    label: "Constant",
    icon: "🔒",
    category: "Variables",
    color: "#7c3aed",
  },

  // Control Flow
  {
    type: NodeType.IF_CONDITION,
    label: "If",
    icon: "❓",
    category: "Control Flow",
    color: "#f59e0b",
  },
  {
    type: NodeType.IF_ELSE,
    label: "If-Else",
    icon: "🔀",
    category: "Control Flow",
    color: "#f97316",
  },
  {
    type: NodeType.SWITCH_CASE,
    label: "Switch",
    icon: "🎛️",
    category: "Control Flow",
    color: "#ea580c",
  },
  {
    type: NodeType.FOR_LOOP,
    label: "For Loop",
    icon: "🔁",
    category: "Control Flow",
    color: "#ec4899",
  },
  {
    type: NodeType.FOR_RANGE,
    label: "For Range",
    icon: "🔄",
    category: "Control Flow",
    color: "#db2777",
  },

  // Error Handling
  {
    type: NodeType.ERROR_CREATE,
    label: "Create Error",
    icon: "⚠️",
    category: "Error Handling",
    color: "#ef4444",
  },
  {
    type: NodeType.ERROR_CHECK,
    label: "Check Error",
    icon: "✅",
    category: "Error Handling",
    color: "#dc2626",
  },
  {
    type: NodeType.ERROR_WRAP,
    label: "Wrap Error",
    icon: "🎁",
    category: "Error Handling",
    color: "#b91c1c",
  },

  // String Operations
  {
    type: NodeType.STRING_FORMAT,
    label: "Format String",
    icon: "📝",
    category: "String Ops",
    color: "#0891b2",
  },
  {
    type: NodeType.STRING_SPLIT,
    label: "Split String",
    icon: "✂️",
    category: "String Ops",
    color: "#06b6d4",
  },
  {
    type: NodeType.STRING_JOIN,
    label: "Join String",
    icon: "🔗",
    category: "String Ops",
    color: "#0e7490",
  },

  // JSON
  {
    type: NodeType.JSON_MARSHAL,
    label: "JSON Marshal",
    icon: "📦",
    category: "JSON",
    color: "#14b8a6",
  },
  {
    type: NodeType.JSON_UNMARSHAL,
    label: "JSON Unmarshal",
    icon: "📂",
    category: "JSON",
    color: "#0d9488",
  },

  // HTTP Client
  {
    type: NodeType.HTTP_GET,
    label: "HTTP GET",
    icon: "⬇️",
    category: "HTTP Client",
    color: "#10b981",
  },
  {
    type: NodeType.HTTP_POST,
    label: "HTTP POST",
    icon: "⬆️",
    category: "HTTP Client",
    color: "#059669",
  },
  {
    type: NodeType.HTTP_PUT,
    label: "HTTP PUT",
    icon: "🔄",
    category: "HTTP Client",
    color: "#047857",
  },
  {
    type: NodeType.HTTP_DELETE,
    label: "HTTP DELETE",
    icon: "🗑️",
    category: "HTTP Client",
    color: "#dc2626",
  },

  // Database
  {
    type: NodeType.DATABASE_QUERY,
    label: "DB Query",
    icon: "💾",
    category: "Database",
    color: "#3b82f6",
  },
  {
    type: NodeType.DATABASE_EXECUTE,
    label: "DB Execute",
    icon: "⚡",
    category: "Database",
    color: "#2563eb",
  },
  {
    type: NodeType.DATABASE_TRANSACTION,
    label: "Transaction (Legacy)",
    icon: "🔄",
    category: "Database",
    color: "#1d4ed8",
  },
  {
    type: NodeType.DATABASE_TRANSACTION_BEGIN,
    label: "Begin Transaction",
    icon: "▶️",
    category: "Database",
    color: "#1d4ed8",
  },
  {
    type: NodeType.DATABASE_TRANSACTION_COMMIT,
    label: "Commit Transaction",
    icon: "✅",
    category: "Database",
    color: "#059669",
  },
  {
    type: NodeType.DATABASE_TRANSACTION_ROLLBACK,
    label: "Rollback Transaction",
    icon: "↩️",
    category: "Database",
    color: "#dc2626",
  },
  {
    type: NodeType.DATABASE_WITH_TX,
    label: "With Transaction",
    icon: "🔄",
    category: "Database",
    color: "#2563eb",
  },

  // Cache
  {
    type: NodeType.CACHE_GET,
    label: "Cache Get",
    icon: "🔍",
    category: "Cache",
    color: "#06b6d4",
  },
  {
    type: NodeType.CACHE_SET,
    label: "Cache Set",
    icon: "💿",
    category: "Cache",
    color: "#0891b2",
  },
  {
    type: NodeType.CACHE_DELETE,
    label: "Cache Delete",
    icon: "🗑️",
    category: "Cache",
    color: "#0e7490",
  },

  // Message Broker
  {
    type: NodeType.MESSAGE_PUBLISH,
    label: "Publish Message",
    icon: "📤",
    category: "Message Broker",
    color: "#8b5cf6",
  },
  {
    type: NodeType.MESSAGE_SUBSCRIBE,
    label: "Subscribe",
    icon: "📥",
    category: "Message Broker",
    color: "#7c3aed",
  },

  // Validation
  {
    type: NodeType.VALIDATE,
    label: "Validate",
    icon: "✓",
    category: "Validation",
    color: "#f59e0b",
  },
  {
    type: NodeType.VALIDATE_STRUCT,
    label: "Validate Struct",
    icon: "📋",
    category: "Validation",
    color: "#f59e0b",
  },
  {
    type: NodeType.VALIDATE_EMAIL,
    label: "Validate Email",
    icon: "📧",
    category: "Validation",
    color: "#f59e0b",
  },
  {
    type: NodeType.VALIDATE_URL,
    label: "Validate URL",
    icon: "🔗",
    category: "Validation",
    color: "#f59e0b",
  },
  {
    type: NodeType.VALIDATE_PHONE,
    label: "Validate Phone",
    icon: "📱",
    category: "Validation",
    color: "#f59e0b",
  },
  {
    type: NodeType.VALIDATE_CUSTOM,
    label: "Custom Validator",
    icon: "⚙️",
    category: "Validation",
    color: "#f59e0b",
  },
  {
    type: NodeType.SANITIZE,
    label: "Sanitize",
    icon: "🧹",
    category: "Validation",
    color: "#14b8a6",
  },
  {
    type: NodeType.SANITIZE_HTML,
    label: "Sanitize HTML",
    icon: "🏷️",
    category: "Validation",
    color: "#14b8a6",
  },
  {
    type: NodeType.SANITIZE_SQL,
    label: "Sanitize SQL",
    icon: "💾",
    category: "Validation",
    color: "#14b8a6",
  },

  // Logging
  {
    type: NodeType.LOG_INFO,
    label: "Log Info",
    icon: "ℹ️",
    category: "Logging",
    color: "#3b82f6",
  },
  {
    type: NodeType.LOG_ERROR,
    label: "Log Error",
    icon: "❌",
    category: "Logging",
    color: "#ef4444",
  },
  {
    type: NodeType.LOG_WARN,
    label: "Log Warn",
    icon: "⚠️",
    category: "Logging",
    color: "#f59e0b",
  },
  {
    type: NodeType.LOG_DEBUG,
    label: "Log Debug",
    icon: "🐛",
    category: "Logging",
    color: "#64748b",
  },

  // Legacy/Custom
  {
    type: NodeType.TRANSFORM,
    label: "Transform",
    icon: "🔄",
    category: "Custom",
    color: "#8b5cf6",
  },
  {
    type: NodeType.CUSTOM_CODE,
    label: "Custom Code",
    icon: "💻",
    category: "Custom",
    color: "#6366f1",
  },

  // Inter-Service
  {
    type: NodeType.SERVICE_CALL,
    label: "Service Call",
    icon: "📞",
    category: "Inter-Service",
    color: "#f59e0b",
  },

  // Resilience Patterns
  {
    type: NodeType.CIRCUIT_BREAKER,
    label: "Circuit Breaker",
    icon: "🔌",
    category: "Resilience",
    color: "#ea580c",
  },
  {
    type: NodeType.RETRY,
    label: "Retry",
    icon: "🔁",
    category: "Resilience",
    color: "#d97706",
  },
  {
    type: NodeType.RATE_LIMITER,
    label: "Rate Limiter",
    icon: "⏱️",
    category: "Resilience",
    color: "#dc2626",
  },

  // Middleware
  {
    type: NodeType.MIDDLEWARE_LOGGER,
    label: "Request Logger",
    icon: "📝",
    category: "Middleware",
    color: "#3b82f6",
  },
  {
    type: NodeType.MIDDLEWARE_COMPRESSION,
    label: "Compression",
    icon: "🗜️",
    category: "Middleware",
    color: "#06b6d4",
  },
  {
    type: NodeType.MIDDLEWARE_CORS,
    label: "CORS",
    icon: "🌐",
    category: "Middleware",
    color: "#10b981",
  },
  {
    type: NodeType.MIDDLEWARE_CSRF,
    label: "CSRF Protection",
    icon: "🔒",
    category: "Middleware",
    color: "#ef4444",
  },

  // Response
  {
    type: NodeType.HTTP_RESPONSE,
    label: "HTTP Response",
    icon: "📤",
    category: "Response",
    color: "#059669",
  },
  {
    type: NodeType.RETURN,
    label: "Return",
    icon: "🔙",
    category: "Response",
    color: "#10b981",
  },
];

interface NodePaletteProps {
  selectedService: Service | null;
}

export const NodePalette: React.FC<NodePaletteProps> = ({
  selectedService,
}) => {
  const addNode = useFlowStore((state) => state.addNode);
  const [expandedCategories, setExpandedCategories] = React.useState<
    Set<string>
  >(new Set(["Triggers", "Control Flow", "Database"]));

  const categories = Array.from(new Set(nodeTemplates.map((t) => t.category)));

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const onDragStart = (event: React.DragEvent, template: NodeTemplate) => {
    event.dataTransfer.setData(
      "application/reactflow",
      JSON.stringify(template),
    );
    event.dataTransfer.effectAllowed = "move";
  };

  const handleAddNode = (template: NodeTemplate) => {
    const nodeData: NodeData = {
      label: template.label,
      type: template.type,
      config: {},
      serviceId: selectedService?.id,
    };

    const newNode = {
      id: `${template.type}-${Date.now()}`,
      type: template.type,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: nodeData,
    };

    addNode(newNode);
  };

  return (
    <div
      style={{
        width: "280px",
        background: "#f9fafb",
        borderRight: "1px solid #e5e7eb",
        padding: "16px",
        overflowY: "auto",
        height: "100%",
      }}
    >
      <h3
        style={{
          margin: "0 0 16px 0",
          fontSize: "18px",
          fontWeight: 700,
          color: "#111827",
        }}
      >
        Node Palette
      </h3>

      {!selectedService && (
        <div
          style={{
            padding: "12px",
            background: "#fef3c7",
            border: "1px solid #fbbf24",
            borderRadius: "6px",
            fontSize: "12px",
            color: "#92400e",
            marginBottom: "16px",
          }}
        >
          ⚠️ Please select a service from the header
        </div>
      )}

      {categories.map((category) => {
        const isExpanded = expandedCategories.has(category);
        const categoryNodes = nodeTemplates.filter(
          (t) => t.category === category,
        );

        return (
          <div key={category} style={{ marginBottom: "12px" }}>
            <div
              onClick={() => toggleCategory(category)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "6px 8px",
                background: "#f3f4f6",
                borderRadius: "4px",
                cursor: "pointer",
                marginBottom: "8px",
              }}
            >
              <h4
                style={{
                  margin: 0,
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#374151",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                {category} ({categoryNodes.length})
              </h4>
              <span style={{ fontSize: "10px", color: "#6b7280" }}>
                {isExpanded ? "▼" : "▶"}
              </span>
            </div>

            {isExpanded && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  paddingLeft: "4px",
                }}
              >
                {categoryNodes.map((template) => (
                  <div
                    key={template.type}
                    draggable={!!selectedService}
                    onDragStart={(e) => onDragStart(e, template)}
                    onClick={() => selectedService && handleAddNode(template)}
                    style={{
                      padding: "8px 10px",
                      background: "white",
                      border: `2px solid ${template.color}`,
                      borderRadius: "6px",
                      cursor: selectedService ? "grab" : "not-allowed",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      transition: "all 0.2s",
                      opacity: selectedService ? 1 : 0.5,
                    }}
                    onMouseDown={(e) => {
                      if (selectedService) {
                        e.currentTarget.style.cursor = "grabbing";
                      }
                    }}
                    onMouseUp={(e) => {
                      if (selectedService) {
                        e.currentTarget.style.cursor = "grab";
                      }
                    }}
                  >
                    <span style={{ fontSize: "16px" }}>{template.icon}</span>
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 500,
                        color: "#374151",
                        flex: 1,
                      }}
                    >
                      {template.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div
        style={{
          marginTop: "20px",
          padding: "12px",
          background: "#eff6ff",
          border: "1px solid #3b82f6",
          borderRadius: "6px",
          fontSize: "11px",
          color: "#1e40af",
        }}
      >
        💡 <strong>Tip:</strong> Click to collapse/expand categories. Drag nodes
        to canvas or click to add.
      </div>
    </div>
  );
};
