import RPGNode from '../RPGNode';
import { useState } from 'react';

export default function RPGNodeExample() {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const handleNodeClick = (id: string) => {
    setSelectedNode(selectedNode === id ? null : id);
    console.log(`Node ${id} clicked`);
  };

  return (
    <div className="relative h-96 w-full bg-background border rounded-lg overflow-hidden">
      <RPGNode
        id="auth"
        type="functionality"
        title="User Authentication"
        description="Handle user login, registration, and session management"
        position={{ x: 150, y: 100 }}
        isSelected={selectedNode === "auth"}
        onClick={handleNodeClick}
      />
      <RPGNode
        id="database"
        type="data"
        title="User Database"
        description="Store user profiles and authentication data"
        position={{ x: 350, y: 150 }}
        isSelected={selectedNode === "database"}
        onClick={handleNodeClick}
      />
      <RPGNode
        id="api"
        type="file"
        title="auth.ts"
        description="Authentication API endpoints"
        position={{ x: 250, y: 250 }}
        isSelected={selectedNode === "api"}
        onClick={handleNodeClick}
      />
    </div>
  );
}