import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  createProjectRequestSchema, 
  generateCodeRequestSchema,
  type RpgProject,
  type RpgNode,
  type RpgEdge,
  type GeneratedFile,
  type GenerationJob
} from "@shared/schema";
import { ZodError } from "zod";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

// Initialize AI clients
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // POST /api/projects - Create new RPG project from requirements
  app.post("/api/projects", async (req, res) => {
    try {
      const projectData = createProjectRequestSchema.parse(req.body);
      const project = await storage.createProject(projectData);
      res.json(project);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid input", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create project" });
      }
    }
  });

  // GET /api/projects - Get all projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to get projects" });
    }
  });

  // GET /api/projects/:id - Get project with RPG graph and generated files
  app.get("/api/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const project = await storage.getProject(id);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      const [nodes, edges, files] = await Promise.all([
        storage.getProjectNodes(id),
        storage.getProjectEdges(id),
        storage.getProjectFiles(id)
      ]);

      res.json({
        project,
        graph: { nodes, edges },
        files
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get project" });
    }
  });

  // POST /api/projects/:id/generate - Start code generation process
  app.post("/api/projects/:id/generate", async (req, res) => {
    try {
      const { id } = req.params;
      const options = generateCodeRequestSchema.parse(req.body);
      
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      // Check if there's already a running job
      const existingJob = await storage.getProjectGenerationJob(id);
      if (existingJob && (existingJob.status === "pending" || existingJob.status === "running")) {
        return res.status(409).json({ 
          message: "Generation already in progress",
          jobId: existingJob.id 
        });
      }

      // Create new generation job
      const job = await storage.createGenerationJob({
        projectId: id,
        currentStage: "proposal_planning"
      });

      // Start the generation process asynchronously
      generateRepository(job.id, project, options).catch(error => {
        console.error("Generation failed:", error);
        storage.updateGenerationJobStatus(job.id, "failed", undefined, error.message);
      });

      res.json({ jobId: job.id, message: "Generation started" });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid input", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to start generation" });
      }
    }
  });

  // GET /api/projects/:id/status - Get generation status
  app.get("/api/projects/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const job = await storage.getProjectGenerationJob(id);
      
      if (!job) {
        return res.status(404).json({ message: "No generation job found" });
      }

      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to get generation status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Core RPG generation logic following ZeroRepo methodology
async function generateRepository(jobId: string, project: RpgProject, options: { aiProvider: "openai" | "anthropic"; model?: string }) {
  try {
    await storage.updateGenerationJobStatus(jobId, "running", 10);
    await storage.addGenerationJobLog(jobId, "Starting repository generation");

    // Stage 1: Proposal-level planning
    await storage.updateGenerationJobStage(jobId, "proposal_planning", 20);
    const functionalityNodes = await proposalLevelPlanning(project, options);
    
    // Store functionality nodes
    for (const nodeData of functionalityNodes) {
      await storage.createNode({
        projectId: project.id,
        type: nodeData.type,
        name: nodeData.name,
        description: nodeData.description,
        level: 0, // proposal level
        metadata: nodeData.metadata
      });
    }

    await storage.addGenerationJobLog(jobId, `Created ${functionalityNodes.length} functionality nodes`);

    // Stage 2: Implementation-level planning
    await storage.updateGenerationJobStage(jobId, "implementation_planning", 50);
    const implementationPlan = await implementationLevelPlanning(project, functionalityNodes, options);
    
    // Store implementation nodes and edges
    for (const nodeData of implementationPlan.nodes) {
      await storage.createNode({
        projectId: project.id,
        type: nodeData.type,
        name: nodeData.name,
        description: nodeData.description,
        level: 1, // implementation level
        parentId: nodeData.parentId,
        filePath: nodeData.filePath,
        className: nodeData.className,
        functionName: nodeData.functionName,
        metadata: nodeData.metadata
      });
    }

    for (const edgeData of implementationPlan.edges) {
      await storage.createEdge({
        projectId: project.id,
        sourceId: edgeData.sourceId,
        targetId: edgeData.targetId,
        type: edgeData.type,
        metadata: edgeData.metadata
      });
    }

    await storage.addGenerationJobLog(jobId, `Created implementation plan with ${implementationPlan.nodes.length} nodes and ${implementationPlan.edges.length} edges`);

    // Stage 3: Graph-guided code generation
    await storage.updateGenerationJobStage(jobId, "code_generation", 70);
    const generatedFiles = await graphGuidedCodeGeneration(project, implementationPlan, options);
    
    // Store generated files
    for (const fileData of generatedFiles) {
      await storage.createGeneratedFile({
        projectId: project.id,
        nodeId: fileData.nodeId,
        filePath: fileData.filePath,
        content: fileData.content,
        language: fileData.language,
        isTest: fileData.isTest
      });
    }

    await storage.addGenerationJobLog(jobId, `Generated ${generatedFiles.length} files`);

    // Complete the job
    await storage.updateProjectStatus(project.id, "completed");
    await storage.completeGenerationJob(jobId);
    await storage.addGenerationJobLog(jobId, "Repository generation completed successfully");

  } catch (error) {
    await storage.updateGenerationJobStatus(jobId, "failed", undefined, error instanceof Error ? error.message : "Unknown error");
    await storage.addGenerationJobLog(jobId, `Generation failed: ${error}`);
    throw error;
  }
}

// Stage 1: Proposal-level planning using AI to break down requirements into functionality nodes
async function proposalLevelPlanning(project: RpgProject, options: { aiProvider: "openai" | "anthropic"; model?: string }) {
  const prompt = `You are an expert software architect. Given the following project requirements, break them down into functional components following the Repository Planning Graph (RPG) methodology.

Project: ${project.name}
Description: ${project.description}
Requirements: ${project.requirements}

Create a list of high-level functionality nodes that capture the core capabilities needed. Each node should represent a distinct functional area (like data loading, algorithms, evaluation, etc.).

Return a JSON array of nodes with this structure:
[
  {
    "type": "functionality|data|algorithm|evaluation",
    "name": "descriptive name",
    "description": "what this component does",
    "metadata": {
      "dependencies": ["list of other node names this depends on"],
      "complexity": "low|medium|high",
      "priority": "high|medium|low"
    }
  }
]

Focus on creating 3-8 well-scoped nodes that together fulfill the requirements.`;

  let response: string;
  
  if (options.aiProvider === "anthropic") {
    const completion = await anthropic.messages.create({
      model: options.model || "claude-3-5-sonnet-20241022",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }]
    });
    response = completion.content[0].type === "text" ? completion.content[0].text : "";
  } else {
    const completion = await openai.chat.completions.create({
      model: options.model || "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 2000
    });
    response = completion.choices[0]?.message?.content || "";
  }

  // Extract JSON from response
  const jsonMatch = response.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error("Failed to parse functionality nodes from AI response");
  }

  return JSON.parse(jsonMatch[0]);
}

