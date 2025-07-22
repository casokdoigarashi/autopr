# replit.md

## Overview

This is a full-stack web application for creating press releases using AI assistance. The application is called "ジドリリ" (Jidoriri) and provides an AI-powered platform for generating professional press releases with PDF output capabilities. It features a React frontend with a Node.js/Express backend, using PostgreSQL for data persistence and integrating with AI services for content generation.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack Query (React Query) for server state
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom Japanese-focused design system
- **Build Tool**: Vite with custom configuration for multi-directory setup

### Backend Architecture
- **Runtime**: Node.js with TypeScript (using tsx for development)
- **Framework**: Express.js with middleware for CORS, JSON parsing, and file uploads
- **API Design**: RESTful endpoints for press releases, contact messages, and AI content generation
- **File Handling**: Multer for file uploads with support for images, PDFs, and documents
- **AI Integration**: Google Generative AI (Gemini) for content generation

### Database Architecture
- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM with schema-first approach
- **Schema Location**: Shared schema definition in `/shared/schema.ts`
- **Migration Strategy**: Drizzle Kit for database migrations and schema management

## Key Components

### Data Models
- **Users**: Basic user management with username/password authentication
- **Press Releases**: Comprehensive press release data including content sections, contact info, and file attachments
- **Contact Messages**: Contact form submissions
- **News Articles**: Content management system for news and updates

### AI Content Generation
- **Service Integration**: Google Generative AI (Gemini API)
- **Content Types**: Automated press release content generation based on user inputs
- **Processing Flow**: User provides basic information → AI generates structured content → User can edit and refine

### File Management
- **Upload Support**: Images (JPEG, PNG), PDFs, Word documents, Excel files, and text files
- **Storage Strategy**: Temporary file storage in `/uploads` directory with automatic cleanup
- **Size Limits**: 10MB for paid plans, 5MB for free tier
- **Processing**: File content extraction for AI analysis (Word, Excel, PDF parsing)

### PDF Generation
- **Technology**: Custom PDF generation matching Japanese business standards
- **Features**: Professional formatting, logo support, multi-page layouts
- **Fonts**: Japanese font support for proper character rendering

## Data Flow

1. **User Input**: Forms collect press release information and file uploads
2. **AI Processing**: Optional AI enhancement of content using Gemini API
3. **Data Persistence**: Press release data stored in PostgreSQL via Drizzle ORM
4. **PDF Generation**: On-demand PDF creation with professional formatting
5. **File Management**: Uploaded files processed and temporarily stored
6. **Content Delivery**: Generated content served through Express static middleware

## External Dependencies

### Core Services
- **Database**: Neon PostgreSQL (serverless)
- **AI Service**: Google Generative AI (Gemini)
- **File Processing**: Various libraries for document parsing (mammoth for Word, xlsx for Excel)

### Development Tools
- **Build System**: Vite for frontend, esbuild for backend production builds
- **Type Safety**: TypeScript throughout the stack with shared types
- **Development Server**: Hot reload with Vite middleware integration
- **Error Handling**: Runtime error overlay for development

### UI Components
- **Component Library**: Extensive use of Radix UI primitives
- **Form Handling**: React Hook Form with Zod validation
- **Styling System**: Tailwind CSS with custom design tokens for Japanese business aesthetics

## Deployment Strategy

### Production Build
- **Frontend**: Vite builds to `/dist/public` directory
- **Backend**: esbuild bundles server code to `/dist/index.js`
- **Static Serving**: Express serves built frontend assets in production
- **Deployment Fix**: Custom script copies files from `dist/public` to `dist` for Replit deployment compatibility

### Deployment Process
1. Run `npm run build` to create production assets
2. Run `node scripts/build-for-deployment.js` to prepare files for Replit deployment
3. Deploy using Replit's deployment system

The deployment script (`scripts/build-for-deployment.js`) automatically copies all files from `dist/public` to `dist` directory, resolving the conflict between Vite's output structure and Replit's expected file layout.

### Environment Configuration
- **Development**: Hot reload with Vite middleware
- **Production**: Static file serving with Express
- **Database**: Environment-based DATABASE_URL configuration
- **API Keys**: Environment variables for AI service integration

### Hosting Platform
- **Target**: Replit deployment with autoscale configuration
- **Port Configuration**: Internal port 5000, external port 80
- **Build Process**: NPM scripts for development and production workflows

## Changelog

- June 25, 2025. Initial setup
- July 10, 2025. Added media-specific writing style feature for TV, newspapers, radio, magazines, web, SNS, blogs, industry publications, and general audiences
- July 10, 2025. Added genre conversion feature with 18 specialized categories including News, Business, Technology, Lifestyle, Fashion, Food, Health, Education, Entertainment, Sports, Travel, Art, Family, Interior, Automotive, Pet, Environment, and Finance
- July 11, 2025. Major PDF generation system overhaul: moved to server-side PDF creation with dedicated API endpoint, added professional fonts and templates, enhanced upload system with memory-based handling, expanded contact fields, and reorganized template structure
- July 18, 2025. Fixed critical server startup issues: resolved "Invalid time value" error in PDF generation by adding proper date validation, fixed JSON.parse error in error handling that was causing server crashes
- July 22, 2025. Fixed deployment issue: created `scripts/build-for-deployment.js` to copy files from `dist/public` to `dist` directory, resolving Replit deployment configuration conflict where Vite builds to `dist/public` but deployment expects files directly in `dist`

## User Preferences

Preferred communication style: Simple, everyday language.