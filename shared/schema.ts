import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// RPG Project table
export const rpgProjects = pgTable("rpg_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  requirements: text("requirements").notNull(),
  status: text("status").notNull().default("planning"), // planning, generating, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// RPG Node types based on the research paper
export const rpgNodeTypeEnum = z.enum([
  "functionality", // High-level functional capabilities
  "data", // Data loading and processing nodes
  "algorithm", // ML algorithms and core logic
  "evaluation", // Testing and evaluation nodes
  "file", // File-level implementation nodes
  "function", // Function-level implementation nodes
  "class", // Class-level implementation nodes
]);

export const rpgNodes = pgTable("rpg_nodes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  type: text("type").notNull(), // functionality, data, algorithm, evaluation, file, function, class
  name: text("name").notNull(),
  description: text("description"),
  level: integer("level").notNull().default(0), // 0=proposal, 1=implementation
  parentId: varchar("parent_id"), // For hierarchical nodes
  filePath: text("file_path"), // For file nodes
  className: text("class_name"), // For class nodes
  functionName: text("function_name"), // For function nodes
  metadata: jsonb("metadata"), // Additional node-specific data
  isImplemented: boolean("is_implemented").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// RPG Edges for dependency tracking
export const rpgEdgeTypeEnum = z.enum([
  "dependency", // General dependency
  "data_flow", // Data flow between nodes
  "inheritance", // Class inheritance
  "composition", // Component composition
  "calls", // Function calls
  "imports", // Module imports
]);

export const rpgEdges = pgTable("rpg_edges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  sourceId: varchar("source_id").notNull(),
  targetId: varchar("target_id").notNull(),
  type: text("type").notNull(), // dependency, data_flow, inheritance, composition, calls, imports
  metadata: jsonb("metadata"), // Additional edge-specific data
  createdAt: timestamp("created_at").defaultNow(),
});

// Generated files from the RPG
export const generatedFiles = pgTable("generated_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  nodeId: varchar("node_id"), // Associated RPG node if applicable
  filePath: text("file_path").notNull(),
  content: text("content").notNull(),
  language: text("language").notNull(), // python, typescript, etc.
  isTest: boolean("is_test").default(false),
  testsPassing: boolean("tests_passing"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Generation status and progress tracking
export const generationJobs = pgTable("generation_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  status: text("status").notNull().default("pending"), // pending, running, completed, failed
  currentStage: text("current_stage"), // proposal_planning, implementation_planning, code_generation
  progress: integer("progress").default(0), // 0-100
  errorMessage: text("error_message"),
  logs: text("logs").array(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas using drizzle-zod
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertRpgProjectSchema = createInsertSchema(rpgProjects).pick({
  name: true,
  description: true,
  requirements: true,
});

export const insertRpgNodeSchema = createInsertSchema(rpgNodes).pick({
  projectId: true,
  type: true,
  name: true,
  description: true,
  level: true,
  parentId: true,
  filePath: true,
  className: true,
  functionName: true,
  metadata: true,
});

export const insertRpgEdgeSchema = createInsertSchema(rpgEdges).pick({
  projectId: true,
  sourceId: true,
  targetId: true,
  type: true,
  metadata: true,
});

export const insertGeneratedFileSchema = createInsertSchema(generatedFiles).pick({
  projectId: true,
  nodeId: true,
  filePath: true,
  content: true,
  language: true,
  isTest: true,
});

export const insertGenerationJobSchema = createInsertSchema(generationJobs).pick({
  projectId: true,
  currentStage: true,
});

// Additional validation schemas
export const createProjectRequestSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  requirements: z.string().min(10).max(5000),
});

export const generateCodeRequestSchema = z.object({
  aiProvider: z.enum(["openai", "anthropic"]).default("openai"),
  model: z.string().optional(),
});

// Types for TypeScript
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertRpgProject = z.infer<typeof insertRpgProjectSchema>;
export type RpgProject = typeof rpgProjects.$inferSelect;

export type InsertRpgNode = z.infer<typeof insertRpgNodeSchema>;
export type RpgNode = typeof rpgNodes.$inferSelect;

export type InsertRpgEdge = z.infer<typeof insertRpgEdgeSchema>;
export type RpgEdge = typeof rpgEdges.$inferSelect;

export type InsertGeneratedFile = z.infer<typeof insertGeneratedFileSchema>;
export type GeneratedFile = typeof generatedFiles.$inferSelect;

export type InsertGenerationJob = z.infer<typeof insertGenerationJobSchema>;
export type GenerationJob = typeof generationJobs.$inferSelect;

export type CreateProjectRequest = z.infer<typeof createProjectRequestSchema>;
export type GenerateCodeRequest = z.infer<typeof generateCodeRequestSchema>;

export type RpgNodeType = z.infer<typeof rpgNodeTypeEnum>;
export type RpgEdgeType = z.infer<typeof rpgEdgeTypeEnum>;
