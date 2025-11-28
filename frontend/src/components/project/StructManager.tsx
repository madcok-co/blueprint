import React, { useState } from "react";
import type { StructDefinition, StructField } from "../../types/project";

interface StructManagerProps {
  structs: StructDefinition[];
  onUpdate: (structs: StructDefinition[]) => void;
}

export const StructManager: React.FC<StructManagerProps> = ({
  structs,
  onUpdate,
}) => {
  const [selectedStruct, setSelectedStruct] = useState<StructDefinition | null>(
    null
  );
  const [isEditing, setIsEditing] = useState(false);
  const [editingStruct, setEditingStruct] = useState<StructDefinition | null>(
    null
  );

  const handleAddStruct = () => {
    const newStruct: StructDefinition = {
      id: `struct-${Date.now()}`,
      name: "NewStruct",
      description: "",
      fields: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEditingStruct(newStruct);
    setIsEditing(true);
  };

  const handleEditStruct = (struct: StructDefinition) => {
    setEditingStruct({ ...struct });
    setIsEditing(true);
  };

  const handleSaveStruct = () => {
    if (!editingStruct) return;

    const existingIndex = structs.findIndex((s) => s.id === editingStruct.id);
    let updatedStructs: StructDefinition[];

    if (existingIndex >= 0) {
      updatedStructs = [...structs];
      updatedStructs[existingIndex] = {
        ...editingStruct,
        updatedAt: new Date().toISOString(),
      };
    } else {
      updatedStructs = [...structs, editingStruct];
    }

    onUpdate(updatedStructs);
    setIsEditing(false);
    setEditingStruct(null);
    setSelectedStruct(editingStruct);
  };

  const handleDeleteStruct = (structId: string) => {
    if (confirm("Are you sure you want to delete this struct?")) {
      onUpdate(structs.filter((s) => s.id !== structId));
      if (selectedStruct?.id === structId) {
        setSelectedStruct(null);
      }
    }
  };

  const handleAddField = () => {
    if (!editingStruct) return;

    const newField: StructField = {
      name: "newField",
      type: "string",
      required: false,
    };

    setEditingStruct({
      ...editingStruct,
      fields: [...editingStruct.fields, newField],
    });
  };

  const handleUpdateField = (index: number, field: StructField) => {
    if (!editingStruct) return;

    const updatedFields = [...editingStruct.fields];
    updatedFields[index] = field;

    setEditingStruct({
      ...editingStruct,
      fields: updatedFields,
    });
  };

  const handleDeleteField = (index: number) => {
    if (!editingStruct) return;

    setEditingStruct({
      ...editingStruct,
      fields: editingStruct.fields.filter((_, i) => i !== index),
    });
  };

  return (
    <div style={{ display: "flex", gap: "20px", height: "100%" }}>
      {/* Struct List */}
      <div
        style={{
          width: "300px",
          background: "#f9fafb",
          borderRadius: "8px",
          padding: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}>
            Struct Definitions
          </h3>
          <button
            onClick={handleAddStruct}
            style={{
              padding: "6px 12px",
              background: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px",
            }}
          >
            + Add
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {structs.map((struct) => (
            <div
              key={struct.id}
              onClick={() => setSelectedStruct(struct)}
              style={{
                padding: "12px",
                background:
                  selectedStruct?.id === struct.id ? "#e0e7ff" : "white",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: "14px" }}>
                    {struct.name}
                  </div>
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>
                    {struct.fields.length} fields
                  </div>
                </div>
                <div style={{ display: "flex", gap: "4px" }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditStruct(struct);
                    }}
                    style={{
                      padding: "4px 8px",
                      background: "#f3f4f6",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "11px",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteStruct(struct.id);
                    }}
                    style={{
                      padding: "4px 8px",
                      background: "#fee2e2",
                      color: "#dc2626",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "11px",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}

          {structs.length === 0 && (
            <div
              style={{
                padding: "24px",
                textAlign: "center",
                color: "#9ca3af",
                fontSize: "13px",
              }}
            >
              No structs defined yet.
              <br />
              Click "Add" to create one.
            </div>
          )}
        </div>
      </div>

      {/* Struct Editor or Preview */}
      <div style={{ flex: 1, background: "white", borderRadius: "8px", padding: "20px" }}>
        {isEditing && editingStruct ? (
          <div>
            <h3 style={{ marginTop: 0, fontSize: "18px", fontWeight: 600 }}>
              {editingStruct.id.startsWith("struct-") ? "New" : "Edit"} Struct
            </h3>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: 600 }}>
                Struct Name
              </label>
              <input
                type="text"
                value={editingStruct.name}
                onChange={(e) =>
                  setEditingStruct({ ...editingStruct, name: e.target.value })
                }
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
                placeholder="e.g., CreateUserRequest"
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: 600 }}>
                Description
              </label>
              <input
                type="text"
                value={editingStruct.description}
                onChange={(e) =>
                  setEditingStruct({
                    ...editingStruct,
                    description: e.target.value,
                  })
                }
                style={{
                  width: "100%",
                  padding: "8px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
                placeholder="Optional description"
              />
            </div>

            <div style={{ marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h4 style={{ margin: 0, fontSize: "16px", fontWeight: 600 }}>
                Fields
              </h4>
              <button
                onClick={handleAddField}
                style={{
                  padding: "6px 12px",
                  background: "#10b981",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "12px",
                }}
              >
                + Add Field
              </button>
            </div>

            <div style={{ marginBottom: "20px" }}>
              {editingStruct.fields.map((field, index) => (
                <div
                  key={index}
                  style={{
                    padding: "12px",
                    background: "#f9fafb",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    marginBottom: "12px",
                  }}
                >
                  <div style={{ display: "flex", gap: "12px", marginBottom: "12px" }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: "block", marginBottom: "4px", fontSize: "12px", fontWeight: 600 }}>
                        Field Name
                      </label>
                      <input
                        type="text"
                        value={field.name}
                        onChange={(e) =>
                          handleUpdateField(index, {
                            ...field,
                            name: e.target.value,
                          })
                        }
                        style={{
                          width: "100%",
                          padding: "6px 10px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "13px",
                        }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: "block", marginBottom: "4px", fontSize: "12px", fontWeight: 600 }}>
                        Type
                      </label>
                      <select
                        value={field.type}
                        onChange={(e) =>
                          handleUpdateField(index, {
                            ...field,
                            type: e.target.value,
                          })
                        }
                        style={{
                          width: "100%",
                          padding: "6px 10px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "13px",
                        }}
                      >
                        <option value="string">string</option>
                        <option value="int">int</option>
                        <option value="int64">int64</option>
                        <option value="float64">float64</option>
                        <option value="bool">bool</option>
                        <option value="time.Time">time.Time</option>
                        <option value="[]string">[]string</option>
                        <option value="[]int">[]int</option>
                        <option value="map[string]interface{}">map[string]interface{}</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "12px", marginBottom: "12px" }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: "block", marginBottom: "4px", fontSize: "12px", fontWeight: 600 }}>
                        JSON Tag
                      </label>
                      <input
                        type="text"
                        value={field.jsonTag || ""}
                        onChange={(e) =>
                          handleUpdateField(index, {
                            ...field,
                            jsonTag: e.target.value,
                          })
                        }
                        style={{
                          width: "100%",
                          padding: "6px 10px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "13px",
                        }}
                        placeholder="e.g., email,omitempty"
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: "block", marginBottom: "4px", fontSize: "12px", fontWeight: 600 }}>
                        Validation Tag
                      </label>
                      <input
                        type="text"
                        value={field.validationTag || ""}
                        onChange={(e) =>
                          handleUpdateField(index, {
                            ...field,
                            validationTag: e.target.value,
                          })
                        }
                        style={{
                          width: "100%",
                          padding: "6px 10px",
                          border: "1px solid #d1d5db",
                          borderRadius: "4px",
                          fontSize: "13px",
                        }}
                        placeholder="e.g., required,email"
                      />
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                      <input
                        type="checkbox"
                        checked={field.required || false}
                        onChange={(e) =>
                          handleUpdateField(index, {
                            ...field,
                            required: e.target.checked,
                          })
                        }
                      />
                      Required
                    </label>
                    <button
                      onClick={() => handleDeleteField(index)}
                      style={{
                        padding: "4px 8px",
                        background: "#fee2e2",
                        color: "#dc2626",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "11px",
                      }}
                    >
                      Remove Field
                    </button>
                  </div>
                </div>
              ))}

              {editingStruct.fields.length === 0 && (
                <div style={{ padding: "24px", textAlign: "center", color: "#9ca3af", fontSize: "13px" }}>
                  No fields yet. Click "Add Field" to add one.
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={handleSaveStruct}
                style={{
                  padding: "10px 20px",
                  background: "#6366f1",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: 600,
                }}
              >
                Save Struct
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditingStruct(null);
                }}
                style={{
                  padding: "10px 20px",
                  background: "#f3f4f6",
                  color: "#374151",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : selectedStruct ? (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600 }}>
                {selectedStruct.name}
              </h3>
              <button
                onClick={() => handleEditStruct(selectedStruct)}
                style={{
                  padding: "8px 16px",
                  background: "#6366f1",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "13px",
                }}
              >
                Edit
              </button>
            </div>

            {selectedStruct.description && (
              <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "20px" }}>
                {selectedStruct.description}
              </p>
            )}

            <h4 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "12px" }}>
              Generated Go Code:
            </h4>

            <pre
              style={{
                padding: "16px",
                background: "#1f2937",
                color: "#f9fafb",
                borderRadius: "6px",
                fontSize: "13px",
                fontFamily: "monospace",
                overflowX: "auto",
              }}
            >
              {generateGoStruct(selectedStruct)}
            </pre>
          </div>
        ) : (
          <div style={{ padding: "48px", textAlign: "center", color: "#9ca3af" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📋</div>
            <div style={{ fontSize: "16px", fontWeight: 600, marginBottom: "8px" }}>
              No Struct Selected
            </div>
            <div style={{ fontSize: "14px" }}>
              Select a struct from the list or create a new one.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function generateGoStruct(struct: StructDefinition): string {
  let code = `// ${struct.description || struct.name}\n`;
  code += `type ${struct.name} struct {\n`;

  struct.fields.forEach((field) => {
    const tags: string[] = [];

    if (field.jsonTag) {
      tags.push(`json:"${field.jsonTag}"`);
    }

    if (field.validationTag) {
      tags.push(`validate:"${field.validationTag}"`);
    }

    const tagString = tags.length > 0 ? ` \`${tags.join(" ")}\`` : "";

    code += `\t${field.name}\t${field.type}${tagString}\n`;
  });

  code += `}`;

  return code;
}
