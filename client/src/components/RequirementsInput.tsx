import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight } from "lucide-react";

interface RequirementsInputProps {
  onSubmit: (requirements: string) => void;
  isLoading?: boolean;
}

export default function RequirementsInput({ onSubmit, isLoading = false }: RequirementsInputProps) {
  const [requirements, setRequirements] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const templates = [
    {
      id: "web-app",
      title: "Web Application",
      description: "Full-stack web app with user authentication",
      content: "Build a modern web application with user authentication, dashboard, and data management. Include user registration, login, profile management, and a responsive design."
    },
    {
      id: "api",
      title: "REST API",
      description: "Backend API with database integration",
      content: "Create a RESTful API with CRUD operations, database integration, authentication middleware, error handling, and comprehensive documentation."
    },
    {
      id: "data-processor",
      title: "Data Processing",
      description: "System for processing and analyzing data",
      content: "Develop a data processing pipeline that can ingest, validate, transform, and analyze data from various sources with real-time monitoring and reporting."
    }
  ];

  const handleSubmit = () => {
    if (requirements.trim()) {
      onSubmit(requirements);
      console.log('Requirements submitted:', requirements);
    }
  };

  const handleTemplateSelect = (template: typeof templates[0]) => {
    setSelectedTemplate(template.id);
    setRequirements(template.content);
    console.log('Template selected:', template.title);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Project Requirements
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Describe your project to generate a Repository Planning Graph
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Templates */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Quick Templates</h4>
          <div className="flex flex-wrap gap-2">
            {templates.map((template) => (
              <Badge
                key={template.id}
                variant={selectedTemplate === template.id ? "default" : "outline"}
                className="cursor-pointer hover-elevate"
                onClick={() => handleTemplateSelect(template)}
                data-testid={`template-${template.id}`}
              >
                {template.title}
              </Badge>
            ))}
          </div>
        </div>

        {/* Requirements Input */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Detailed Requirements</h4>
          <Textarea
            placeholder="Describe your project in detail. What features do you need? What technology stack? Any specific requirements or constraints?"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            className="min-h-32 resize-none"
            data-testid="textarea-requirements"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={!requirements.trim() || isLoading}
            className="flex items-center gap-2"
            data-testid="button-generate-rpg"
          >
            {isLoading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Generating...
              </>
            ) : (
              <>
                Generate RPG
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}