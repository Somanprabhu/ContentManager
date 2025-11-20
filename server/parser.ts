import type { InsertProject, InsertStakeholder, InsertMilestone } from "@shared/schema";

interface ParsedDocument {
  project: Partial<InsertProject>;
  stakeholders: Partial<InsertStakeholder>[];
  milestones: Partial<InsertMilestone>[];
}

export function parseProjectDocument(content: string, accountName: string): ParsedDocument {
  const lines = content.split('\n');
  
  const project: Partial<InsertProject> = {
    accountName,
    extractionStatus: 'completed',
  };
  
  const stakeholders: Partial<InsertStakeholder>[] = [];
  const milestones: Partial<InsertMilestone>[] = [];

  let currentSection = '';
  let sectionContent: string[] = [];
  let inStakeholdersTable = false;
  let inMilestonesTable = false;
  let foundFirstLine = false;
  let tableBuffer: string[] = [];
  let skipNextLines = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (skipNextLines > 0) {
      skipNextLines--;
      continue;
    }
    
    if (!foundFirstLine && line && !project.projectName) {
      foundFirstLine = true;
      if (!line.includes(':') && !line.startsWith('##')) {
        project.projectName = line;
      }
    }
    
    if (line.startsWith('# ') && !project.projectName) {
      project.projectName = line.replace(/^#\s*/, '').trim();
    }
    else if (line.startsWith('PWO Number:')) {
      project.pwoNumber = line.replace('PWO Number:', '').trim();
    }
    else if (line.startsWith('Client:')) {
      project.client = line.replace('Client:', '').trim();
    }
    else if (line.startsWith('System Integrator(s):')) {
      project.systemIntegrator = line.replace('System Integrator(s):', '').trim();
    }
    else if (line.startsWith('Project Status:')) {
      const status = line.replace('Project Status:', '').trim().toLowerCase();
      project.status = status as any;
    }
    else if (line.startsWith('Planned Start Date:')) {
      project.plannedStartDate = line.replace('Planned Start Date:', '').trim();
    }
    else if (line.startsWith('Planned End Date:')) {
      project.plannedEndDate = line.replace('Planned End Date:', '').trim();
    }
    else if (line.startsWith('Planned Duration:')) {
      project.plannedDuration = line.replace('Planned Duration:', '').trim();
    }
    else if (line.startsWith('Estimated Budget:')) {
      project.budget = line.replace('Estimated Budget:', '').trim();
    }
    else if (line.match(/^(##\s*)?Stakeholders/i)) {
      if (currentSection && sectionContent.length > 0) {
        saveSection(currentSection, sectionContent, project);
      }
      currentSection = 'stakeholders';
      sectionContent = [];
      inStakeholdersTable = true;
      inMilestonesTable = false;
      tableBuffer = [];
      skipNextLines = 0;
    }
    else if (line.match(/^(##\s*)?Business Requirements/i)) {
      if (currentSection && sectionContent.length > 0) {
        saveSection(currentSection, sectionContent, project);
      }
      currentSection = 'businessRequirements';
      sectionContent = [];
      tableBuffer = [];
      inStakeholdersTable = false;
      inMilestonesTable = false;
    }
    else if (line.match(/^(##\s*)?Functional Specifications/i)) {
      if (currentSection && sectionContent.length > 0) {
        saveSection(currentSection, sectionContent, project);
      }
      currentSection = 'functionalSpecs';
      sectionContent = [];
      inStakeholdersTable = false;
      inMilestonesTable = false;
    }
    else if (line.match(/^(##\s*)?Non-Functional Specifications/i)) {
      if (currentSection && sectionContent.length > 0) {
        saveSection(currentSection, sectionContent, project);
      }
      currentSection = 'nonFunctionalSpecs';
      sectionContent = [];
      inStakeholdersTable = false;
      inMilestonesTable = false;
    }
    else if (line.match(/^(##\s*)?Technical Specifications/i)) {
      if (currentSection && sectionContent.length > 0) {
        saveSection(currentSection, sectionContent, project);
      }
      currentSection = 'technicalSpecs';
      sectionContent = [];
      inStakeholdersTable = false;
      inMilestonesTable = false;
    }
    else if (line.match(/^(##\s*)?Out of Scope/i)) {
      if (currentSection && sectionContent.length > 0) {
        saveSection(currentSection, sectionContent, project);
      }
      currentSection = 'outOfScope';
      sectionContent = [];
      inStakeholdersTable = false;
      inMilestonesTable = false;
    }
    else if (line.match(/^(##\s*)?Assumptions/i)) {
      if (currentSection && sectionContent.length > 0) {
        saveSection(currentSection, sectionContent, project);
      }
      currentSection = 'assumptions';
      sectionContent = [];
      inStakeholdersTable = false;
      inMilestonesTable = false;
    }
    else if (line.match(/^(##\s*)?Milestones/i)) {
      if (currentSection && sectionContent.length > 0) {
        saveSection(currentSection, sectionContent, project);
      }
      currentSection = 'milestones';
      sectionContent = [];
      inStakeholdersTable = false;
      inMilestonesTable = true;
      tableBuffer = [];
      skipNextLines = 0;
    }
    else if (line.startsWith('##')) {
      if (currentSection && sectionContent.length > 0) {
        saveSection(currentSection, sectionContent, project);
      }
      currentSection = '';
      sectionContent = [];
      inStakeholdersTable = false;
      inMilestonesTable = false;
    }
    else if (line.length > 0) {
      if (inStakeholdersTable) {
        if (line.toLowerCase().startsWith('note:') || line.toLowerCase().includes('uat is owned')) {
          continue;
        }
        const isHeader = line.toLowerCase() === 'org' || 
                        line.toLowerCase() === 'name' || 
                        line.toLowerCase() === 'role' || 
                        line.toLowerCase() === 'email';
        if (isHeader) {
          continue;
        }
        if (line.includes('|')) {
          const stakeholder = parseStakeholderRow(line);
          if (stakeholder) {
            stakeholders.push(stakeholder);
          }
        } else {
          tableBuffer.push(line);
          if (tableBuffer.length === 4) {
            const stakeholder = parseStakeholderFromLines(tableBuffer);
            if (stakeholder) {
              stakeholders.push(stakeholder);
            }
            tableBuffer = [];
          }
        }
      }
      else if (inMilestonesTable) {
        if (line.toLowerCase().startsWith('note:')) {
          continue;
        }
        const isHeader = line.toLowerCase() === 'milestone' || 
                        line.toLowerCase() === 'planned date' || 
                        line.toLowerCase() === 'acceptance criteria' || 
                        line.toLowerCase() === 'owner' || 
                        line.toLowerCase() === 'payment %' || 
                        line.toLowerCase() === 'amount';
        if (isHeader) {
          continue;
        }
        if (line.includes('|')) {
          const milestone = parseMilestoneRow(line);
          if (milestone) {
            milestones.push(milestone);
          }
        } else {
          tableBuffer.push(line);
          if (tableBuffer.length === 6) {
            const milestone = parseMilestoneFromLines(tableBuffer);
            if (milestone) {
              milestones.push(milestone);
            }
            tableBuffer = [];
          }
        }
      }
      else if (currentSection && !line.startsWith('|')) {
        sectionContent.push(line);
      }
    }
  }

  if (currentSection && sectionContent.length > 0) {
    saveSection(currentSection, sectionContent, project);
  }

  return { project, stakeholders, milestones };
}

function saveSection(section: string, content: string[], project: Partial<InsertProject>) {
  const cleanContent = content
    .map(line => line.replace(/^[-*]\s*/, '').trim())
    .filter(line => line.length > 0 && !line.startsWith('|'));

  if (cleanContent.length === 0) return;

  switch (section) {
    case 'businessRequirements':
      project.businessRequirements = cleanContent;
      break;
    case 'functionalSpecs':
      project.functionalSpecs = cleanContent;
      break;
    case 'nonFunctionalSpecs':
      project.nonFunctionalSpecs = cleanContent;
      break;
    case 'technicalSpecs':
      project.technicalSpecs = cleanContent;
      break;
    case 'outOfScope':
      project.outOfScope = cleanContent;
      break;
    case 'assumptions':
      project.assumptions = cleanContent;
      break;
  }
}

function parseStakeholderFromLines(lines: string[]): Partial<InsertStakeholder> | null {
  if (lines.length < 4) return null;
  
  const [org, name, role, email] = lines.map(l => l.trim());
  
  if (!email || !email.includes('@')) {
    return null;
  }
  
  if (org.toLowerCase().includes('org') || name.toLowerCase().includes('name')) {
    return null;
  }

  return { org, name, role, email };
}

function parseStakeholderRow(line: string): Partial<InsertStakeholder> | null {
  const parts = line.split('|').map(p => p.trim()).filter(p => p.length > 0);
  
  if (parts.length < 4) return null;
  
  const firstCol = parts[0].toLowerCase();
  if (firstCol.includes('org') || firstCol.includes('---') || firstCol === '') {
    return null;
  }

  const email = parts[3];
  if (!email || !email.includes('@')) {
    return null;
  }

  return {
    org: parts[0],
    name: parts[1],
    role: parts[2],
    email: parts[3],
  };
}

function parseMilestoneFromLines(lines: string[]): Partial<InsertMilestone> | null {
  if (lines.length < 6) return null;
  
  const [milestone, plannedDate, acceptanceCriteria, owner, paymentPercentStr, amount] = lines.map(l => l.trim());
  
  if (milestone.toLowerCase().includes('milestone') || plannedDate.toLowerCase().includes('date')) {
    return null;
  }
  
  const paymentPercent = parseInt(paymentPercentStr.replace('%', '').trim()) || 0;
  
  if (!milestone || !plannedDate || !acceptanceCriteria || !owner || !amount) {
    return null;
  }

  return {
    milestone,
    plannedDate,
    acceptanceCriteria,
    owner,
    paymentPercent,
    amount,
    status: 'pending',
  };
}

function parseMilestoneRow(line: string): Partial<InsertMilestone> | null {
  const parts = line.split('|').map(p => p.trim()).filter(p => p.length > 0);
  
  if (parts.length < 6) return null;
  
  const firstCol = parts[0].toLowerCase();
  if (firstCol.includes('milestone') || firstCol.includes('---') || firstCol === '') {
    return null;
  }

  const paymentPercent = parseInt(parts[4].replace('%', '').trim()) || 0;
  
  if (!parts[0] || !parts[1] || !parts[2] || !parts[3] || !parts[5]) {
    return null;
  }

  return {
    milestone: parts[0],
    plannedDate: parts[1],
    acceptanceCriteria: parts[2],
    owner: parts[3],
    paymentPercent,
    amount: parts[5],
    status: 'pending',
  };
}
