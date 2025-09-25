import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, Clock } from "lucide-react";

interface Stage {
  id: string;
  title: string;
  description: string;
  status: "pending" | "active" | "completed";
}

interface ProjectCreationFlowProps {
  currentStage: number;
  stages?: Stage[];
}

const defaultStages: Stage[] = [
  {
    id: "proposal",
    title: "Proposal-Level Planning",
    description: "Analyzing requirements and defining functional scope",
    status: "pending"
  },
  {
    id: "implementation",
    title: "Implementation-Level Planning", 
    description: "Creating file structure and dependency mapping",
    status: "pending"
  },
  {
    id: "generation",
    title: "Graph-Guided Code Generation",
    description: "Generating code with test validation",
    status: "pending"
  }
];

export default function ProjectCreationFlow({ 
  currentStage = 0, 
  stages = defaultStages 
}: ProjectCreationFlowProps) {
  const [expandedStage, setExpandedStage] = useState<string | null>(null);

  const updatedStages = stages.map((stage, index) => ({
    ...stage,
    status: index < currentStage ? "completed" : 
            index === currentStage ? "active" : "pending"
  })) as Stage[];

  const progress = (currentStage / stages.length) * 100;

  const getStageIcon = (status: Stage["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-chart-2" />;
      case "active":
        return <Clock className="h-5 w-5 text-primary animate-pulse" />;
      default:
        return <Circle className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const handleStageClick = (stageId: string) => {
    setExpandedStage(expandedStage === stageId ? null : stageId);
    console.log(`Stage ${stageId} expanded`);
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Progress Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Repository Generation</h3>
              <Badge variant="outline">
                Step {currentStage + 1} of {stages.length}
              </Badge>
            </div>
            <Progress value={progress} className="h-2" data-testid="progress-creation" />
          </div>

          {/* Stages */}
          <div className="space-y-4">
            {updatedStages.map((stage, index) => (
              <div
                key={stage.id}
                className={`
                  border rounded-lg p-4 cursor-pointer transition-all hover-elevate
                  ${stage.status === "active" ? "border-primary bg-primary/5" : ""}
                  ${stage.status === "completed" ? "border-chart-2/50 bg-chart-2/5" : ""}
                `}
                onClick={() => handleStageClick(stage.id)}
                data-testid={`stage-${stage.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {getStageIcon(stage.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{stage.title}</h4>
                      <Badge 
                        variant={
                          stage.status === "completed" ? "default" :
                          stage.status === "active" ? "secondary" : "outline"
                        }
                        className="text-xs"
                      >
                        {stage.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {stage.description}
                    </p>
                    
                    {/* Expanded Content */}
                    {expandedStage === stage.id && (
                      <div className="mt-3 p-3 bg-muted/50 rounded-md">
                        <div className="text-sm space-y-2">
                          {stage.id === "proposal" && (
                            <ul className="space-y-1">
                              <li>• Extracting functional requirements</li>
                              <li>• Building capability hierarchy</li>
                              <li>• Identifying core features</li>
                            </ul>
                          )}
                          {stage.id === "implementation" && (
                            <ul className="space-y-1">
                              <li>• Designing file structure</li>
                              <li>• Mapping data flows</li>
                              <li>• Defining interfaces</li>
                            </ul>
                          )}
                          {stage.id === "generation" && (
                            <ul className="space-y-1">
                              <li>• Traversing dependency graph</li>
                              <li>• Generating code components</li>
                              <li>• Running test validation</li>
                            </ul>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}