import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Database, FileCode, Zap, Folder } from "lucide-react";

interface RPGNodeProps {
  id: string;
  type: "functionality" | "data" | "file" | "folder";
  title: string;
  description?: string;
  dependencies?: string[];
  position: { x: number; y: number };
  isSelected?: boolean;
  onClick?: (id: string) => void;
}

const nodeIcons = {
  functionality: Zap,
  data: Database,
  file: FileCode,
  folder: Folder,
};

const nodeColors = {
  functionality: "bg-primary/20 border-primary/40 text-primary",
  data: "bg-chart-2/20 border-chart-2/40 text-chart-2",
  file: "bg-secondary/40 border-secondary/60 text-secondary-foreground",
  folder: "bg-muted/60 border-muted-foreground/30 text-muted-foreground",
};

export default function RPGNode({ 
  id, 
  type, 
  title, 
  description, 
  position, 
  isSelected = false,
  onClick 
}: RPGNodeProps) {
  const Icon = nodeIcons[type];
  
  return (
    <div
      className="absolute cursor-pointer"
      style={{ 
        left: position.x, 
        top: position.y,
        transform: 'translate(-50%, -50%)'
      }}
      onClick={() => onClick?.(id)}
      data-testid={`node-${type}-${id}`}
    >
      <Card 
        className={`
          w-48 p-4 transition-all duration-200 hover-elevate
          ${isSelected ? 'ring-2 ring-primary shadow-lg' : ''}
          ${nodeColors[type]}
        `}
      >
        <div className="flex items-start gap-3">
          <div className="mt-1">
            <Icon className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm truncate" data-testid={`text-title-${id}`}>
              {title}
            </h4>
            {description && (
              <p className="text-xs mt-1 opacity-80 line-clamp-2">
                {description}
              </p>
            )}
            <div className="flex items-center gap-1 mt-2">
              <Badge variant="outline" className="text-xs px-1 py-0">
                {type}
              </Badge>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}