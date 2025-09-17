# SIS (Store in Store) Inventory Management System - UI Prototype

## Project Overview
A UI prototype for Reliance Brands' Store in Store (SIS) inventory management system, demonstrating the user interface and user experience for managing inventory distribution, sales tracking, financial reconciliation, and partner relationships across multiple international fashion brands.

## Business Model
- **Operating Model**: Planners place inventory at SIS partner stores on credit (Sales or Return - SOR)
- **Partners**: Distributors who keep inventory on credit and pay for sold products
- **Returns**: Unsold products returned according to pre-agreed schedules
- **Revenue Model**: Payment for sold products, returns for unsold inventory

## Current Challenges
1. **Data Standardization**: Inconsistent data formats from SIS partners
2. **Inventory Leakages**: Missing inventory and receivables tracking
3. **Timeliness**: Delayed data leading to working capital loss
4. **Reconciliation**: Month-long manual reconciliation process
5. **Data Sources**: Multiple formats (Email/Excel) causing inefficiencies

## UI Prototype Scope

### Core Interface Modules
1. **Partner Management Dashboard** - SIS partner onboarding, contracts, locations
2. **Inventory Management Interface** - Stock placement, tracking, returns management
3. **Sales Data Management System** - Comprehensive brand planner interface for sales data upload and management
4. **Financial Management Dashboard** - Accounts receivable, outstanding inventory tracking
5. **Reconciliation Interface** - Automated matching and discrepancy identification
6. **Reporting & Analytics Dashboard** - Business intelligence and operational insights

### Sales Data Management System Features
The Sales Data module provides brand planners with a comprehensive interface for managing sales data uploads:

#### Key Features:
- **Brand-Centric View**: Planners see only brands assigned to them
- **Partner & Store Mapping**: Visual representation of SIS partners and their stores for each brand
- **Flexible Upload Levels**: Upload data at partner level (all stores) or individual store level
- **Advanced Validation**: Real-time CSV/Excel validation with detailed error reporting
- **Missing Store Detection**: Identifies stores missing from upload data when uploading for all partners
- **Status Tracking**: Complete upload lifecycle management (pending → validating → validated → confirmed → processing → completed)
- **File Management**: Upload, delete, re-upload capabilities with confirmation workflow
- **Submission Cycles**: Integration with partner-specific submission frequencies (Daily, Weekly, Monthly, Quarterly)

#### User Workflow:
1. **Brand Selection**: Choose from assigned brands
2. **Partner/Store Selection**: Select specific partner or individual store
3. **Upload Configuration**: Choose upload level and planner details
4. **File Upload**: Upload CSV/Excel files with automatic validation
5. **Validation Review**: Review validation results and fix errors if needed
6. **Confirmation**: Confirm validated uploads for processing
7. **Status Monitoring**: Track upload status and manage submissions

#### Data Validation:
- **Required Columns**: Date, Store, Brand, SKU, Quantity, Amount
- **Format Validation**: CSV/Excel format verification
- **Store Coverage**: Missing store detection for complete uploads
- **Data Integrity**: Duplicate detection and data quality checks

### Technical Stack
- **Frontend**: React.js with TypeScript
- **UI Framework**: Material-UI (MUI) or Ant Design
- **State Management**: React Context or Redux Toolkit
- **Data Visualization**: Chart.js or Recharts
- **Mock Data**: JSON files simulating real business data
- **Responsive Design**: Mobile-first approach for field operations

## Project Structure
```
SIS_First_Cut/
├── src/                      # Source code
│   ├── components/           # Reusable UI components
│   ├── pages/                # Main application pages
│   ├── layouts/              # Layout components
│   ├── hooks/                # Custom React hooks
│   ├── utils/                # Utility functions
│   ├── types/                # TypeScript type definitions
│   └── mock-data/            # Mock data for prototyping
├── public/                   # Static assets
├── docs/                     # UI/UX documentation
└── package.json              # Dependencies and scripts
```

## Task Breakdown

### Phase 1: Foundation & Setup
- [ ] Project structure setup
- [ ] UI component library setup
- [ ] Basic routing and navigation
- [ ] Mock data structure

### Phase 2: Core UI Components
- [ ] Partner management interface
- [ ] Inventory management forms
- [ ] Sales data upload interface
- [ ] Financial dashboard components

### Phase 3: Data Visualization
- [ ] Charts and graphs for analytics
- [ ] Data tables with sorting/filtering
- [ ] Dashboard widgets
- [ ] Report generation interface

### Phase 4: User Experience
- [ ] Responsive design implementation
- [ ] Form validation and error handling
- [ ] Loading states and feedback
- [ ] Accessibility improvements

### Phase 5: Prototype Features
- [ ] Interactive mock workflows
- [ ] Sample data scenarios
- [ ] User journey demonstrations
- [ ] Stakeholder presentation materials

## Development Approach
- **UI-First**: Focus on interface design and user experience
- **Prototype-Driven**: Build mock interfaces to demonstrate functionality
- **Iterative Design**: Refine UI based on stakeholder feedback
- **No Backend**: All data interactions simulated with mock data

## Getting Started
1. Clone the repository
2. Install dependencies: `npm install`
3. Start development server: `npm start`
4. Open browser to `http://localhost:3000`

## Next Steps
Awaiting specific UI feature descriptions and requirements from business stakeholders to begin interface development. 