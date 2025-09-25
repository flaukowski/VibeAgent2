import { useState } from "react";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import GraphCanvas from "@/components/GraphCanvas";
import RequirementsInput from "@/components/RequirementsInput";
import CodeViewer from "@/components/CodeViewer";
import ProjectCreationFlow from "@/components/ProjectCreationFlow";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

interface GraphNode {
  id: string;
  type: "functionality" | "data" | "file" | "folder";
  title: string;
  description?: string;
  position: { x: number; y: number };
}

interface GeneratedFile {
  path: string;
  content: string;
  language: string;
  size: number;
}

type ViewMode = "requirements" | "graph" | "code";

export default function Home() {
  const [currentProject, setCurrentProject] = useState({
    name: "New Project",
    status: "planning" as "planning" | "generating" | "completed"
  });
  
  const [viewMode, setViewMode] = useState<ViewMode>("requirements");
  const [isGenerating, setIsGenerating] = useState(false);
  const [creationStage, setCreationStage] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>();
  
  // Mock data - in real app this would come from API
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);

  const handleNewProject = () => {
    setCurrentProject({ name: "New Project", status: "planning" });
    setViewMode("requirements");
    setCreationStage(0);
    setNodes([]);
    setGeneratedFiles([]);
    console.log('Starting new project');
  };

  const handleRequirementsSubmit = (requirements: string) => {
    console.log('Processing requirements:', requirements);
    setIsGenerating(true);
    setCurrentProject(prev => ({ ...prev, status: "generating" }));
    setViewMode("graph");
    
    // Simulate RPG generation process
    setTimeout(() => {
      setCreationStage(1);
      
      // Generate mock nodes
      const mockNodes: GraphNode[] = [
        {
          id: "auth",
          type: "functionality",
          title: "User Authentication",
          description: "Handle user registration, login, and session management",
          position: { x: 200, y: 150 }
        },
        {
          id: "database",
          type: "data", 
          title: "User Database",
          description: "Store user profiles and authentication data",
          position: { x: 400, y: 100 }
        },
        {
          id: "api",
          type: "file",
          title: "auth.controller.ts",
          description: "Authentication API endpoints",
          position: { x: 300, y: 250 }
        },
        {
          id: "frontend",
          type: "folder",
          title: "Frontend Components",
          description: "React components for user interface",
          position: { x: 150, y: 300 }
        }
      ];
      
      setNodes(mockNodes);
      
      setTimeout(() => {
        setCreationStage(2);
        
        // Generate mock code files
        const mockFiles: GeneratedFile[] = [
          {
            path: "src/auth/auth.service.ts",
            language: "typescript",
            size: 1243,
            content: `import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.usersService.findOne(username);
    if (user && user.password === password) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { username: user.username, sub: user.userId };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}`
          },
          {
            path: "src/components/LoginForm.tsx",
            language: "typescript",
            size: 897,
            content: `import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Login attempt:', { email, password });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sign In</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" className="w-full">
            Sign In
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}`
          }
        ];
        
        setGeneratedFiles(mockFiles);
        setIsGenerating(false);
        setCurrentProject(prev => ({ ...prev, status: "completed" }));
        setViewMode("code");
      }, 2000);
    }, 2000);
  };

  const handleNodeClick = (nodeId: string) => {
    setSelectedNodeId(selectedNodeId === nodeId ? undefined : nodeId);
    console.log(`Selected node: ${nodeId}`);
  };

  const handleProjectSelect = (projectId: string) => {
    console.log(`Selected project: ${projectId}`);
    // In real app, load project data
  };

  const renderMainContent = () => {
    if (viewMode === "requirements") {
      return (
        <div className="flex items-center justify-center h-full p-8">
          <div className="max-w-2xl w-full">
            <RequirementsInput onSubmit={handleRequirementsSubmit} isLoading={isGenerating} />
          </div>
        </div>
      );
    }

    return (
      <ResizablePanelGroup direction="horizontal" className="h-full">
        <ResizablePanel defaultSize={70} minSize={50}>
          <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as ViewMode)} className="h-full flex flex-col">
            <div className="border-b px-4 py-2">
              <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
                <TabsTrigger value="graph" data-testid="tab-graph">Repository Graph</TabsTrigger>
                <TabsTrigger value="code" data-testid="tab-code">Generated Code</TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="graph" className="flex-1 p-4">
              <GraphCanvas
                nodes={nodes}
                onNodeClick={handleNodeClick}
                selectedNodeId={selectedNodeId}
              />
            </TabsContent>
            
            <TabsContent value="code" className="flex-1 p-4">
              <CodeViewer
                files={generatedFiles}
                isGenerating={isGenerating}
                testResults={{ total: 12, passed: 10, failed: 2 }}
              />
            </TabsContent>
          </Tabs>
        </ResizablePanel>
        
        <ResizableHandle />
        
        <ResizablePanel defaultSize={30} minSize={25} maxSize={40}>
          <div className="h-full p-4">
            {isGenerating || creationStage > 0 ? (
              <ProjectCreationFlow currentStage={creationStage} />
            ) : (
              <Card>
                <CardContent className="p-6">
                  <div className="text-center text-muted-foreground">
                    <p>Submit requirements to start the RPG generation process</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    );
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <Header onNewProject={handleNewProject} currentProject={currentProject} />
      
      <div className="flex-1 flex">
        <Sidebar onProjectSelect={handleProjectSelect} />
        
        <main className="flex-1 overflow-hidden">
          {renderMainContent()}
        </main>
      </div>
    </div>
  );
}