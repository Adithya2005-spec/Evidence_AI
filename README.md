# Evidence Intelligence System

A cinematic neon-noir AI-powered investigation platform with Firebase Authentication, case management, evidence analysis, and intelligent case matching.

## Features

### Core Functionality

**User Authentication**
- Manus OAuth integration for secure login/logout
- Protected routes and role-based access control
- User profile management

**Case Management**
- Create, view, update, and close investigation cases
- Case status tracking (open, active, closed, archived)
- Priority levels and location tracking
- Tag-based organization and categorization

**Evidence Management**
- Upload and store evidence items (images, documents, videos, audio, notes)
- S3-backed secure file storage with signed URLs
- Evidence categorization and tagging
- Critical evidence flagging
- Chronological timeline view

**AI-Powered Analysis**
- LLM-based evidence analysis using Claude/GPT
- Multiple analysis types: summary, extraction, classification, similarity
- Confidence scoring and high-priority flagging
- Automated insights generation

**Case Matching Engine**
- Intelligent pattern recognition across cases
- Tag-based and keyword similarity matching
- Match scoring algorithm (0-100%)
- Related case suggestions

**Dashboard & Analytics**
- Real-time statistics (total cases, evidence items, pending analysis)
- Recent activity tracking
- Quick action shortcuts
- Role-based visibility

**Notifications**
- Owner notifications for new cases
- Critical evidence alerts
- High-priority analysis completion alerts
- Email-based notification delivery

### Design

