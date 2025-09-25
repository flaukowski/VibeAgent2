import Header from '../Header';
import { useState } from 'react';

export default function HeaderExample() {
  const [project, setProject] = useState({
    name: "E-commerce Platform",
    status: "generating" as "planning" | "generating" | "completed"
  });

  const handleNewProject = () => {
    const statuses = ["planning", "generating", "completed"] as const;
    const names = ["Blog System", "Task Manager", "E-commerce Platform", "Social Network"];
    
    setProject({
      name: names[Math.floor(Math.random() * names.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)]
    });
  };

  return (
    <div className="w-full">
      <Header onNewProject={handleNewProject} currentProject={project} />
    </div>
  );
}