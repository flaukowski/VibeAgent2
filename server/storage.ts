import { 
  type User, 
  type InsertUser,
  type RpgProject,
  type InsertRpgProject,
  type RpgNode,
  type InsertRpgNode,
  type RpgEdge,
  type InsertRpgEdge,
  type GeneratedFile,
  type InsertGeneratedFile,
  type GenerationJob,
  type InsertGenerationJob
} from "@shared/schema";
import { randomUUID } from "crypto";

// Storage interface for all RPG data structures
export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // RPG Project methods
  createProject(project: InsertRpgProject): Promise<RpgProject>;
  getProject(id: string): Promise<RpgProject | undefined>;
  getAllProjects(): Promise<RpgProject[]>;
  updateProjectStatus(id: string, status: string): Promise<void>;

  // RPG Node methods
  createNode(node: InsertRpgNode): Promise<RpgNode>;
  getNode(id: string): Promise<RpgNode | undefined>;
  getProjectNodes(projectId: string): Promise<RpgNode[]>;
  updateNodeImplementation(id: string, isImplemented: boolean): Promise<void>;
  deleteNode(id: string): Promise<void>;

  // RPG Edge methods
  createEdge(edge: InsertRpgEdge): Promise<RpgEdge>;
  getEdge(id: string): Promise<RpgEdge | undefined>;
  getProjectEdges(projectId: string): Promise<RpgEdge[]>;
  deleteEdge(id: string): Promise<void>;

  // Generated File methods
  createGeneratedFile(file: InsertGeneratedFile): Promise<GeneratedFile>;
  getGeneratedFile(id: string): Promise<GeneratedFile | undefined>;
  getProjectFiles(projectId: string): Promise<GeneratedFile[]>;
  updateFileContent(id: string, content: string): Promise<void>;
  updateFileTestStatus(id: string, testsPassing: boolean): Promise<void>;
  deleteGeneratedFile(id: string): Promise<void>;

  // Generation Job methods
  createGenerationJob(job: InsertGenerationJob): Promise<GenerationJob>;
  getGenerationJob(id: string): Promise<GenerationJob | undefined>;
  getProjectGenerationJob(projectId: string): Promise<GenerationJob | undefined>;
  updateGenerationJobStatus(id: string, status: string, progress?: number, errorMessage?: string): Promise<void>;
  updateGenerationJobStage(id: string, stage: string, progress?: number): Promise<void>;
  addGenerationJobLog(id: string, log: string): Promise<void>;
  completeGenerationJob(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private projects: Map<string, RpgProject>;
  private nodes: Map<string, RpgNode>;
  private edges: Map<string, RpgEdge>;
  private files: Map<string, GeneratedFile>;
  private jobs: Map<string, GenerationJob>;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.nodes = new Map();
    this.edges = new Map();
    this.files = new Map();
    this.jobs = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // RPG Project methods
  async createProject(insertProject: InsertRpgProject): Promise<RpgProject> {
    const id = randomUUID();
    const now = new Date();
    const project: RpgProject = {
      ...insertProject,
      id,
      status: "planning",
      createdAt: now,
      updatedAt: now,
    };
    this.projects.set(id, project);
    return project;
  }

  async getProject(id: string): Promise<RpgProject | undefined> {
    return this.projects.get(id);
  }

  async getAllProjects(): Promise<RpgProject[]> {
    return Array.from(this.projects.values());
  }

  async updateProjectStatus(id: string, status: string): Promise<void> {
    const project = this.projects.get(id);
    if (project) {
      const updated = { ...project, status, updatedAt: new Date() };
      this.projects.set(id, updated);
    }
  }

  // RPG Node methods
  async createNode(insertNode: InsertRpgNode): Promise<RpgNode> {
    const id = randomUUID();
    const node: RpgNode = {
      ...insertNode,
      id,
      isImplemented: false,
      createdAt: new Date(),
    };
    this.nodes.set(id, node);
    return node;
  }

  async getNode(id: string): Promise<RpgNode | undefined> {
    return this.nodes.get(id);
  }

  async getProjectNodes(projectId: string): Promise<RpgNode[]> {
    return Array.from(this.nodes.values()).filter(node => node.projectId === projectId);
  }

  async updateNodeImplementation(id: string, isImplemented: boolean): Promise<void> {
    const node = this.nodes.get(id);
    if (node) {
      const updated = { ...node, isImplemented };
      this.nodes.set(id, updated);
    }
  }

  async deleteNode(id: string): Promise<void> {
    this.nodes.delete(id);
  }

  // RPG Edge methods
  async createEdge(insertEdge: InsertRpgEdge): Promise<RpgEdge> {
    const id = randomUUID();
    const edge: RpgEdge = {
      ...insertEdge,
      id,
      createdAt: new Date(),
    };
    this.edges.set(id, edge);
    return edge;
  }

  async getEdge(id: string): Promise<RpgEdge | undefined> {
    return this.edges.get(id);
  }

  async getProjectEdges(projectId: string): Promise<RpgEdge[]> {
    return Array.from(this.edges.values()).filter(edge => edge.projectId === projectId);
  }

  async deleteEdge(id: string): Promise<void> {
    this.edges.delete(id);
  }

  // Generated File methods
  async createGeneratedFile(insertFile: InsertGeneratedFile): Promise<GeneratedFile> {
    const id = randomUUID();
    const now = new Date();
    const file: GeneratedFile = {
      ...insertFile,
      id,
      isTest: insertFile.isTest || false,
      testsPassing: null,
      createdAt: now,
      updatedAt: now,
    };
    this.files.set(id, file);
    return file;
  }

  async getGeneratedFile(id: string): Promise<GeneratedFile | undefined> {
    return this.files.get(id);
  }

  async getProjectFiles(projectId: string): Promise<GeneratedFile[]> {
    return Array.from(this.files.values()).filter(file => file.projectId === projectId);
  }

  async updateFileContent(id: string, content: string): Promise<void> {
    const file = this.files.get(id);
    if (file) {
      const updated = { ...file, content, updatedAt: new Date() };
      this.files.set(id, updated);
    }
  }

  async updateFileTestStatus(id: string, testsPassing: boolean): Promise<void> {
    const file = this.files.get(id);
    if (file) {
      const updated = { ...file, testsPassing, updatedAt: new Date() };
      this.files.set(id, updated);
    }
  }

  async deleteGeneratedFile(id: string): Promise<void> {
    this.files.delete(id);
  }

  // Generation Job methods
  async createGenerationJob(insertJob: InsertGenerationJob): Promise<GenerationJob> {
    const id = randomUUID();
    const now = new Date();
    const job: GenerationJob = {
      ...insertJob,
      id,
      status: "pending",
      progress: 0,
      errorMessage: null,
      logs: [],
      startedAt: null,
      completedAt: null,
      createdAt: now,
    };
    this.jobs.set(id, job);
    return job;
  }

  async getGenerationJob(id: string): Promise<GenerationJob | undefined> {
    return this.jobs.get(id);
  }

  async getProjectGenerationJob(projectId: string): Promise<GenerationJob | undefined> {
    return Array.from(this.jobs.values()).find(job => job.projectId === projectId);
  }

  async updateGenerationJobStatus(id: string, status: string, progress?: number, errorMessage?: string): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      const updated = { 
        ...job, 
        status,
        ...(progress !== undefined && { progress }),
        ...(errorMessage !== undefined && { errorMessage }),
        ...(status === "running" && !job.startedAt && { startedAt: new Date() }),
      };
      this.jobs.set(id, updated);
    }
  }

  async updateGenerationJobStage(id: string, stage: string, progress?: number): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      const updated = { 
        ...job, 
        currentStage: stage,
        ...(progress !== undefined && { progress }),
      };
      this.jobs.set(id, updated);
    }
  }

  async addGenerationJobLog(id: string, log: string): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      const updated = { 
        ...job, 
        logs: [...(job.logs || []), `${new Date().toISOString()}: ${log}`],
      };
      this.jobs.set(id, updated);
    }
  }

  async completeGenerationJob(id: string): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      const updated = { 
        ...job, 
        status: "completed",
        progress: 100,
        completedAt: new Date(),
      };
      this.jobs.set(id, updated);
    }
  }
}

export const storage = new MemStorage();
