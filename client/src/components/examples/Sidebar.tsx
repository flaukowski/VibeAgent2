import Sidebar from '../Sidebar';
import { useState } from 'react';

export default function SidebarExample() {
  const [selectedProject, setSelectedProject] = useState<string>("1");

  const handleProjectSelect = (projectId: string) => {
    setSelectedProject(projectId);
    console.log(`Selected project: ${projectId}`);
  };

  return (
    <div className="h-96 border rounded-lg overflow-hidden">
      <Sidebar 
        onProjectSelect={handleProjectSelect} 
        selectedProjectId={selectedProject}
      />
    </div>
  );
}