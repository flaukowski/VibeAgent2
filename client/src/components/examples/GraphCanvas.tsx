import GraphCanvas from '../GraphCanvas';
import { useState } from 'react';

export default function GraphCanvasExample() {
  const [selectedNode, setSelectedNode] = useState<string | undefined>(undefined);

  // Mock data for demonstration
  const mockNodes = [
    {
      id: "auth",
      type: "functionality" as const,
      title: "User Authentication",
      description: "Handle user login, registration, and session management",
      position: { x: 200, y: 150 }
    },
    {
      id: "database",
      type: "data" as const,
      title: "User Database",
      description: "Store user profiles and authentication data",
      position: { x: 400, y: 100 }
    },
    {
      id: "api",
      type: "file" as const,
      title: "auth.ts",
      description: "Authentication API endpoints",
      position: { x: 300, y: 250 }
    },
    {
      id: "frontend",
      type: "folder" as const,
      title: "Frontend Components",
      description: "React components for user interface",
      position: { x: 150, y: 300 }
    },
    {
      id: "validation",
      type: "functionality" as const,
      title: "Input Validation",
      description: "Validate user inputs and forms",
      position: { x: 500, y: 200 }
    }
  ];

  const handleNodeClick = (nodeId: string) => {
    setSelectedNode(selectedNode === nodeId ? undefined : nodeId);
    console.log(`Selected node: ${nodeId}`);
  };

  return (
    <div className="h-96">
      <GraphCanvas
        nodes={mockNodes}
        onNodeClick={handleNodeClick}
        selectedNodeId={selectedNode}
      />
    </div>
  );
}