// Stage 2: Implementation-level planning to expand functionality into file structures and dependencies
async function implementationLevelPlanning(project: RpgProject, functionalityNodes: any[], options: { aiProvider: "openai" | "anthropic"; model?: string }) {
  const prompt = `You are an expert software engineer. Given these functionality nodes from proposal-level planning, create a detailed implementation plan with file structures, classes, functions, and dependencies.

Project: ${project.name}
Functionality Nodes: ${JSON.stringify(functionalityNodes, null, 2)}

Create a detailed implementation plan following the Repository Planning Graph methodology. Return a JSON object with:

{
  "nodes": [
    {
      "type": "file|class|function",
      "name": "specific name",
      "description": "implementation details",
      "parentId": "functionality node name this implements",
      "filePath": "path/to/file.py or path/to/file.js",
      "className": "ClassName (if type=class)",
      "functionName": "functionName (if type=function)",
      "metadata": {
        "imports": ["list of modules/files to import"],
        "exports": ["list of items this exports"],
        "interfaces": ["list of interfaces this implements"],
        "testable": true/false
      }
    }
  ],
  "edges": [
    {
      "sourceId": "source node name",
      "targetId": "target node name", 
      "type": "dependency|data_flow|inheritance|composition|calls|imports",
      "metadata": {
        "description": "what this relationship represents"
      }
    }
  ]
}

Create a realistic file structure with proper separation of concerns, following best practices for the chosen language/framework.`;

  let response: string;
  
  if (options.aiProvider === "anthropic") {
    const completion = await anthropic.messages.create({
      model: options.model || "claude-3-5-sonnet-20241022",
      max_tokens: 4000,
      messages: [{ role: "user", content: prompt }]
    });
    response = completion.content[0].type === "text" ? completion.content[0].text : "";
  } else {
    const completion = await openai.chat.completions.create({
      model: options.model || "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 4000
    });
    response = completion.choices[0]?.message?.content || "";
  }

  // Extract JSON from response
  const jsonMatch = response.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse implementation plan from AI response");
  }

  return JSON.parse(jsonMatch[0]);
}

