import React, { useState, useEffect } from "react";
import { useFlowStore } from "../../stores/flowStore";
import { useProjectStore } from "../../stores/projectStore";
import { NodeType } from "../../types/node";
import type { NodeConfig } from "../../types/node";
import type { Service } from "../../types/project";

interface NodeEditorProps {
  nodeId: string;
  selectedService: Service | null;
}

export const NodeEditor: React.FC<NodeEditorProps> = ({
  nodeId,
  selectedService,
}) => {
  const { nodes, updateNode } = useFlowStore();
  const { currentProject } = useProjectStore();
  const node = nodes.find((n) => n.id === nodeId);

  const [config, setConfig] = useState<NodeConfig>(node?.data.config || {});

  useEffect(() => {
    if (node) {
      setConfig(node.data.config);
    }
  }, [node]);

  if (!node) return null;

  const handleConfigChange = (key: string, value: any) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    updateNode(nodeId, { config: newConfig });
  };

  const renderConfigFields = () => {
    const nodeType = node.data.type;

    switch (nodeType) {
      case NodeType.HTTP_TRIGGER:
        return (
          <>
            <div className="field">
              <label>Handler Name</label>
              <input
                type="text"
                value={config.name || ""}
                onChange={(e) => handleConfigChange("name", e.target.value)}
                placeholder="e.g., create-user"
              />
            </div>
            <div className="field">
              <label>HTTP Method</label>
              <select
                value={config.method || "GET"}
                onChange={(e) => handleConfigChange("method", e.target.value)}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
            <div className="field">
              <label>Path</label>
              <input
                type="text"
                value={config.path || ""}
                onChange={(e) => handleConfigChange("path", e.target.value)}
                placeholder="/users"
              />
            </div>
            <div className="field">
              <label>Request Type (Go struct)</label>
              <input
                type="text"
                value={config.requestType || ""}
                onChange={(e) =>
                  handleConfigChange("requestType", e.target.value)
                }
                placeholder="CreateUserRequest"
              />
            </div>
            <div className="field">
              <label>Response Type (Go struct)</label>
              <input
                type="text"
                value={config.responseType || ""}
                onChange={(e) =>
                  handleConfigChange("responseType", e.target.value)
                }
                placeholder="User"
              />
            </div>
          </>
        );

      case NodeType.MESSAGE_TRIGGER:
        return (
          <>
            <div className="field">
              <label>Handler Name</label>
              <input
                type="text"
                value={config.name || ""}
                onChange={(e) => handleConfigChange("name", e.target.value)}
                placeholder="e.g., process-order"
              />
            </div>
            <div className="field">
              <label>Topic Name</label>
              <input
                type="text"
                value={config.topic || ""}
                onChange={(e) => handleConfigChange("topic", e.target.value)}
                placeholder="orders.created"
              />
            </div>
            <div className="field">
              <label>Broker Adapter Name</label>
              <input
                type="text"
                value={config.adapterName || "primary"}
                onChange={(e) =>
                  handleConfigChange("adapterName", e.target.value)
                }
                placeholder="primary"
              />
            </div>
            <div className="field">
              <label>Request Type (Go struct)</label>
              <input
                type="text"
                value={config.requestType || ""}
                onChange={(e) =>
                  handleConfigChange("requestType", e.target.value)
                }
                placeholder="OrderCreatedEvent"
              />
            </div>
          </>
        );

      case NodeType.CRON_TRIGGER:
        return (
          <>
            <div className="field">
              <label>Handler Name</label>
              <input
                type="text"
                value={config.name || ""}
                onChange={(e) => handleConfigChange("name", e.target.value)}
                placeholder="e.g., daily-cleanup"
              />
            </div>
            <div className="field">
              <label>Cron Schedule</label>
              <input
                type="text"
                value={config.schedule || ""}
                onChange={(e) => handleConfigChange("schedule", e.target.value)}
                placeholder="0 0 * * *"
              />
              <small
                style={{ fontSize: "11px", color: "#6b7280", marginTop: "4px" }}
              >
                Format: minute hour day month weekday (e.g., "0 0 * * *" = daily
                at midnight)
              </small>
            </div>
          </>
        );

      case NodeType.GRPC_TRIGGER:
        return (
          <>
            <div className="field">
              <label>Handler Name</label>
              <input
                type="text"
                value={config.name || ""}
                onChange={(e) => handleConfigChange("name", e.target.value)}
                placeholder="e.g., get-user"
              />
            </div>
            <div className="field">
              <label>gRPC Service Name</label>
              <input
                type="text"
                value={config.serviceName || ""}
                onChange={(e) =>
                  handleConfigChange("serviceName", e.target.value)
                }
                placeholder="UserService"
              />
            </div>
            <div className="field">
              <label>gRPC Method Name</label>
              <input
                type="text"
                value={config.methodName || ""}
                onChange={(e) =>
                  handleConfigChange("methodName", e.target.value)
                }
                placeholder="GetUser"
              />
            </div>
            <div className="field">
              <label>Request Type (Go struct)</label>
              <input
                type="text"
                value={config.requestType || ""}
                onChange={(e) =>
                  handleConfigChange("requestType", e.target.value)
                }
                placeholder="GetUserRequest"
              />
            </div>
            <div className="field">
              <label>Response Type (Go struct)</label>
              <input
                type="text"
                value={config.responseType || ""}
                onChange={(e) =>
                  handleConfigChange("responseType", e.target.value)
                }
                placeholder="GetUserResponse"
              />
            </div>
          </>
        );

      case NodeType.MESSAGE_PUBLISH:
        return (
          <>
            <div className="field">
              <label>Broker Adapter Name</label>
              <input
                type="text"
                value={config.adapterName || "primary"}
                onChange={(e) =>
                  handleConfigChange("adapterName", e.target.value)
                }
                placeholder="primary"
              />
            </div>
            <div className="field">
              <label>Topic Name</label>
              <input
                type="text"
                value={config.topic || ""}
                onChange={(e) => handleConfigChange("topic", e.target.value)}
                placeholder="orders.created"
              />
            </div>
            <div className="field">
              <label>Message Variable</label>
              <input
                type="text"
                value={config.variable || ""}
                onChange={(e) => handleConfigChange("variable", e.target.value)}
                placeholder="message"
              />
            </div>
          </>
        );

      case NodeType.MESSAGE_SUBSCRIBE:
        return (
          <>
            <div className="field">
              <label>Broker Adapter Name</label>
              <input
                type="text"
                value={config.adapterName || "primary"}
                onChange={(e) =>
                  handleConfigChange("adapterName", e.target.value)
                }
                placeholder="primary"
              />
            </div>
            <div className="field">
              <label>Topic Name</label>
              <input
                type="text"
                value={config.topic || ""}
                onChange={(e) => handleConfigChange("topic", e.target.value)}
                placeholder="orders.*"
              />
            </div>
            <div className="field">
              <label>Consumer Group</label>
              <input
                type="text"
                value={config.variable || ""}
                onChange={(e) => handleConfigChange("variable", e.target.value)}
                placeholder="order-processor"
              />
            </div>
          </>
        );

      case NodeType.DATABASE_QUERY:
      case NodeType.DATABASE_EXECUTE:
        return (
          <>
            <div className="field">
              <label>Adapter Name</label>
              <input
                type="text"
                value={config.adapterName || "primary"}
                onChange={(e) =>
                  handleConfigChange("adapterName", e.target.value)
                }
                placeholder="primary"
              />
            </div>
            <div className="field">
              <label>Query/Operation</label>
              <textarea
                value={config.query || ""}
                onChange={(e) => handleConfigChange("query", e.target.value)}
                placeholder="SELECT * FROM users WHERE id = ?"
                rows={4}
              />
            </div>
          </>
        );

      case NodeType.TRANSFORM:
        return (
          <>
            <div className="field">
              <label>Go Code</label>
              <textarea
                value={config.code || ""}
                onChange={(e) => handleConfigChange("code", e.target.value)}
                placeholder="// Transform logic here"
                rows={8}
                style={{ fontFamily: "monospace", fontSize: "12px" }}
              />
            </div>
          </>
        );

      case NodeType.CONDITION:
        return (
          <>
            <div className="field">
              <label>Condition (Go expression)</label>
              <textarea
                value={config.code || ""}
                onChange={(e) => handleConfigChange("code", e.target.value)}
                placeholder="user.Age >= 18"
                rows={3}
              />
            </div>
          </>
        );

      case NodeType.HTTP_RESPONSE:
        return (
          <>
            <div className="field">
              <label>Status Code</label>
              <input
                type="number"
                value={config.statusCode || 200}
                onChange={(e) =>
                  handleConfigChange("statusCode", parseInt(e.target.value))
                }
              />
            </div>
          </>
        );

      case NodeType.SERVICE_CALL:
        const availableServices =
          currentProject?.services.filter(
            (s) => s.id !== selectedService?.id,
          ) || [];
        return (
          <>
            <div className="field">
              <label>Target Service</label>
              <select
                value={config.targetServiceId || ""}
                onChange={(e) =>
                  handleConfigChange("targetServiceId", e.target.value)
                }
              >
                <option value="">Select service...</option>
                {availableServices.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>HTTP Method</label>
              <select
                value={config.callMethod || "GET"}
                onChange={(e) =>
                  handleConfigChange("callMethod", e.target.value)
                }
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
            <div className="field">
              <label>Target Endpoint</label>
              <input
                type="text"
                value={config.targetEndpoint || ""}
                onChange={(e) =>
                  handleConfigChange("targetEndpoint", e.target.value)
                }
                placeholder="/users/:id"
              />
            </div>
          </>
        );

      // Transaction Management
      case NodeType.DATABASE_TRANSACTION_BEGIN:
        return (
          <>
            <div className="field">
              <label>Adapter Name</label>
              <input
                type="text"
                value={config.adapterName || "primary"}
                onChange={(e) =>
                  handleConfigChange("adapterName", e.target.value)
                }
                placeholder="primary"
              />
            </div>
            <div className="field">
              <label>Transaction Variable Name</label>
              <input
                type="text"
                value={config.transactionName || "tx"}
                onChange={(e) =>
                  handleConfigChange("transactionName", e.target.value)
                }
                placeholder="tx"
              />
            </div>
            <div className="field">
              <label>Isolation Level (optional)</label>
              <select
                value={config.isolationLevel || ""}
                onChange={(e) =>
                  handleConfigChange("isolationLevel", e.target.value)
                }
              >
                <option value="">Default</option>
                <option value="sql.LevelReadUncommitted">
                  Read Uncommitted
                </option>
                <option value="sql.LevelReadCommitted">Read Committed</option>
                <option value="sql.LevelRepeatableRead">Repeatable Read</option>
                <option value="sql.LevelSerializable">Serializable</option>
              </select>
            </div>
          </>
        );

      case NodeType.DATABASE_TRANSACTION_COMMIT:
      case NodeType.DATABASE_TRANSACTION_ROLLBACK:
        return (
          <>
            <div className="field">
              <label>Transaction Variable Name</label>
              <input
                type="text"
                value={config.transactionName || "tx"}
                onChange={(e) =>
                  handleConfigChange("transactionName", e.target.value)
                }
                placeholder="tx"
              />
            </div>
          </>
        );

      case NodeType.DATABASE_WITH_TX:
        return (
          <>
            <div className="field">
              <label>Adapter Name</label>
              <input
                type="text"
                value={config.adapterName || "primary"}
                onChange={(e) =>
                  handleConfigChange("adapterName", e.target.value)
                }
                placeholder="primary"
              />
            </div>
            <div className="field">
              <label>Transaction Callback Code</label>
              <textarea
                value={config.txCallback || ""}
                onChange={(e) =>
                  handleConfigChange("txCallback", e.target.value)
                }
                placeholder="// Add your transaction operations here"
                rows={8}
                style={{ fontFamily: "monospace", fontSize: "12px" }}
              />
            </div>
          </>
        );

      // Resilience Patterns
      case NodeType.CIRCUIT_BREAKER:
        return (
          <>
            <div className="field">
              <label>Failure Threshold</label>
              <input
                type="number"
                value={config.circuitBreakerThreshold || 5}
                onChange={(e) =>
                  handleConfigChange(
                    "circuitBreakerThreshold",
                    parseInt(e.target.value),
                  )
                }
                min="1"
              />
            </div>
            <div className="field">
              <label>Timeout Duration</label>
              <input
                type="text"
                value={config.circuitBreakerTimeout || "30s"}
                onChange={(e) =>
                  handleConfigChange("circuitBreakerTimeout", e.target.value)
                }
                placeholder="30s"
              />
            </div>
          </>
        );

      case NodeType.RETRY:
        return (
          <>
            <div className="field">
              <label>Max Retries</label>
              <input
                type="number"
                value={config.maxRetries || 3}
                onChange={(e) =>
                  handleConfigChange("maxRetries", parseInt(e.target.value))
                }
                min="1"
              />
            </div>
            <div className="field">
              <label>Initial Delay</label>
              <input
                type="text"
                value={config.retryDelay || "1s"}
                onChange={(e) =>
                  handleConfigChange("retryDelay", e.target.value)
                }
                placeholder="1s"
              />
            </div>
            <div className="field">
              <label>Backoff Multiplier</label>
              <input
                type="number"
                value={config.backoffMultiplier || 2.0}
                onChange={(e) =>
                  handleConfigChange(
                    "backoffMultiplier",
                    parseFloat(e.target.value),
                  )
                }
                step="0.1"
                min="1"
              />
            </div>
          </>
        );

      case NodeType.RATE_LIMITER:
        return (
          <>
            <div className="field">
              <label>Requests Per Second</label>
              <input
                type="number"
                value={config.rateLimitPerSecond || 10}
                onChange={(e) =>
                  handleConfigChange(
                    "rateLimitPerSecond",
                    parseInt(e.target.value),
                  )
                }
                min="1"
              />
            </div>
            <div className="field">
              <label>Burst Size</label>
              <input
                type="number"
                value={config.rateLimitBurst || 20}
                onChange={(e) =>
                  handleConfigChange("rateLimitBurst", parseInt(e.target.value))
                }
                min="1"
              />
            </div>
          </>
        );

      // Middleware
      case NodeType.MIDDLEWARE_LOGGER:
        return (
          <>
            <div className="field">
              <label>Log Format</label>
              <input
                type="text"
                value={config.logFormat || "json"}
                onChange={(e) =>
                  handleConfigChange("logFormat", e.target.value)
                }
                placeholder="json"
              />
            </div>
            <div className="field">
              <label
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input
                  type="checkbox"
                  checked={config.logHeaders || false}
                  onChange={(e) =>
                    handleConfigChange("logHeaders", e.target.checked)
                  }
                />
                Log Headers
              </label>
            </div>
            <div className="field">
              <label
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input
                  type="checkbox"
                  checked={config.logBody || false}
                  onChange={(e) =>
                    handleConfigChange("logBody", e.target.checked)
                  }
                />
                Log Request/Response Body
              </label>
            </div>
          </>
        );

      case NodeType.MIDDLEWARE_COMPRESSION:
        return (
          <>
            <div className="field">
              <label>Compression Level (1-9)</label>
              <input
                type="number"
                value={config.compressionLevel || 6}
                onChange={(e) =>
                  handleConfigChange(
                    "compressionLevel",
                    parseInt(e.target.value),
                  )
                }
                min="1"
                max="9"
              />
            </div>
          </>
        );

      case NodeType.MIDDLEWARE_CORS:
        return (
          <>
            <div className="field">
              <label>Allowed Origins (comma-separated)</label>
              <input
                type="text"
                value={config.corsOrigins?.join(", ") || "*"}
                onChange={(e) =>
                  handleConfigChange(
                    "corsOrigins",
                    e.target.value.split(",").map((s) => s.trim()),
                  )
                }
                placeholder="https://example.com, https://app.example.com"
              />
            </div>
          </>
        );

      case NodeType.MIDDLEWARE_CSRF:
        return (
          <>
            <div className="field">
              <label>Token Length</label>
              <input
                type="number"
                value={config.csrfTokenLength || 32}
                onChange={(e) =>
                  handleConfigChange(
                    "csrfTokenLength",
                    parseInt(e.target.value),
                  )
                }
                min="16"
              />
            </div>
          </>
        );

      // Validation
      case NodeType.VALIDATE:
      case NodeType.VALIDATE_STRUCT:
        return (
          <>
            <div className="field">
              <label>Struct Variable Name</label>
              <input
                type="text"
                value={config.variable || ""}
                onChange={(e) => handleConfigChange("variable", e.target.value)}
                placeholder="request"
              />
            </div>
            <div className="field">
              <label>Validation Tags (optional)</label>
              <textarea
                value={config.validationTags || ""}
                onChange={(e) =>
                  handleConfigChange("validationTags", e.target.value)
                }
                placeholder="required,email&#10;min=3,max=100"
                rows={4}
                style={{ fontFamily: "monospace", fontSize: "12px" }}
              />
              <small
                style={{ fontSize: "11px", color: "#6b7280", marginTop: "4px" }}
              >
                Use Go validator tags: required, email, min, max, etc.
              </small>
            </div>
          </>
        );

      case NodeType.VALIDATE_EMAIL:
        return (
          <>
            <div className="field">
              <label>Email Variable Name</label>
              <input
                type="text"
                value={config.variable || ""}
                onChange={(e) => handleConfigChange("variable", e.target.value)}
                placeholder="email"
              />
            </div>
            <div className="field">
              <label>Error Message (optional)</label>
              <input
                type="text"
                value={config.validationErrorMessage || ""}
                onChange={(e) =>
                  handleConfigChange("validationErrorMessage", e.target.value)
                }
                placeholder="Invalid email format"
              />
            </div>
          </>
        );

      case NodeType.VALIDATE_URL:
        return (
          <>
            <div className="field">
              <label>URL Variable Name</label>
              <input
                type="text"
                value={config.variable || ""}
                onChange={(e) => handleConfigChange("variable", e.target.value)}
                placeholder="url"
              />
            </div>
          </>
        );

      case NodeType.VALIDATE_PHONE:
        return (
          <>
            <div className="field">
              <label>Phone Variable Name</label>
              <input
                type="text"
                value={config.variable || ""}
                onChange={(e) => handleConfigChange("variable", e.target.value)}
                placeholder="phone"
              />
            </div>
            <div className="field">
              <label>Country Code (optional)</label>
              <input
                type="text"
                value={config.format || ""}
                onChange={(e) => handleConfigChange("format", e.target.value)}
                placeholder="ID"
              />
            </div>
          </>
        );

      case NodeType.VALIDATE_CUSTOM:
        return (
          <>
            <div className="field">
              <label>Variable to Validate</label>
              <input
                type="text"
                value={config.variable || ""}
                onChange={(e) => handleConfigChange("variable", e.target.value)}
                placeholder="data"
              />
            </div>
            <div className="field">
              <label>Custom Validator Function</label>
              <textarea
                value={config.validatorFunction || ""}
                onChange={(e) =>
                  handleConfigChange("validatorFunction", e.target.value)
                }
                placeholder="func(val interface{}) error { ... }"
                rows={6}
                style={{ fontFamily: "monospace", fontSize: "12px" }}
              />
            </div>
          </>
        );

      case NodeType.SANITIZE:
      case NodeType.SANITIZE_HTML:
        return (
          <>
            <div className="field">
              <label>Variable to Sanitize</label>
              <input
                type="text"
                value={config.variable || ""}
                onChange={(e) => handleConfigChange("variable", e.target.value)}
                placeholder="content"
              />
            </div>
            <div className="field">
              <label>Allow HTML Tags (comma-separated)</label>
              <input
                type="text"
                value={config.format || ""}
                onChange={(e) => handleConfigChange("format", e.target.value)}
                placeholder="p,br,strong,em"
              />
            </div>
          </>
        );

      case NodeType.SANITIZE_SQL:
        return (
          <>
            <div className="field">
              <label>Variable to Sanitize</label>
              <input
                type="text"
                value={config.variable || ""}
                onChange={(e) => handleConfigChange("variable", e.target.value)}
                placeholder="query"
              />
            </div>
          </>
        );

      default:
        return (
          <div className="field">
            <label>Configuration</label>
            <textarea
              value={JSON.stringify(config, null, 2)}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  setConfig(parsed);
                } catch (err) {
                  // Invalid JSON, ignore
                }
              }}
              rows={10}
              style={{ fontFamily: "monospace", fontSize: "12px" }}
            />
          </div>
        );
    }
  };

  return (
    <div
      style={{
        width: "320px",
        background: "white",
        borderLeft: "1px solid #e5e7eb",
        padding: "16px",
        overflowY: "auto",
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
        Node Properties
      </h3>

      <div
        style={{
          marginBottom: "16px",
          padding: "12px",
          background: "#f3f4f6",
          borderRadius: "6px",
        }}
      >
        <div style={{ fontSize: "14px", fontWeight: 600, marginBottom: "4px" }}>
          {node.data.label}
        </div>
        <div style={{ fontSize: "12px", color: "#6b7280" }}>
          {node.data.type}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {renderConfigFields()}
      </div>

      <style>{`
        .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .field label {
          font-size: 13px;
          font-weight: 600;
          color: #374151;
        }
        .field input,
        .field select,
        .field textarea {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 13px;
          font-family: inherit;
          outline: none;
          transition: border-color 0.2s;
        }
        .field input:focus,
        .field select:focus,
        .field textarea:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }
        .field textarea {
          resize: vertical;
        }
      `}</style>
    </div>
  );
};
