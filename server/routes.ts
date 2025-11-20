import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { parseProjectDocument } from "./parser";
import { extractTextFromDocument } from "./document-extractor";
import {
  insertProjectSchema,
  insertStakeholderSchema,
  insertMilestoneSchema,
  insertPcrDocumentSchema,
  insertExtractionRuleSchema,
  insertEmployeeSchema,
  insertProjectResourceSchema,
  insertProjectMappingSchema,
} from "@shared/schema";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  // Document parsing endpoint
  app.post("/api/parse-document", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const text = await extractTextFromDocument(req.file);
      res.json({ text });
    } catch (error: any) {
      console.error('Document extraction error:', error);
      res.status(500).json({ 
        error: "Failed to extract text from document",
        details: error.message 
      });
    }
  });

  // Project routes
  app.get("/api/projects/:account", async (req, res) => {
    try {
      const projects = await storage.getProjectsByAccount(req.params.account);
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:account/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const validated = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(validated);
      res.json(project);
    } catch (error) {
      res.status(400).json({ error: "Invalid project data" });
    }
  });

  app.patch("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.updateProject(req.params.id, req.body);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProject(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  app.post("/api/projects/upload", async (req, res) => {
    try {
      const { documentContent, accountName, uploadedBy, documentName } = req.body;
      
      if (!documentContent || !accountName) {
        return res.status(400).json({ error: "Missing required fields: documentContent and accountName are required" });
      }

      const parsed = parseProjectDocument(documentContent, accountName);
      
      const missingFields = [];
      if (!parsed.project.projectName) missingFields.push("Project Name");
      if (!parsed.project.pwoNumber) missingFields.push("PWO Number");
      if (!parsed.project.client) missingFields.push("Client");
      
      if (missingFields.length > 0) {
        return res.status(400).json({ 
          error: `Failed to extract required fields: ${missingFields.join(", ")}`,
          extractedData: {
            projectName: parsed.project.projectName,
            pwoNumber: parsed.project.pwoNumber,
            client: parsed.project.client,
            status: parsed.project.status,
            systemIntegrator: parsed.project.systemIntegrator,
            stakeholdersFound: parsed.stakeholders.length,
            milestonesFound: parsed.milestones.length,
          }
        });
      }

      try {
        const validated = insertProjectSchema.parse({
          ...parsed.project,
          accountName,
          uploadedBy,
          documentName,
          documentType: 'PWO',
        });

        const project = await storage.createProject(validated);

        const createdStakeholders = [];
        for (const stakeholderData of parsed.stakeholders) {
          try {
            const validatedStakeholder = insertStakeholderSchema.parse({
              ...stakeholderData,
              projectId: project.id,
            });
            const stakeholder = await storage.createStakeholder(validatedStakeholder);
            createdStakeholders.push(stakeholder);
          } catch (err) {
            console.warn('Skipped invalid stakeholder:', stakeholderData, err);
          }
        }

        const createdMilestones = [];
        for (const milestoneData of parsed.milestones) {
          try {
            const validatedMilestone = insertMilestoneSchema.parse({
              ...milestoneData,
              projectId: project.id,
            });
            const milestone = await storage.createMilestone(validatedMilestone);
            createdMilestones.push(milestone);
          } catch (err) {
            console.warn('Skipped invalid milestone:', milestoneData, err);
          }
        }

        res.json({ 
          project,
          stakeholdersCount: createdStakeholders.length,
          milestonesCount: createdMilestones.length,
          warnings: {
            stakeholdersSkipped: parsed.stakeholders.length - createdStakeholders.length,
            milestonesSkipped: parsed.milestones.length - createdMilestones.length,
          }
        });
      } catch (validationError: any) {
        return res.status(400).json({ 
          error: "Project validation failed",
          details: validationError.message,
          extractedData: parsed.project,
        });
      }
    } catch (error: any) {
      console.error('Project upload error:', error);
      res.status(500).json({ 
        error: "Failed to upload and parse project document",
        details: error.message 
      });
    }
  });

  // File upload endpoint for projects
  app.post("/api/projects/upload-file", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const { accountName, uploadedBy } = req.body;
      
      if (!accountName) {
        return res.status(400).json({ error: "Missing required field: accountName" });
      }

      const documentContent = await extractTextFromDocument(req.file);
      const documentName = req.file.originalname;

      const parsed = parseProjectDocument(documentContent, accountName);
      
      const missingFields = [];
      if (!parsed.project.projectName) missingFields.push("Project Name");
      if (!parsed.project.pwoNumber) missingFields.push("PWO Number");
      if (!parsed.project.client) missingFields.push("Client");
      
      if (missingFields.length > 0) {
        return res.status(400).json({ 
          error: `Failed to extract required fields: ${missingFields.join(", ")}`,
          extractedData: {
            projectName: parsed.project.projectName,
            pwoNumber: parsed.project.pwoNumber,
            client: parsed.project.client,
            status: parsed.project.status,
            systemIntegrator: parsed.project.systemIntegrator,
            stakeholdersFound: parsed.stakeholders.length,
            milestonesFound: parsed.milestones.length,
          }
        });
      }

      try {
        const validated = insertProjectSchema.parse({
          ...parsed.project,
          accountName,
          uploadedBy,
          documentName,
          documentType: 'PWO',
        });

        const project = await storage.createProject(validated);

        const createdStakeholders = [];
        for (const stakeholderData of parsed.stakeholders) {
          try {
            const validatedStakeholder = insertStakeholderSchema.parse({
              ...stakeholderData,
              projectId: project.id,
            });
            const stakeholder = await storage.createStakeholder(validatedStakeholder);
            createdStakeholders.push(stakeholder);
          } catch (err) {
            console.warn('Skipped invalid stakeholder:', stakeholderData, err);
          }
        }

        const createdMilestones = [];
        for (const milestoneData of parsed.milestones) {
          try {
            const validatedMilestone = insertMilestoneSchema.parse({
              ...milestoneData,
              projectId: project.id,
            });
            const milestone = await storage.createMilestone(validatedMilestone);
            createdMilestones.push(milestone);
          } catch (err) {
            console.warn('Skipped invalid milestone:', milestoneData, err);
          }
        }

        res.json({ 
          project,
          stakeholdersCount: createdStakeholders.length,
          milestonesCount: createdMilestones.length,
          warnings: {
            stakeholdersSkipped: parsed.stakeholders.length - createdStakeholders.length,
            milestonesSkipped: parsed.milestones.length - createdMilestones.length,
          }
        });
      } catch (validationError: any) {
        return res.status(400).json({ 
          error: "Project validation failed",
          details: validationError.message,
          extractedData: parsed.project,
        });
      }
    } catch (error: any) {
      console.error('File upload error:', error);
      res.status(500).json({ 
        error: "Failed to upload and parse project document",
        details: error.message 
      });
    }
  });

  // Stakeholder routes
  app.get("/api/stakeholders/:projectId", async (req, res) => {
    try {
      const stakeholders = await storage.getStakeholdersByProject(req.params.projectId);
      res.json(stakeholders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stakeholders" });
    }
  });

  app.post("/api/stakeholders", async (req, res) => {
    try {
      const validated = insertStakeholderSchema.parse(req.body);
      const stakeholder = await storage.createStakeholder(validated);
      res.json(stakeholder);
    } catch (error) {
      res.status(400).json({ error: "Invalid stakeholder data" });
    }
  });

  // Milestone routes
  app.get("/api/milestones/:projectId", async (req, res) => {
    try {
      const milestones = await storage.getMilestonesByProject(req.params.projectId);
      res.json(milestones);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch milestones" });
    }
  });

  app.post("/api/milestones", async (req, res) => {
    try {
      const validated = insertMilestoneSchema.parse(req.body);
      const milestone = await storage.createMilestone(validated);
      res.json(milestone);
    } catch (error) {
      res.status(400).json({ error: "Invalid milestone data" });
    }
  });

  app.patch("/api/milestones/:id", async (req, res) => {
    try {
      const milestone = await storage.updateMilestone(req.params.id, req.body);
      if (!milestone) {
        return res.status(404).json({ error: "Milestone not found" });
      }
      res.json(milestone);
    } catch (error) {
      res.status(500).json({ error: "Failed to update milestone" });
    }
  });

  // PCR routes
  app.get("/api/pcr/:projectId", async (req, res) => {
    try {
      const pcrs = await storage.getPcrsByProject(req.params.projectId);
      res.json(pcrs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch PCRs" });
    }
  });

  app.post("/api/pcr", async (req, res) => {
    try {
      const validated = insertPcrDocumentSchema.parse(req.body);
      const pcr = await storage.createPcr(validated);
      res.json(pcr);
    } catch (error) {
      res.status(400).json({ error: "Invalid PCR data" });
    }
  });

  // Extraction Rules routes
  app.get("/api/rules/:account", async (req, res) => {
    try {
      const rules = await storage.getRulesByAccount(req.params.account);
      res.json(rules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch extraction rules" });
    }
  });

  app.post("/api/rules", async (req, res) => {
    try {
      const validated = insertExtractionRuleSchema.parse(req.body);
      const rule = await storage.createRule(validated);
      res.json(rule);
    } catch (error) {
      res.status(400).json({ error: "Invalid rule data" });
    }
  });

  app.patch("/api/rules/:id", async (req, res) => {
    try {
      const rule = await storage.updateRule(req.params.id, req.body);
      if (!rule) {
        return res.status(404).json({ error: "Rule not found" });
      }
      res.json(rule);
    } catch (error) {
      res.status(500).json({ error: "Failed to update rule" });
    }
  });

  app.delete("/api/rules/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteRule(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Rule not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete rule" });
    }
  });

  // Employee routes
  app.get("/api/employees", async (req, res) => {
    try {
      const employees = await storage.getAllEmployees();
      res.json(employees);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch employees" });
    }
  });

  app.get("/api/employees/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: "Search query required" });
      }
      const employees = await storage.searchEmployees(query);
      res.json(employees);
    } catch (error) {
      res.status(500).json({ error: "Failed to search employees" });
    }
  });

  app.post("/api/employees", async (req, res) => {
    try {
      const validated = insertEmployeeSchema.parse(req.body);
      // Check for duplicates
      const existing = await storage.getEmployeeByEmployeeId(validated.employeeId);
      if (existing) {
        return res.status(409).json({ error: "Employee ID already exists" });
      }
      const employee = await storage.createEmployee(validated);
      res.json(employee);
    } catch (error) {
      res.status(400).json({ error: "Invalid employee data" });
    }
  });

  app.post("/api/employees/bulk", async (req, res) => {
    try {
      const employeeList = req.body.employees;
      if (!Array.isArray(employeeList)) {
        return res.status(400).json({ error: "Expected array of employees" });
      }
      
      const validEmployees: any[] = [];
      const errors: Array<{ index: number; employeeId?: string; issues: string[] }> = [];
      const seenIds = new Set<string>();
      let skippedDuplicates = 0;
      
      for (let i = 0; i < employeeList.length; i++) {
        const emp = employeeList[i];
        
        // Validate schema
        const validationResult = insertEmployeeSchema.safeParse(emp);
        
        if (!validationResult.success) {
          // Collect validation errors
          const issues = validationResult.error.errors.map(err => 
            `${err.path.join('.')}: ${err.message}`
          );
          errors.push({
            index: i + 1,
            employeeId: emp.employeeId,
            issues
          });
          continue;
        }
        
        // Check for duplicate employee IDs in database
        const existing = await storage.getEmployeeByEmployeeId(emp.employeeId);
        if (existing) {
          errors.push({
            index: i + 1,
            employeeId: emp.employeeId,
            issues: ["Employee ID already exists in database"]
          });
          skippedDuplicates++;
          continue;
        }
        
        // Check for duplicate within this batch
        if (seenIds.has(emp.employeeId)) {
          errors.push({
            index: i + 1,
            employeeId: emp.employeeId,
            issues: ["Duplicate employee ID within upload batch"]
          });
          continue;
        }
        
        seenIds.add(emp.employeeId);
        validEmployees.push(validationResult.data);
      }
      
      // Create valid employees
      const created = validEmployees.length > 0 
        ? await storage.bulkCreateEmployees(validEmployees)
        : [];
      
      res.json({ 
        created: created.length,
        skipped: skippedDuplicates,
        employees: created,
        errors: errors.length > 0 ? errors : undefined
      });
    } catch (error) {
      res.status(400).json({ error: "Failed to create employees" });
    }
  });

  app.patch("/api/employees/:id", async (req, res) => {
    try {
      const employee = await storage.updateEmployee(req.params.id, req.body);
      if (!employee) {
        return res.status(404).json({ error: "Employee not found" });
      }
      res.json(employee);
    } catch (error) {
      res.status(500).json({ error: "Failed to update employee" });
    }
  });

  app.delete("/api/employees/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteEmployee(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Employee not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete employee" });
    }
  });

  // Project Resource routes
  app.get("/api/project-resources/:projectId", async (req, res) => {
    try {
      const resources = await storage.getResourcesByProject(req.params.projectId);
      res.json(resources);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project resources" });
    }
  });

  app.post("/api/project-resources", async (req, res) => {
    try {
      const validated = insertProjectResourceSchema.parse(req.body);
      const resource = await storage.createProjectResource(validated);
      res.json(resource);
    } catch (error) {
      res.status(400).json({ error: "Invalid resource data" });
    }
  });

  app.patch("/api/project-resources/:id", async (req, res) => {
    try {
      const resource = await storage.updateProjectResource(req.params.id, req.body);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(500).json({ error: "Failed to update resource" });
    }
  });

  app.delete("/api/project-resources/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProjectResource(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete resource" });
    }
  });

  // Project Mapping routes
  app.get("/api/project-mapping/:projectId", async (req, res) => {
    try {
      const mapping = await storage.getMappingByProject(req.params.projectId);
      res.json(mapping || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project mapping" });
    }
  });

  app.post("/api/project-mapping", async (req, res) => {
    try {
      const validated = insertProjectMappingSchema.parse(req.body);
      const mapping = await storage.createProjectMapping(validated);
      res.json(mapping);
    } catch (error) {
      res.status(400).json({ error: "Invalid mapping data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
