import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  FolderOpen, 
  Clock, 
  GitBranch, 
  Zap, 
  Database, 
  FileCode,
  ChevronRight,
  ChevronDown
} from "lucide-react";

interface Project {
  id: string;
  name: string;
  status: "planning" | "generating" | "completed";
  lastModified: string;
  nodeCount: number;
}

interface SidebarProps {
  onProjectSelect?: (projectId: string) => void;
  selectedProjectId?: string;
}

export default function Sidebar({ onProjectSelect, selectedProjectId }: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["recent", "templates"])
  );

  // Mock data for demonstration
  const recentProjects: Project[] = [
    {
      id: "1",
      name: "E-commerce Platform",
      status: "generating",
      lastModified: "2 hours ago",
      nodeCount: 12
    },
    {
      id: "2", 
      name: "Task Management App",
      status: "completed",
      lastModified: "1 day ago",
      nodeCount: 8
    },
    {
      id: "3",
      name: "Blog System",
      status: "planning",
      lastModified: "3 days ago", 
      nodeCount: 5
    }
  ];

  const templates = [
    { id: "web-app", name: "Web Application", icon: Zap, count: 15 },
    { id: "api", name: "REST API", icon: Database, count: 8 },
    { id: "frontend", name: "Frontend Only", icon: FileCode, count: 6 }
  ];

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
    console.log(`Section ${sectionId} toggled`);
  };

  const handleProjectSelect = (projectId: string) => {
    onProjectSelect?.(projectId);
    console.log(`Project selected: ${projectId}`);
  };

  const handleTemplateSelect = (templateId: string) => {
    console.log(`Template selected: ${templateId}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planning": return "bg-blue-500/20 text-blue-600";
      case "generating": return "bg-yellow-500/20 text-yellow-600";
      case "completed": return "bg-green-500/20 text-green-600";
      default: return "bg-gray-500/20 text-gray-600";
    }
  };

  return (
    <div className="w-80 h-full border-r bg-sidebar flex flex-col">
      {/* Recent Projects */}
      <Card className="border-0 rounded-none shadow-none bg-transparent">
        <CardHeader className="pb-3">
          <CardTitle 
            className="flex items-center justify-between cursor-pointer text-base"
            onClick={() => toggleSection("recent")}
          >
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Recent Projects
            </div>
            {expandedSections.has("recent") ? 
              <ChevronDown className="h-4 w-4" /> : 
              <ChevronRight className="h-4 w-4" />
            }
          </CardTitle>
        </CardHeader>
        
        {expandedSections.has("recent") && (
          <CardContent className="pt-0 space-y-2">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                className={`
                  p-3 rounded-lg cursor-pointer transition-colors hover-elevate
                  ${selectedProjectId === project.id ? 'bg-sidebar-accent/50 border border-sidebar-accent' : 'hover:bg-sidebar-accent/20'}
                `}
                onClick={() => handleProjectSelect(project.id)}
                data-testid={`project-${project.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{project.name}</p>
                    <p className="text-xs text-muted-foreground">{project.lastModified}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getStatusColor(project.status)}`}
                    >
                      {project.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {project.nodeCount} nodes
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        )}
      </Card>

      <Separator />

      {/* Templates */}
      <Card className="border-0 rounded-none shadow-none bg-transparent">
        <CardHeader className="pb-3">
          <CardTitle 
            className="flex items-center justify-between cursor-pointer text-base"
            onClick={() => toggleSection("templates")}
          >
            <div className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4" />
              Templates
            </div>
            {expandedSections.has("templates") ? 
              <ChevronDown className="h-4 w-4" /> : 
              <ChevronRight className="h-4 w-4" />
            }
          </CardTitle>
        </CardHeader>
        
        {expandedSections.has("templates") && (
          <CardContent className="pt-0 space-y-2">
            {templates.map((template) => (
              <Button
                key={template.id}
                variant="ghost"
                className="w-full justify-start h-auto p-3"
                onClick={() => handleTemplateSelect(template.id)}
                data-testid={`template-${template.id}`}
              >
                <div className="flex items-center gap-3 w-full">
                  <template.icon className="h-4 w-4 text-primary" />
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium">{template.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {template.count} components
                    </p>
                  </div>
                </div>
              </Button>
            ))}
          </CardContent>
        )}
      </Card>

      <Separator />

      {/* Quick Actions */}
      <Card className="border-0 rounded-none shadow-none bg-transparent flex-1">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <GitBranch className="h-4 w-4" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        
        <CardContent className="pt-0 space-y-2">
          <Button 
            variant="outline" 
            className="w-full justify-start"
            data-testid="button-import-project"
          >
            Import Existing Project
          </Button>
          <Button 
            variant="outline" 
            className="w-full justify-start"
            data-testid="button-browse-examples"
          >
            Browse Examples
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}