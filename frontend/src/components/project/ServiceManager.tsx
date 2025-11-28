import React, { useState } from 'react';
import type { Service } from '../../types/project';

interface ServiceManagerProps {
  services: Service[];
  onServicesChange: (services: Service[]) => void;
}

const SERVICE_COLORS = [
  '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b',
  '#ef4444', '#06b6d4', '#ec4899', '#14b8a6'
];

export const ServiceManager: React.FC<ServiceManagerProps> = ({
  services,
  onServicesChange
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);

  const addService = () => {
    const newService: Service = {
      id: `service-${Date.now()}`,
      name: `service-${services.length + 1}`,
      description: '',
      port: 8080 + services.length,
      color: SERVICE_COLORS[services.length % SERVICE_COLORS.length],
    };
    onServicesChange([...services, newService]);
    setEditingId(newService.id);
  };

  const updateService = (id: string, updates: Partial<Service>) => {
    onServicesChange(
      services.map(s => s.id === id ? { ...s, ...updates } : s)
    );
  };

  const deleteService = (id: string) => {
    onServicesChange(services.filter(s => s.id !== id));
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px'
      }}>
        <label style={{
          fontSize: '13px',
          fontWeight: 600,
          color: '#374151'
        }}>
          Microservices
        </label>
        <button
          type="button"
          onClick={addService}
          style={{
            padding: '6px 12px',
            background: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          + Add Service
        </button>
      </div>

      {services.length === 0 ? (
        <div style={{
          padding: '20px',
          background: '#f9fafb',
          border: '1px dashed #d1d5db',
          borderRadius: '6px',
          textAlign: 'center',
          fontSize: '13px',
          color: '#6b7280',
        }}>
          No services yet. Add your first microservice!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {services.map((service) => (
            <div
              key={service.id}
              style={{
                padding: '12px',
                background: 'white',
                border: `2px solid ${service.color}`,
                borderRadius: '6px',
              }}
            >
              {editingId === service.id ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input
                    type="text"
                    value={service.name}
                    onChange={(e) => updateService(service.id, { name: e.target.value })}
                    placeholder="Service name"
                    style={{
                      padding: '6px 8px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      fontSize: '13px',
                    }}
                  />
                  <input
                    type="text"
                    value={service.description}
                    onChange={(e) => updateService(service.id, { description: e.target.value })}
                    placeholder="Description"
                    style={{
                      padding: '6px 8px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      fontSize: '13px',
                    }}
                  />
                  <input
                    type="number"
                    value={service.port}
                    onChange={(e) => updateService(service.id, { port: parseInt(e.target.value) })}
                    placeholder="Port"
                    style={{
                      padding: '6px 8px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      fontSize: '13px',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    style={{
                      padding: '4px 8px',
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{
                      fontWeight: 600,
                      fontSize: '14px',
                      color: '#111827',
                      marginBottom: '2px',
                    }}>
                      {service.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      {service.description || 'No description'}
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: '#9ca3af',
                      marginTop: '4px',
                      fontFamily: 'monospace',
                    }}>
                      Port: {service.port}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => setEditingId(service.id)}
                      style={{
                        padding: '4px 8px',
                        background: '#f3f4f6',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteService(service.id)}
                      style={{
                        padding: '4px 8px',
                        background: '#fef2f2',
                        color: '#ef4444',
                        border: '1px solid #fecaca',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
