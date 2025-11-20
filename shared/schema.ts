import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("cdl"),
  accountName: text("account_name").notNull().default("hpe"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountName: text("account_name").notNull(),
  projectName: text("project_name").notNull(),
  pwoNumber: text("pwo_number").notNull(),
  client: text("client").notNull(),
  systemIntegrator: text("system_integrator"),
  status: text("status").notNull().default("pending"),
  plannedStartDate: text("planned_start_date"),
  plannedEndDate: text("planned_end_date"),
  plannedDuration: text("planned_duration"),
  budget: text("budget"),
  businessRequirements: text("business_requirements").array(),
  functionalSpecs: text("functional_specs").array(),
  technicalSpecs: text("technical_specs").array(),
  extractionStatus: text("extraction_status").notNull().default("pending"),
  uploadedBy: varchar("uploaded_by"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  documentName: text("document_name"),
  documentType: text("document_type"),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  uploadedAt: true,
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;

export const stakeholders = pgTable("stakeholders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  org: text("org").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  email: text("email").notNull(),
});

export const insertStakeholderSchema = createInsertSchema(stakeholders).omit({
  id: true,
});

export type InsertStakeholder = z.infer<typeof insertStakeholderSchema>;
export type Stakeholder = typeof stakeholders.$inferSelect;

export const milestones = pgTable("milestones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  milestone: text("milestone").notNull(),
  plannedDate: text("planned_date").notNull(),
  acceptanceCriteria: text("acceptance_criteria").notNull(),
  owner: text("owner").notNull(),
  paymentPercent: integer("payment_percent").notNull(),
  amount: text("amount").notNull(),
  status: text("status").notNull().default("pending"),
});

export const insertMilestoneSchema = createInsertSchema(milestones).omit({
  id: true,
});

export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;
export type Milestone = typeof milestones.$inferSelect;

export const pcrDocuments = pgTable("pcr_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  pcrNumber: text("pcr_number").notNull(),
  uploadedBy: varchar("uploaded_by").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  documentName: text("document_name").notNull(),
  changes: jsonb("changes"),
  status: text("status").notNull().default("pending"),
});

export const insertPcrDocumentSchema = createInsertSchema(pcrDocuments).omit({
  id: true,
  uploadedAt: true,
});

export type InsertPcrDocument = z.infer<typeof insertPcrDocumentSchema>;
export type PcrDocument = typeof pcrDocuments.$inferSelect;

export const extractionRules = pgTable("extraction_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountName: text("account_name").notNull(),
  fieldName: text("field_name").notNull(),
  valueType: text("value_type").notNull(),
  pattern: text("pattern").notNull(),
});

export const insertExtractionRuleSchema = createInsertSchema(extractionRules).omit({
  id: true,
});

export type InsertExtractionRule = z.infer<typeof insertExtractionRuleSchema>;
export type ExtractionRule = typeof extractionRules.$inferSelect;

export const roleTypes = ["cdl", "pdl", "pmo"] as const;
export type RoleType = typeof roleTypes[number];

export const projectStatusTypes = ["pending", "yet-to-start", "started", "in-progress", "completed"] as const;
export type ProjectStatusType = typeof projectStatusTypes[number];

export const milestoneStatusTypes = ["pending", "in-progress", "completed"] as const;
export type MilestoneStatusType = typeof milestoneStatusTypes[number];