// Stage 3: Graph-guided code generation using the implementation plan
async function graphGuidedCodeGeneration(project: RpgProject, implementationPlan: any, options: { aiProvider: "openai" | "anthropic"; model?: string }) {
  const generatedFiles = [];

  // Generate files in topological order based on dependencies
  const fileNodes = implementationPlan.nodes.filter((node: any) => node.type === "file");
  
  for (const fileNode of fileNodes) {
    const prompt = `You are an expert programmer. Generate complete, production-ready code for this file based on the implementation plan.

Project: ${project.name}
File: ${fileNode.filePath}
Description: ${fileNode.description}
Metadata: ${JSON.stringify(fileNode.metadata, null, 2)}

Implementation Context:
${JSON.stringify(implementationPlan, null, 2)}

Generate complete, working code that:
1. Implements all required functionality
2. Includes proper imports/exports
3. Has comprehensive error handling
4. Includes docstrings/comments
5. Follows best practices for the language
6. Is production-ready

Return only the code content, no explanations or markdown formatting.`;

    let response: string;
    
    if (options.aiProvider === "anthropic") {
      const completion = await anthropic.messages.create({
        model: options.model || "claude-3-5-sonnet-20241022",
        max_tokens: 4000,
        messages: [{ role: "user", content: prompt }]
      });
      response = completion.content[0].type === "text" ? completion.content[0].text : "";
    } else {
      const completion = await openai.chat.completions.create({
        model: options.model || "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 4000
      });
      response = completion.choices[0]?.message?.content || "";
    }

    // Determine language from file extension
    const language = fileNode.filePath.endsWith('.py') ? 'python' :
                    fileNode.filePath.endsWith('.js') || fileNode.filePath.endsWith('.ts') ? 'typescript' :
                    fileNode.filePath.endsWith('.java') ? 'java' :
                    'text';

    generatedFiles.push({
      nodeId: fileNode.name,
      filePath: fileNode.filePath,
      content: response.trim(),
      language,
      isTest: fileNode.filePath.includes('test') || fileNode.filePath.includes('spec')
    });

    // Generate test file if the file is testable
    if (fileNode.metadata?.testable) {
      const testFilePath = fileNode.filePath.replace(/\.([^.]+)$/, '.test.$1');
      
      const testPrompt = `Generate comprehensive unit tests for the following code:

File: ${fileNode.filePath}
Code:
${response}

Create thorough test cases that:
1. Test all public methods/functions
2. Include edge cases and error conditions
3. Use appropriate testing framework
4. Have good test coverage
5. Are production-ready

Return only the test code, no explanations or markdown formatting.`;

      let testResponse: string;
      
      if (options.aiProvider === "anthropic") {
        const testCompletion = await anthropic.messages.create({
          model: options.model || "claude-3-5-sonnet-20241022",
          max_tokens: 3000,
          messages: [{ role: "user", content: testPrompt }]
        });
        testResponse = testCompletion.content[0].type === "text" ? testCompletion.content[0].text : "";
      } else {
        const testCompletion = await openai.chat.completions.create({
          model: options.model || "gpt-4o",
          messages: [{ role: "user", content: testPrompt }],
          max_tokens: 3000
        });
        testResponse = testCompletion.choices[0]?.message?.content || "";
      }

      generatedFiles.push({
        nodeId: fileNode.name + '_test',
        filePath: testFilePath,
        content: testResponse.trim(),
        language,
        isTest: true
      });
    }
  }

  return generatedFiles;
}
