import React, { useCallback } from "react";
import ReactFlow, { Background, Controls, MiniMap, Panel } from "reactflow";
import "reactflow/dist/style.css";
import { useFlowStore } from "../../stores/flowStore";
import { nodeTypes } from "../nodes";
import { NodePalette } from "./NodePalette";
import { NodeEditor } from "./NodeEditor";
import type { Service } from "../../types/project";

interface FlowEditorProps {
  selectedService: Service | null;
}

export const FlowEditor: React.FC<FlowEditorProps> = ({ selectedService }) => {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect } =
    useFlowStore();

  const [selectedNode, setSelectedNode] = React.useState<string | null>(null);

  const onNodeClick = useCallback((_event: React.MouseEvent, node: any) => {
    setSelectedNode(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh", display: "flex" }}>
      <NodePalette selectedService={selectedService} />

      <div style={{ flex: 1, position: "relative" }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background />
          <Controls />
          <MiniMap />

          <Panel position="top-left">
            <div
              style={{
                background: "white",
                padding: "12px 16px",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div style={{ fontWeight: 600 }}>Visual Programming Editor</div>
              {selectedService && (
                <div
                  style={{
                    fontSize: "12px",
                    padding: "4px 8px",
                    background: selectedService.color + "20",
                    border: `2px solid ${selectedService.color}`,
                    borderRadius: "4px",
                    fontWeight: 600,
                    color: selectedService.color,
                  }}
                >
                  {selectedService.name}
                </div>
              )}
            </div>
          </Panel>
        </ReactFlow>
      </div>

      {selectedNode && (
        <NodeEditor nodeId={selectedNode} selectedService={selectedService} />
      )}
    </div>
  );
};
