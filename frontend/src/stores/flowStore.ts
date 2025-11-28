import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import type { 
  Node, 
  Edge, 
  NodeChange, 
  EdgeChange, 
  Connection 
} from 'reactflow';
import type { HandlerFlow } from '../types/node';

interface FlowStore {
  currentHandler: HandlerFlow | null;
  handlers: HandlerFlow[];
  nodes: Node[];
  edges: Edge[];
  
  setCurrentHandler: (handler: HandlerFlow | null) => void;
  setHandlers: (handlers: HandlerFlow[]) => void;
  addHandler: (handler: HandlerFlow) => void;
  updateHandler: (id: string, handler: HandlerFlow) => void;
  removeHandler: (id: string) => void;
  
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: Node) => void;
  updateNode: (id: string, data: any) => void;
  removeNode: (id: string) => void;
}

export const useFlowStore = create<FlowStore>((set, get) => ({
  currentHandler: null,
  handlers: [],
  nodes: [],
  edges: [],
  
  setCurrentHandler: (handler) => {
    set({ 
      currentHandler: handler,
      nodes: handler?.nodes || [],
      edges: handler?.edges || [],
    });
  },
  
  setHandlers: (handlers) => set({ handlers }),
  
  addHandler: (handler) => set((state) => ({
    handlers: [...state.handlers, handler],
  })),
  
  updateHandler: (id, handler) => set((state) => ({
    handlers: state.handlers.map((h) => h.id === id ? handler : h),
    currentHandler: state.currentHandler?.id === id ? handler : state.currentHandler,
  })),
  
  removeHandler: (id) => set((state) => ({
    handlers: state.handlers.filter((h) => h.id !== id),
    currentHandler: state.currentHandler?.id === id ? null : state.currentHandler,
  })),
  
  setNodes: (nodes) => set({ nodes }),
  
  setEdges: (edges) => set({ edges }),
  
  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },
  
  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },
  
  onConnect: (connection) => {
    set({
      edges: addEdge(connection, get().edges),
    });
  },
  
  addNode: (node) => set((state) => ({
    nodes: [...state.nodes, node],
  })),
  
  updateNode: (id, data) => set((state) => ({
    nodes: state.nodes.map((node) =>
      node.id === id ? { ...node, data: { ...node.data, ...data } } : node
    ),
  })),
  
  removeNode: (id) => set((state) => ({
    nodes: state.nodes.filter((node) => node.id !== id),
    edges: state.edges.filter((edge) => edge.source !== id && edge.target !== id),
  })),
}));
