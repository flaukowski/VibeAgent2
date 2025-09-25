import RequirementsInput from '../RequirementsInput';
import { useState } from 'react';

export default function RequirementsInputExample() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (requirements: string) => {
    setIsLoading(true);
    console.log('Requirements received:', requirements);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      console.log('RPG generation completed');
    }, 2000);
  };

  return (
    <div className="max-w-2xl">
      <RequirementsInput onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
}