import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { GitGraph, Settings, HelpCircle, Plus } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

interface HeaderProps {
  onNewProject?: () => void;
  currentProject?: {
    name: string;
    status: "planning" | "generating" | "completed";
  };
}

export default function Header({ onNewProject, currentProject }: HeaderProps) {
  const handleNewProject = () => {
    onNewProject?.();
    console.log('New project clicked');
  };

  const handleSettings = () => {
    console.log('Settings clicked');
  };

  const handleHelp = () => {
    console.log('Help clicked');
  };

  const handleProfile = () => {
    console.log('Profile clicked');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planning": return "bg-blue-500/20 text-blue-600 border-blue-500/30";
      case "generating": return "bg-yellow-500/20 text-yellow-600 border-yellow-500/30";
      case "completed": return "bg-green-500/20 text-green-600 border-green-500/30";
      default: return "bg-gray-500/20 text-gray-600 border-gray-500/30";
    }
  };

  return (
    <header className="h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <GitGraph className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold">
              RPG Studio
            </h1>
          </div>
          
          {currentProject && (
            <>
              <div className="h-6 w-px bg-border" />
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium" data-testid="text-project-name">
                  {currentProject.name}
                </span>
                <Badge 
                  variant="outline" 
                  className={`text-xs ${getStatusColor(currentProject.status)}`}
                  data-testid="badge-project-status"
                >
                  {currentProject.status}
                </Badge>
              </div>
            </>
          )}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          <Button
            variant="default"
            size="sm"
            onClick={handleNewProject}
            className="flex items-center gap-2"
            data-testid="button-new-project"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
          
          <div className="h-6 w-px bg-border mx-2" />
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleHelp}
            data-testid="button-help"
          >
            <HelpCircle className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSettings}
            data-testid="button-settings"
          >
            <Settings className="h-4 w-4" />
          </Button>
          
          <ThemeToggle />
          
          <Avatar 
            className="h-8 w-8 cursor-pointer hover-elevate" 
            onClick={handleProfile}
            data-testid="avatar-user"
          >
            <AvatarFallback className="text-xs">JD</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}