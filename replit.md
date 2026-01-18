# CodeDiff Analyzer

## Overview

CodeDiff Analyzer is a web application that compares two code snippets and provides AI-powered analysis including diff visualization, code quality metrics, bug detection, and improvement suggestions. Users paste previous and current versions of code, select a programming language, and receive a comprehensive analysis report powered by OpenAI.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, local React state for UI
- **Styling**: Tailwind CSS with CSS variables for theming, dark mode by default
- **UI Components**: shadcn/ui component library (Radix UI primitives + Tailwind)
- **Animations**: Framer Motion for smooth transitions
- **Code Editing**: react-simple-code-editor with PrismJS syntax highlighting
- **Build Tool**: Vite with path aliases (`@/` for client, `@shared/` for shared code)

### Backend Architecture
- **Runtime**: Node.js with Express 5
- **Language**: TypeScript with ES modules
- **API Design**: REST endpoints with Zod validation schemas shared between client and server
- **AI Integration**: OpenAI API via Replit AI Integrations (environment variables `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`)

### Data Layer
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` - contains analysis request/response schemas and database tables
- **Migrations**: Drizzle Kit (`npm run db:push`)

### Shared Code Pattern
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Zod schemas for validation and TypeScript types
- `routes.ts`: API route definitions with method, path, and schemas

### Key API Endpoint
- `POST /api/analyze`: Accepts previous code, current code, and language. Returns comprehensive analysis including diffs, similarity score, bug detection, code quality metrics, and suggestions.

### Build System
- Development: `tsx` for running TypeScript directly
- Production: Vite builds frontend to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Allowlisted dependencies are bundled to reduce cold start times

## External Dependencies

### AI Services
- **OpenAI API**: Used for code analysis via Replit AI Integrations. Requires `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables.

### Database
- **PostgreSQL**: Primary data store. Requires `DATABASE_URL` environment variable.

### Replit Integrations (Optional)
The codebase includes pre-built integration utilities in `server/replit_integrations/`:
- **Audio**: Voice chat with speech-to-text/text-to-speech (requires ffmpeg)
- **Image**: Image generation via gpt-image-1
- **Chat**: Conversation persistence
- **Batch**: Rate-limited batch processing utilities

These are scaffolded but not actively used in the main application flow.

### Key NPM Packages
- `drizzle-orm` + `drizzle-zod`: Database ORM with Zod schema generation
- `@tanstack/react-query`: Async state management
- `framer-motion`: Animations
- `prismjs` + `react-simple-code-editor`: Code editing with syntax highlighting
- `zod`: Schema validation (shared between client/server)