**Neon-Noir Aesthetic**
- Deep midnight navy background (#0F172A)
- Hot pink primary accent (#EC4899) with electric blue glow
- Cyan secondary accent (#22D3EE)
- Custom typography: Orbitron (headlines), Space Mono (body)
- Animated neon glow effects and pulsating text
- Glass-morphism UI elements
- Smooth fade and slide animations

## Tech Stack

**Frontend**
- React 19 with TypeScript
- Tailwind CSS 4 for styling
- Framer Motion for animations
- shadcn/ui components
- tRPC for type-safe API calls

**Backend**
- Express.js 4 server
- tRPC 11 for RPC procedures
- Manus OAuth authentication
- LLM integration (Claude/GPT via Manus built-in API)

**Database**
- MySQL/TiDB database
- Drizzle ORM for type-safe queries
- Schema migrations with Drizzle Kit

**File Storage**
- S3-backed file storage
- Signed URLs for secure file access
- File metadata stored in database

**Infrastructure**
- Node.js runtime
- Vite for frontend bundling
- esbuild for backend bundling

## Project Structure

```
evidence-intelligence-system/
├── client/                          # React frontend
│   ├── public/                      # Static assets
│   ├── src/
│   │   ├── pages/                   # Page components
│   │   ├── components/              # Reusable UI components
│   │   ├── contexts/                # React contexts
│   │   ├── hooks/                   # Custom hooks
│   │   ├── lib/                     # Utilities and helpers
│   │   ├── App.tsx                  # Main app component
│   │   ├── main.tsx                 # Entry point
│   │   └── index.css                # Global styles
│   └── index.html                   # HTML template
├── server/                          # Express backend
│   ├── routers.ts                   # tRPC procedures
│   ├── db.ts                        # Database queries
│   ├── seed-data.mjs                # Demo data seeding
│   ├── storage.ts                   # S3 file storage helpers
│   └── _core/                       # Framework internals
├── drizzle/                         # Database schema & migrations
│   ├── schema.ts                    # Table definitions
│   └── migrations/                  # SQL migrations
├── shared/                          # Shared types and constants
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript config
├── tailwind.config.js               # Tailwind configuration
└── vite.config.ts                   # Vite configuration
```

## Setup Instructions

### Prerequisites

- Node.js 22.13.0+
- pnpm 10.15.1+
- MySQL/TiDB database
- Manus account with OAuth setup

### Local Development

1. **Clone and Install**
   ```bash
   cd evidence-intelligence-system
   pnpm install
   ```

2. **Environment Variables**
   Create a `.env.local` file with:
   ```
   DATABASE_URL=mysql://user:password@localhost:3306/evidence_db
   JWT_SECRET=your-secret-key
   VITE_APP_ID=your-manus-app-id
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://manus.im/login
   BUILT_IN_FORGE_API_URL=https://api.manus.im/forge
   BUILT_IN_FORGE_API_KEY=your-api-key
   VITE_FRONTEND_FORGE_API_URL=https://api.manus.im/forge
   VITE_FRONTEND_FORGE_API_KEY=your-frontend-key
   ```

3. **Database Setup**
   ```bash
   # Generate migrations
   pnpm drizzle-kit generate
   
   # Apply migrations
   pnpm drizzle-kit migrate
   
   # Seed demo data
   node server/seed-data.mjs
   ```

4. **Start Development Server**
   ```bash
   pnpm dev
   ```
   
   Frontend: http://localhost:5173
   Backend: http://localhost:3000

5. **Build for Production**
   ```bash
   pnpm build
   pnpm start
   ```

## API Endpoints

### Cases
- `GET /api/trpc/cases.list` - List all cases (admin) or user's cases
- `GET /api/trpc/cases.getById` - Get specific case
- `POST /api/trpc/cases.create` - Create new case
- `POST /api/trpc/cases.update` - Update case

### Evidence
- `GET /api/trpc/evidence.getByCase` - Get evidence for a case
- `GET /api/trpc/evidence.getById` - Get specific evidence
- `POST /api/trpc/evidence.create` - Upload new evidence
- `POST /api/trpc/evidence.update` - Update evidence

### Analysis
- `GET /api/trpc/analysis.getByEvidence` - Get analyses for evidence
- `POST /api/trpc/analysis.analyze` - Run AI analysis on evidence

### Case Matching
- `GET /api/trpc/matching.getMatches` - Get matches for a case
- `POST /api/trpc/matching.findMatches` - Find new case matches

## Database Schema

### Users Table
- `id` - Primary key
- `openId` - Manus OAuth identifier (unique)
- `name` - User full name
- `email` - User email
- `role` - 'user' or 'admin'
- `createdAt`, `updatedAt`, `lastSignedIn` - Timestamps

### Cases Table
- `id` - Primary key
- `caseNumber` - Unique case identifier
- `title`, `description` - Case information
- `status` - open, active, closed, archived
- `priority` - low, medium, high, critical
- `location` - Case location
- `tags` - JSON array of tags
- `createdBy`, `assignedTo` - User IDs
- `createdAt`, `updatedAt`, `closedAt` - Timestamps

### Evidence Table
- `id` - Primary key
- `caseId` - Foreign key to cases
- `title`, `description` - Evidence info
- `type` - image, document, video, audio, note, other
- `fileKey` - S3 storage key
- `fileName`, `fileSize`, `mimeType` - File metadata
- `tags` - JSON array of tags
- `isCritical` - Boolean flag
- `uploadedBy` - User ID
- `createdAt`, `updatedAt` - Timestamps

### Evidence Analysis Table
- `id` - Primary key
- `evidenceId` - Foreign key to evidence
- `analysisType` - summary, extraction, classification, similarity
- `result` - JSON analysis result
- `confidence` - Decimal confidence score
- `isHighPriority` - Boolean flag
- `createdAt`, `updatedAt` - Timestamps

### Case Matches Table
- `id` - Primary key
- `sourceCaseId`, `targetCaseId` - Foreign keys to cases
- `matchScore` - Decimal match percentage (0-100)
- `matchReason` - Text explanation
- `createdAt` - Timestamp

## Authentication Flow

1. User clicks "Sign In" button
2. Redirected to Manus OAuth portal
3. User authenticates with credentials
4. Callback to `/api/oauth/callback` with authorization code
5. Backend exchanges code for ID token
6. Session cookie created (secure, httpOnly)
7. User redirected to dashboard

Protected routes require valid session cookie. Admin routes check `user.role === 'admin'`.

## File Storage

Evidence files are stored in S3 with the following workflow:

1. Frontend uploads file to backend via tRPC
2. Backend calls `storagePut(fileKey, buffer, mimeType)`
3. File stored in S3 with unique key
4. File key and metadata saved to database
5. Frontend accesses file via signed URL from database

Files are never stored locally; all file operations go through S3.

## Notifications

Owner notifications are triggered by:

1. **New Case Created** - When any user creates a case
2. **Critical Evidence Flagged** - When evidence is marked as critical
3. **High-Priority Analysis** - When AI analysis flags high-priority findings

Notifications are sent via `notifyOwner()` helper to the platform owner.

## Demo Data

The system includes seed data with:
- 5 sample investigation cases
- 15 evidence items across cases
- 20 AI analyses
- 4 case matches

Run `node server/seed-data.mjs` to populate demo data.

## Performance Considerations

- Database queries use indexes on frequently filtered columns
- tRPC caching reduces unnecessary API calls
- Framer Motion animations use GPU acceleration
- Images optimized with lazy loading
- CSS animations use transform and opacity for performance

## Security

- All API routes require authentication (except public login)
- Admin-only routes check user role
- File uploads validated server-side
- SQL injection prevented via parameterized queries
- CORS configured for same-origin requests
- Session cookies are secure, httpOnly, sameSite

## Deployment

The project is ready for deployment to:
- Manus platform (built-in hosting)
- Railway, Render, Vercel
- Docker containers
- Traditional Node.js servers

Build output:
- Frontend: `dist/public/` (static files)
- Backend: `dist/index.js` (Node.js server)

## Troubleshooting

**Database Connection Error**
- Verify DATABASE_URL environment variable
- Check MySQL/TiDB server is running
- Ensure credentials are correct

**OAuth Callback Error**
- Verify OAUTH_SERVER_URL and VITE_APP_ID
- Check redirect URI is registered in Manus
- Clear browser cookies and retry

**File Upload Fails**
- Verify S3 credentials in environment
- Check file size limits
- Ensure MIME type is supported

**AI Analysis Not Working**
- Verify LLM API credentials
- Check BUILT_IN_FORGE_API_KEY
- Review API rate limits

## Support

For issues or questions:
1. Check the README and documentation
2. Review error logs in browser console
3. Check server logs for backend errors
4. Contact Manus support for platform issues

## License

MIT License - See LICENSE file for details

## Changelog

### v1.0.0 (Initial Release)
- Core case and evidence management
- AI-powered analysis with LLM integration
- Case matching engine
- Neon-noir UI with animations
- S3 file storage integration
- Owner notifications
- Role-based access control
- Demo data seeding
