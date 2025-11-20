# DXC Account Portfolio Management System

## Overview

The DXC Account Portfolio Management (APM) system is a client account management CMS designed to streamline project document handling and data extraction. The application enables organizations to upload project documents (PWO/spec documents, PCR documents), automatically extract structured data from them, and manage client projects across different organizational roles (CDL, PDL, PMO, Admin).

The system serves as a centralized hub for managing client accounts (starting with HPE), tracking projects, stakeholders, milestones, and employee resources. It features role-based dashboards that provide tailored functionality for different user types, from client delivery organizations to project management offices.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**UI Component Library**: Shadcn/ui (Material Design 3 adaptation) with Radix UI primitives. The design system prioritizes clarity, scannable data presentation, and efficient workflows suitable for information-dense document management.

**Styling**: Tailwind CSS with custom design tokens defined in CSS variables. The system supports light/dark themes with a comprehensive color palette for different UI states (primary, secondary, muted, accent, destructive).

**State Management**: 
- TanStack Query (React Query) for server state and data fetching
- React Context for cross-cutting concerns (authentication, role selection, theming)
- Local component state for UI interactions

**Routing**: Wouter (lightweight client-side routing) with path structure `/dxc-apm/:account/*` supporting multi-account architecture.

**Key Design Decisions**:
- Component-first architecture with reusable UI primitives
- Type-safe components using TypeScript
- Accessibility-first approach using Radix UI primitives
- Mobile-responsive design with Tailwind breakpoints

### Backend Architecture

**Runtime**: Node.js with Express.js server framework

**Language**: TypeScript with ES modules

**API Design**: RESTful API structure with routes organized by resource type:
- `/api/projects/:account` - Project CRUD operations
- `/api/stakeholders/:projectId` - Stakeholder management
- `/api/milestones/:projectId` - Milestone tracking
- `/api/employees` - Employee resource management
- `/api/extraction-rules` - Document parsing rule configuration

**Data Access Layer**: Storage abstraction pattern (`IStorage` interface) enabling swappable implementations and testability. The current implementation uses direct database queries through Drizzle ORM.

**Key Design Decisions**:
- Separation of routing logic from business logic
- Type-safe database schemas using Drizzle and Zod
- Request/response logging middleware for observability
- Raw body preservation for potential webhook integrations

### Data Storage

**Database**: PostgreSQL (via Neon serverless)

**ORM**: Drizzle ORM with schema-first approach

**Schema Design**:
- `users` - Authentication and role management (CDL, PDL, PMO, Admin)
- `projects` - Core project metadata including extracted document data
- `stakeholders` - Project stakeholder relationships
- `milestones` - Project deliverables and payment schedules
- `pcr_documents` - Project Change Request document tracking
- `extraction_rules` - Configurable document parsing rules
- `employees` - Employee resource database (ERP/HRM data)
- `project_resources` - Employee-to-project assignment mapping
- `project_mappings` - Project relationships and hierarchies

**Migration Strategy**: Drizzle Kit for schema migrations with version-controlled migration files in `/migrations` directory.

**Key Design Decisions**:
- UUID primary keys for distributed system readiness
- JSONB columns for flexible array data (requirements, specifications, skills)
- Timestamp tracking for audit trails
- Normalized design with relationship tables for many-to-many associations

### Authentication and Authorization

**Current Implementation**: Simple credential-based authentication stored in local storage (development stage)

**Role-Based Access**: Four distinct roles with different feature access:
- CDL (Client Delivery Org) - Project overview and QBR reporting
- PDL (Project Delivery Org) - Skill analysis and technical documentation
- PMO (Project Management Office) - PCR uploads and schedule revisions
- Admin - Employee data management and system configuration

**Key Design Decisions**:
- Role stored in React Context and local storage for persistence
- Admin authentication separate from role selection
- Future consideration: Replace with proper JWT-based authentication

### Document Processing (Planned Feature)

**Extraction Strategy**: Configurable rule-based parsing using pattern matching:
- Single-line fields (e.g., "PWO Number:", "Client:")
- Multi-line sections (e.g., "## Business Requirements")
- Table data (e.g., stakeholders, milestones)

**Suggested Libraries**: Document mentions python-docx and PyMuPDF, but the Node.js backend suggests consideration of:
- pdf-parse or pdf.js for PDF extraction
- mammoth for DOCX parsing
- Custom regex-based pattern matching for structured data

**Status Tracking**: Projects track `extractionStatus` (pending, completed, error) to monitor document processing progress.

## External Dependencies

### Third-Party Services

**Database**: Neon PostgreSQL serverless database (requires `DATABASE_URL` environment variable)

**Fonts**: Google Fonts CDN for Inter (UI text) and JetBrains Mono (monospace/technical content)

### Key NPM Packages

**UI Framework**:
- `react` & `react-dom` - Core UI library
- `@radix-ui/*` - Accessible component primitives (18+ packages)
- `tailwindcss` - Utility-first CSS framework
- `class-variance-authority` - Type-safe variant management
- `lucide-react` - Icon library

**Data & State**:
- `@tanstack/react-query` - Server state management
- `drizzle-orm` - Type-safe SQL ORM
- `drizzle-zod` - Schema validation
- `zod` - Runtime type validation
- `react-hook-form` & `@hookform/resolvers` - Form state management

**Backend**:
- `express` - Web server framework
- `@neondatabase/serverless` - Neon database client with WebSocket support
- `connect-pg-simple` - PostgreSQL session store
- `ws` - WebSocket client library

**Development**:
- `vite` - Build tool and dev server
- `typescript` - Type system
- `tsx` - TypeScript execution
- `esbuild` - Production bundling

**Build Tooling**:
- Vite plugins for Replit integration (`@replit/vite-plugin-*`)
- PostCSS with Autoprefixer
- Tailwind CSS JIT compiler

### Environment Requirements

- `DATABASE_URL` - PostgreSQL connection string (required)
- `NODE_ENV` - Environment flag (development/production)
- Node.js runtime with ES module support