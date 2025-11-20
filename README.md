# DXC Account Portfolio Management System

A comprehensive client account management CMS for managing project documents, data extraction, employee resources, and project tracking across different organizational roles.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [VSCode Setup](#vscode-setup)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Troubleshooting](#troubleshooting)

## Overview

The DXC Account Portfolio Management system is designed to streamline project document handling and data extraction. It enables organizations to:

- Upload PWO (Project Work Order) and PCR (Project Change Request) documents
- Automatically extract structured data from PDF and Word documents
- Manage client projects, stakeholders, milestones, and employee resources
- Track project resources with automatic employee-to-project matching
- Provide role-based dashboards (CDL, PDL, PMO, Admin)

## Features

- **Document Upload & Parsing**: Upload PDF/Word documents with automatic data extraction
- **Project Management**: Track projects with stakeholders, milestones, and requirements
- **Employee Resource Management**: Manage 60+ employee resources with skills and availability
- **Automatic Resource Matching**: Smart employee-to-project assignment based on skills and capacity
- **Role-Based Access**: Different views for CDL, PDL, PMO, and Admin roles
- **Real-time Updates**: Live data with TanStack Query
- **Modern UI**: Material Design 3 aesthetic with dark mode support

## Prerequisites

Before setting up the project locally, ensure you have the following installed:

### Required Software

1. **Node.js** (v20.x or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify installation: `node --version`

2. **npm** (v10.x or higher)
   - Comes with Node.js
   - Verify installation: `npm --version`

3. **PostgreSQL** (v14 or higher)
   - **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
   - **Mac**: Install via Homebrew: `brew install postgresql@14`
   - **Linux**: `sudo apt-get install postgresql-14`
   - Verify installation: `psql --version`

4. **Git**
   - Download from [git-scm.com](https://git-scm.com/)
   - Verify installation: `git --version`

### Recommended Tools

- **VSCode** - [Download here](https://code.visualstudio.com/)
- **Postman** or **Thunder Client** (VSCode extension) - For API testing

## Installation

### 1. Clone the Repository

```bash
# Clone from GitHub
git clone https://github.com/YOUR_USERNAME/dxc-apm-system.git

# Navigate to project directory
cd dxc-apm-system
```

### 2. Install Dependencies

```bash
# Install all npm packages
npm install
```

This will install all required dependencies including:
- React, TypeScript, Vite (Frontend)
- Express, Drizzle ORM (Backend)
- Shadcn/ui, Tailwind CSS (UI Components)
- pdf-parse, mammoth (Document parsing)

## Database Setup

### 1. Create PostgreSQL Database

**Option A: Using psql (Command Line)**

```bash
# Start PostgreSQL service (if not running)
# Windows: Check Services app
# Mac: brew services start postgresql@14
# Linux: sudo service postgresql start

# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE dxc_apm_dev;

# Create user (optional)
CREATE USER dxc_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE dxc_apm_dev TO dxc_user;

# Exit psql
\q
```

**Option B: Using pgAdmin**

1. Open pgAdmin
2. Right-click on "Databases" → "Create" → "Database"
3. Name: `dxc_apm_dev`
4. Click "Save"

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# Copy the example file
cp .env.example .env
```

Edit `.env` and add your database connection string:

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/dxc_apm_dev
NODE_ENV=development
```

**Connection String Format:**
```
postgresql://[username]:[password]@[host]:[port]/[database_name]
```

### 3. Run Database Migrations

```bash
# Push schema to database (creates all tables)
npm run db:push
```

This will create all necessary tables:
- users
- projects
- stakeholders
- milestones
- pcr_documents
- extraction_rules
- employees
- project_resources
- project_mappings

## Running the Application

### Development Mode

Start the development server (runs both frontend and backend):

```bash
npm run dev
```

The application will be available at:
- **Frontend & Backend**: http://localhost:5000
- The backend API runs on the same port via Vite proxy

### Production Build

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Database Management

```bash
# Push schema changes to database
npm run db:push

# Force push (if schema conflicts)
npm run db:push -- --force

# Type checking
npm run check
```

## VSCode Setup

### Recommended Extensions

Install these VSCode extensions for the best development experience:

1. **ESLint** (`dbaeumer.vscode-eslint`)
2. **Prettier** (`esbenp.prettier-vscode`)
3. **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`)
4. **TypeScript Vue Plugin (Volar)** (`Vue.volar`)
5. **PostCSS Language Support** (`csstools.postcss`)
6. **Thunder Client** (`rangav.vscode-thunder-client`) - API testing

### VSCode Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true
}
```

### Debugging Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Server",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

## Project Structure

```
dxc-apm-system/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   │   └── ui/        # Shadcn components
│   │   ├── pages/         # Route pages
│   │   ├── lib/           # Utilities and configs
│   │   ├── hooks/         # Custom React hooks
│   │   └── App.tsx        # Main app component
│   └── index.html
├── server/                # Backend Express application
│   ├── index.ts          # Server entry point
│   ├── routes.ts         # API routes
│   ├── storage.ts        # Database abstraction layer
│   ├── parser.ts         # Document parsing logic
│   └── document-extractor.ts # PDF/Word extraction
├── shared/               # Shared code between client/server
│   └── schema.ts        # Database schemas (Drizzle + Zod)
├── migrations/          # Database migration files
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── vite.config.ts       # Vite bundler config
├── tailwind.config.ts   # Tailwind CSS config
├── drizzle.config.ts    # Drizzle ORM config
└── .env                 # Environment variables (create this)
```

### Key Files

- **`shared/schema.ts`** - Database schema definitions (single source of truth)
- **`server/storage.ts`** - Database operations interface
- **`server/routes.ts`** - All API endpoints
- **`server/parser.ts`** - Document parsing rules
- **`client/src/App.tsx`** - Route definitions

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/dbname` |
| `NODE_ENV` | Environment mode | `development` or `production` |

Create a `.env` file (see `.env.example` for template).

## Troubleshooting

### Common Issues

#### 1. Port 5000 Already in Use

```bash
# Find process using port 5000
# Windows
netstat -ano | findstr :5000

# Mac/Linux
lsof -i :5000

# Kill the process or change port in server/index.ts
```

#### 2. Database Connection Failed

**Error**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solutions**:
- Ensure PostgreSQL is running
- Check database credentials in `.env`
- Verify database exists: `psql -U postgres -l`

#### 3. Module Not Found Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 4. TypeScript Errors

```bash
# Check types
npm run check

# If errors persist, restart VSCode TypeScript server
# Command Palette (Ctrl+Shift+P) → "TypeScript: Restart TS Server"
```

#### 5. Database Schema Out of Sync

```bash
# Force push latest schema
npm run db:push -- --force
```

#### 6. PDF/Word Extraction Not Working

**Error**: Document parsing fails

**Solutions**:
- Ensure `pdf-parse` and `mammoth` are installed
- Check file format (only .pdf, .doc, .docx supported)
- Verify file is not corrupted

### Getting Help

If you encounter issues:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review error messages in terminal/console
3. Check browser DevTools console for frontend errors
4. Verify all prerequisites are installed correctly

## Development Workflow

1. **Start the development server**: `npm run dev`
2. **Make changes** to code (auto-reloads)
3. **Test your changes** at http://localhost:5000
4. **Check types**: `npm run check`
5. **Update database schema** (if needed): `npm run db:push`

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Wouter (routing)
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL, Drizzle ORM
- **UI**: Shadcn/ui, Radix UI, Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Document Processing**: pdf-parse, mammoth
- **Forms**: React Hook Form, Zod validation

## License

MIT License - see LICENSE file for details
