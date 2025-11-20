import {
  users,
  projects,
  stakeholders,
  milestones,
  pcrDocuments,
  extractionRules,
  type User,
  type InsertUser,
  type Project,
  type InsertProject,
  type Stakeholder,
  type InsertStakeholder,
  type Milestone,
  type InsertMilestone,
  type PcrDocument,
  type InsertPcrDocument,
  type ExtractionRule,
  type InsertExtractionRule,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Project methods
  getProject(id: string): Promise<Project | undefined>;
  getProjectsByAccount(accountName: string): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  // Stakeholder methods
  getStakeholdersByProject(projectId: string): Promise<Stakeholder[]>;
  createStakeholder(stakeholder: InsertStakeholder): Promise<Stakeholder>;
  deleteStakeholdersByProject(projectId: string): Promise<void>;

  // Milestone methods
  getMilestonesByProject(projectId: string): Promise<Milestone[]>;
  createMilestone(milestone: InsertMilestone): Promise<Milestone>;
  updateMilestone(id: string, milestone: Partial<Milestone>): Promise<Milestone | undefined>;
  deleteMilestonesByProject(projectId: string): Promise<void>;

  // PCR methods
  getPcrsByProject(projectId: string): Promise<PcrDocument[]>;
  createPcr(pcr: InsertPcrDocument): Promise<PcrDocument>;

  // Extraction Rules methods
  getRulesByAccount(accountName: string): Promise<ExtractionRule[]>;
  createRule(rule: InsertExtractionRule): Promise<ExtractionRule>;
  updateRule(id: string, rule: Partial<ExtractionRule>): Promise<ExtractionRule | undefined>;
  deleteRule(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async getProjectsByAccount(accountName: string): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.accountName, accountName));
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const [updated] = await db
      .update(projects)
      .set(updates)
      .where(eq(projects.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async getStakeholdersByProject(projectId: string): Promise<Stakeholder[]> {
    return await db.select().from(stakeholders).where(eq(stakeholders.projectId, projectId));
  }

  async createStakeholder(insertStakeholder: InsertStakeholder): Promise<Stakeholder> {
    const [stakeholder] = await db.insert(stakeholders).values(insertStakeholder).returning();
    return stakeholder;
  }

  async deleteStakeholdersByProject(projectId: string): Promise<void> {
    await db.delete(stakeholders).where(eq(stakeholders.projectId, projectId));
  }

  async getMilestonesByProject(projectId: string): Promise<Milestone[]> {
    return await db.select().from(milestones).where(eq(milestones.projectId, projectId));
  }

  async createMilestone(insertMilestone: InsertMilestone): Promise<Milestone> {
    const [milestone] = await db.insert(milestones).values(insertMilestone).returning();
    return milestone;
  }

  async updateMilestone(id: string, updates: Partial<Milestone>): Promise<Milestone | undefined> {
    const [updated] = await db
      .update(milestones)
      .set(updates)
      .where(eq(milestones.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteMilestonesByProject(projectId: string): Promise<void> {
    await db.delete(milestones).where(eq(milestones.projectId, projectId));
  }

  async getPcrsByProject(projectId: string): Promise<PcrDocument[]> {
    return await db.select().from(pcrDocuments).where(eq(pcrDocuments.projectId, projectId));
  }

  async createPcr(insertPcr: InsertPcrDocument): Promise<PcrDocument> {
    const [pcr] = await db.insert(pcrDocuments).values(insertPcr).returning();
    return pcr;
  }

  async getRulesByAccount(accountName: string): Promise<ExtractionRule[]> {
    return await db.select().from(extractionRules).where(eq(extractionRules.accountName, accountName));
  }

  async createRule(insertRule: InsertExtractionRule): Promise<ExtractionRule> {
    const [rule] = await db.insert(extractionRules).values(insertRule).returning();
    return rule;
  }

  async updateRule(id: string, updates: Partial<ExtractionRule>): Promise<ExtractionRule | undefined> {
    const [updated] = await db
      .update(extractionRules)
      .set(updates)
      .where(eq(extractionRules.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteRule(id: string): Promise<boolean> {
    const result = await db.delete(extractionRules).where(eq(extractionRules.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }
}

export const storage = new DatabaseStorage();
