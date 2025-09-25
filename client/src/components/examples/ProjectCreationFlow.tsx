import ProjectCreationFlow from '../ProjectCreationFlow';
import { useState, useEffect } from 'react';

export default function ProjectCreationFlowExample() {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    // Simulate progression through stages
    const timer = setInterval(() => {
      setCurrentStage(prev => (prev < 2 ? prev + 1 : 0));
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="max-w-md">
      <ProjectCreationFlow currentStage={currentStage} />
    </div>
  );
}