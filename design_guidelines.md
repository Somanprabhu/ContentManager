# Design Guidelines: Client Account Management CMS

## Design Approach
**System Selected:** Material Design 3 (adapted for productivity)
**Rationale:** Information-dense document management application requiring clear data hierarchy, robust table components, and efficient workflows. Material's elevation system and structured components excel at organizing complex data views.

**Key Principles:**
- Clarity over decoration
- Scannable data presentation
- Efficient multi-step workflows
- Purposeful use of space for data density

## Typography System
**Families:** 
- Primary: Inter (via Google Fonts) - UI elements, body text
- Mono: JetBrains Mono - code snippets, technical identifiers

**Scale:**
- Display (project titles): text-3xl font-bold
- Headings: text-2xl font-semibold, text-xl font-semibold
- Subheadings: text-lg font-medium
- Body: text-base, text-sm
- Caption/meta: text-xs font-medium uppercase tracking-wide

## Layout System
**Spacing Primitives:** Tailwind units 2, 4, 6, 8, 12, 16
- Component padding: p-4, p-6, p-8
- Section gaps: gap-6, gap-8
- Stack spacing: space-y-4, space-y-6
- Card padding: p-6

**Grid Structure:**
- Dashboard: 12-column grid (grid-cols-12)
- Document cards: 3-column on desktop (lg:grid-cols-3), 1-column mobile
- Detail sections: 2-column split where appropriate (md:grid-cols-2)

## Component Library

### Navigation
**Top App Bar:**
- Fixed header with logo, app name, global search, user menu
- Height: h-16
- Shadow: shadow-sm elevation

**Sidebar (Dashboard):**
- Fixed left navigation (w-64)
- Sections: All Projects, Recent, Archived, Settings
- Active state indication with subtle background fill

### Upload Interface
**Drag-and-Drop Zone:**
- Large centered area (min-h-64) with dashed border (border-2 border-dashed)
- Upload icon (from Material Icons) centered above text
- States: Default, Hover (background change), Active (dragging), Uploading (progress indicator)
- Supported formats badge below

### Data Display

**Document Cards:**
- Elevated surface (shadow-md, rounded-lg)
- Compact header: Document name + type badge
- Key metadata grid: 2 columns of key-value pairs
- Footer: Upload date, status chip, actions menu
- Hover: subtle shadow increase (shadow-lg)

**Tables (Stakeholders, Milestones):**
- Full-width with horizontal scroll on mobile
- Sticky header row
- Alternating row backgrounds for scannability
- Right-aligned numeric columns
- Sort indicators in headers
- Row hover state

**Extraction Preview:**
- Split view: Document preview (60%) | Extracted fields (40%)
- Field cards with label above, editable value, validation indicator
- Section headers to group related fields
- "Confidence score" indicator per field (optional based on extraction logic)

### Forms & Inputs
**Configuration Rules Editor:**
- Two-column layout: Rule list (left) | Editor (right)
- Rule card: Key field name, value type selector, extraction pattern
- Add/remove rule buttons
- Validation feedback inline

**Standard Inputs:**
- Outlined style (border with focus ring)
- Label above field
- Helper text below when needed
- Error states with red accent and icon

### Buttons & Actions
**Primary Actions:** Solid fill, rounded-lg, px-6 py-2.5, font-medium
**Secondary Actions:** Outlined, same dimensions
**Icon Buttons:** Circular (w-10 h-10), icon centered
**FAB (Upload):** Fixed bottom-right, rounded-full, shadow-lg, w-14 h-14

### Status & Feedback
**Status Chips:** 
- Rounded-full, px-3 py-1, text-xs font-medium
- States: Active, Pending, Completed, Error (semantic colors assigned later)

**Progress Indicators:**
- Linear (document upload): Indeterminate or determinate bar
- Circular (parsing): Center of upload zone during processing

**Toasts:** Top-right, shadow-lg, slide-in animation, auto-dismiss after 5s

### Data Organization

**Project Detail View:**
- Breadcrumb navigation at top
- Hero section: Project name (text-3xl), metadata grid (4 columns: PWO, Client, Status, Dates)
- Tabbed interface for sections: Overview, Requirements, Stakeholders, Milestones, Documents
- Each tab content uses consistent card-based layout with section headers

**Search & Filters:**
- Search bar in app header (w-96, rounded-full)
- Filter panel (collapsible sidebar): Checkboxes for status, date range picker, client dropdown

## Icons
**Library:** Material Icons (via CDN)
- Navigation: dashboard, upload_file, folder, settings, search
- Actions: edit, delete, download, more_vert
- Status: check_circle, warning, error, pending
- Documents: description, picture_as_pdf, insert_drive_file

## Responsive Behavior
**Breakpoints:**
- Mobile (<768px): Single column, collapsible sidebar becomes drawer
- Tablet (768-1024px): 2-column grids reduce to 1-2 columns
- Desktop (>1024px): Full 3-column layouts, persistent sidebar

**Mobile Adaptations:**
- App bar: Hamburger menu replaces full nav
- Tables: Horizontal scroll in container with shadows indicating overflow
- Cards: Full-width stacking
- Upload zone: Reduces to min-h-48

## Animation
**Subtle Transitions Only:**
- Hover states: 150ms ease-in-out
- Drawer/modal: 250ms slide/fade
- No scroll-triggered or decorative animations
- Focus on instant feedback for user actions

This design system prioritizes information architecture and data accessibility, ensuring users can efficiently upload, parse, review, and manage client documents with minimal cognitive overhead.