import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Download, Play, FileCode } from "lucide-react";

interface GeneratedFile {
  path: string;
  content: string;
  language: string;
  size: number;
}

interface CodeViewerProps {
  files: GeneratedFile[];
  isGenerating?: boolean;
  testResults?: {
    total: number;
    passed: number;
    failed: number;
  };
}

export default function CodeViewer({ 
  files, 
  isGenerating = false, 
  testResults 
}: CodeViewerProps) {
  const [activeFile, setActiveFile] = useState(files[0]?.path || "");

  const handleCopyCode = (content: string) => {
    navigator.clipboard.writeText(content);
    console.log('Code copied to clipboard');
  };

  const handleDownload = () => {
    console.log('Downloading repository...');
  };

  const handleRunTests = () => {
    console.log('Running tests...');
  };

  const currentFile = files.find(f => f.path === activeFile);
  const totalLines = files.reduce((sum, file) => sum + file.content.split('\n').length, 0);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileCode className="h-5 w-5" />
            Generated Code
          </CardTitle>
          <div className="flex items-center gap-2">
            {testResults && (
              <Badge variant="outline" className="text-xs">
                Tests: {testResults.passed}/{testResults.total}
              </Badge>
            )}
            <Badge variant="outline" className="text-xs">
              {totalLines} lines
            </Badge>
          </div>
        </div>
        
        {isGenerating && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Generating code...
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4">
        {files.length > 0 ? (
          <>
            {/* File Tabs */}
            <Tabs value={activeFile} onValueChange={setActiveFile} className="flex-1 flex flex-col">
              <TabsList className="w-full justify-start overflow-x-auto">
                {files.map((file) => (
                  <TabsTrigger 
                    key={file.path} 
                    value={file.path}
                    className="text-xs"
                    data-testid={`tab-${file.path.replace(/[^a-zA-Z0-9]/g, '-')}`}
                  >
                    {file.path.split('/').pop()}
                  </TabsTrigger>
                ))}
              </TabsList>

              {files.map((file) => (
                <TabsContent 
                  key={file.path} 
                  value={file.path} 
                  className="flex-1 mt-4"
                >
                  <div className="space-y-2">
                    {/* File Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{file.path}</span>
                        <Badge variant="outline" className="text-xs">
                          {file.language}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyCode(file.content)}
                        data-testid={`button-copy-${file.path.replace(/[^a-zA-Z0-9]/g, '-')}`}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Code Content */}
                    <div className="bg-muted/50 rounded-md p-4 overflow-auto max-h-96">
                      <pre className="text-sm font-mono whitespace-pre-wrap">
                        <code>{file.content}</code>
                      </pre>
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button 
                variant="default" 
                size="sm"
                onClick={handleDownload}
                data-testid="button-download-code"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
              <Button 
                variant="secondary" 
                size="sm"
                onClick={handleRunTests}
                data-testid="button-run-tests"
                className="flex items-center gap-2"
              >
                <Play className="h-4 w-4" />
                Run Tests
              </Button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center">
            <div className="text-muted-foreground">
              <FileCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No code generated yet</p>
              <p className="text-sm">Submit your requirements to start generating code</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}