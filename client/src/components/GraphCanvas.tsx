import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import RPGNode from "./RPGNode";

interface GraphNode {
  id: string;
  type: "functionality" | "data" | "file" | "folder";
  title: string;
  description?: string;
  position: { x: number; y: number };
}

interface GraphCanvasProps {
  nodes: GraphNode[];
  onNodeClick?: (nodeId: string) => void;
  selectedNodeId?: string;
}

export default function GraphCanvas({ 
  nodes, 
  onNodeClick, 
  selectedNodeId 
}: GraphCanvasProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setIsPanning(true);
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      const deltaX = e.clientX - lastMousePos.x;
      const deltaY = e.clientY - lastMousePos.y;
      setPan(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }));
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.2, 3));
    console.log('Zooming in');
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev / 1.2, 0.3));
    console.log('Zooming out');
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    console.log('Reset view');
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsPanning(false);
    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  return (
    <Card className="relative h-full overflow-hidden bg-background">
      {/* Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <Button 
          variant="secondary" 
          size="sm"
          onClick={handleZoomIn}
          data-testid="button-zoom-in"
          className="hover-elevate"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button 
          variant="secondary" 
          size="sm"
          onClick={handleZoomOut}
          data-testid="button-zoom-out"
          className="hover-elevate"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button 
          variant="secondary" 
          size="sm"
          onClick={handleReset}
          data-testid="button-reset-view"
          className="hover-elevate"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        data-testid="graph-canvas"
      >
        <div
          className="relative w-full h-full origin-top-left transition-transform duration-100"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* Grid background */}
          <div className="absolute inset-0 opacity-20">
            <svg className="w-full h-full">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path 
                    d="M 40 0 L 0 0 0 40" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="1" 
                    opacity="0.3"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          {/* Nodes */}
          {nodes.map((node) => (
            <RPGNode
              key={node.id}
              {...node}
              isSelected={selectedNodeId === node.id}
              onClick={onNodeClick}
            />
          ))}
        </div>
      </div>

      {/* Status */}
      <div className="absolute bottom-4 left-4 text-xs text-muted-foreground">
        Zoom: {Math.round(zoom * 100)}% | Nodes: {nodes.length}
      </div>
    </Card>
  );
}