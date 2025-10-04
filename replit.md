# Overview

This is an Arabic-first Progressive Web Application (PWA) for personal management, featuring task tracking, note-taking, financial management, daily journaling with photos and mood tracking, and an AI chatbot assistant. The application is designed to work offline-first with modern design principles inspired by productivity tools like Notion and Linear.

The app includes:
- **Task Management**: Create, categorize, and track tasks with recurrence patterns
- **Notes System**: Text and audio notes with speech-to-text capabilities
- **Finance Tracking**: Multi-wallet system with budgets, alerts, and transaction tracking
- **Daily Journal**: Photo uploads with mood ratings for daily reflection
- **Music Library**: Upload, organize music files in folders, with online search/download placeholder
- **Books Library**: Upload, organize book files in folders, with online search/download placeholder
- **Quran & Azkar**: Prayer times integration, Quran progress tracking with smart memorization scheduling, daily azkar management
- **AI Chatbot**: Gemini-powered assistant ("Maryam") that understands context and can manage app data
- **Gamification**: Points system with levels and badges for task completion
- **Bilingual Support**: Arabic (primary) and English with RTL/LTR layout switching
- **Theme Support**: Light and dark modes with carefully designed color systems
- **Responsive Navigation**: Desktop sidebar + mobile bottom navigation with "More" menu

# Recent Changes

**2025-10-04**: Major feature expansion completed ✓
- Switched from PostgreSQL to FileStorage (.local/data.json) for data persistence
- Added new schema tables for: Music Library, Books Library, Folders, Quran Progress, Azkar, Prayer Times
- Successfully implemented:
  1. **Music Library** (client/src/pages/MusicLibrary.tsx):
     - File upload with title and artist metadata
     - Folder organization with custom colors
     - Filtering by folders and search
     - Online search/download placeholder (YouTube to MP3 - coming soon)
     - Framer Motion animations for smooth UX
  2. **Books Library** (client/src/pages/BooksLibrary.tsx):
     - File upload with title and author metadata
     - Folder organization system
     - Filtering and search functionality
     - Online search/download placeholder (coming soon)
     - Modern animated UI
  3. **Mobile Bottom Navigation** (client/src/components/MobileBottomNav.tsx):
     - 4 primary navigation icons (Home, Tasks, Notes, Finance)
     - "More" menu with Sheet overlay for additional pages
     - Active state highlighting
     - Responsive: visible on mobile, hidden on desktop (md:hidden)
     - Integrated into App.tsx with proper routing
  4. **Quran & Azkar Section** (client/src/pages/QuranAzkar.tsx):
     - Prayer times integration with 5 daily prayers
     - Quran progress tracking (surahs memorized, review needed)
     - Smart memorization scheduling (30 day, 60 day, 1 year plans)
     - Daily azkar management with completion tracking
     - Beautiful gradient cards and smooth animations
- Fixed Reports.tsx useQuery import issue
- All new pages include proper data-testid attributes for testing
- All features use Framer Motion for modern animations

**2025-10-04**: GitHub Import Successfully Configured for Replit Environment
- Fixed server host binding from `127.0.0.1` to `0.0.0.0` for Replit proxy compatibility
- Set up development workflow ("Start application") to run `npm run dev` on port 5000 with webview output
- Configured deployment settings for autoscale deployment target with proper build and run commands
- Installed all dependencies with `--legacy-peer-deps` flag to resolve version conflicts
- Vite dev server already properly configured with `allowedHosts: true` for Replit proxy support
- Application running successfully with FileStorage for data persistence
- All API endpoints functional and returning correct responses

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**UI Framework**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling. The design follows a "New York" style variant with custom Arabic font support (Inter for UI, Cairo for Arabic text).

**State Management**: 
- TanStack Query (React Query) for server state and data fetching
- React Context for theme and language preferences
- Local component state with hooks for UI interactions

**Routing**: Wouter for lightweight client-side routing.

**Design System**: 
- Custom CSS variables for theming with HSL color values
- Elevation system using `--elevate-1` and `--elevate-2` for hover/active states
- Comprehensive color palette for light/dark modes defined in index.css
- RTL-first layout with automatic direction switching based on language

## Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js.

**API Design**: RESTful endpoints with JSON responses:
- `/api/chat` - Chat interface with Gemini AI
- `/api/preferences` - User preference management
- Data access methods for tasks, notes, transactions, photos, and mood ratings

**Development Setup**: Vite middleware integrated with Express for hot module replacement during development.

## Data Storage

**Database**: PostgreSQL using Neon serverless database (`@neondatabase/serverless`).

**ORM**: Drizzle ORM for type-safe database operations with schema-first design.

**Schema Design**:
- `users` - User authentication
- `tasks` - Task management with categories, recurrence, and due dates
- `notes` - Text and audio notes with optional task linking
- `transactions` - Financial transactions with wallet types
- `budgets` - Budget limits per category with alert thresholds
- `dailyPhotos` - Photo journal entries
- `moodRatings` - Daily mood tracking
- `chatMessages` - AI chat history
- `userPreferences` - Key-value preference storage
- `gamificationPoints` - Points tracking system
- `folders` - Generic folder system for organizing music and books
- `musicFiles` - Music library with metadata (title, artist, file URL)
- `bookFiles` - Books library with metadata (title, author, file URL)
- `quranProgress` - Track memorized surahs and review schedule
- `azkar` - Daily azkar with completion tracking
- `prayerTimes` - Daily prayer times (Fajr, Dhuhr, Asr, Maghrib, Isha)

**Storage Strategy**: Currently using FileStorage (`.local/data.json`) for data persistence. The app has both FileStorage and PostgresStorage implementations, with the ability to switch between them. FileStorage is used by default to avoid database setup requirements, but PostgresStorage is available when DATABASE_URL is configured.

## Environment Configuration

**Required Secrets** (configured via Replit Secrets):
- `GEMINI_API_KEY`: Google Gemini API key for AI chatbot functionality
  - Obtain from: https://ai.google.dev/
  - Required for the chatbot assistant "Maryam" to function
  - Without this key, the chat feature will not work

**Optional Database Configuration**:
- `DATABASE_URL`: PostgreSQL connection string for persistent storage
  - Currently the app uses in-memory storage (MemStorage)
  - Can be configured to use Replit's PostgreSQL database for persistent data
  - When configured, the app will migrate from MemStorage to database storage

**Server Configuration**:
- Port: 5000 (required for Replit environment)
- Host: 0.0.0.0 for the main server
- Vite dev server configured with `allowedHosts: true` for Replit proxy support

## Authentication & Authorization

**Current State**: Basic user schema defined but authentication not fully implemented. Prepared for session-based authentication with user/password credentials.

**Session Management**: Uses `connect-pg-simple` for PostgreSQL-backed session storage.

## External Dependencies

### AI Integration
- **Google Gemini AI** (`@google/genai`): Powers the chatbot assistant with the `gemini-2.5-flash` model
- System context built from user's tasks, notes, transactions, photos, and mood ratings
- Personalized responses based on user preferences (name, interests, goals)
- Arabic-first with bilingual support

### UI Component Libraries
- **Radix UI**: Comprehensive set of unstyled, accessible components
- **Lucide React**: Icon system
- **cmdk**: Command palette component
- **date-fns**: Date manipulation and formatting

### Styling & Theming
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **Google Fonts**: Inter (UI) and Cairo (Arabic) font families

### Development Tools
- **Replit Plugins**: Vite plugins for runtime error overlay, cartographer, and dev banner
- **TypeScript**: Full type safety across frontend and backend
- **ESBuild**: Production build tool for server code

### Database & ORM
- **Neon Serverless PostgreSQL**: Serverless Postgres provider
- **Drizzle ORM**: TypeScript ORM with Zod schema validation
- **drizzle-zod**: Integration between Drizzle schemas and Zod validation

### Build & Development
- **Vite**: Fast development server and build tool with HMR
- **tsx**: TypeScript execution for development server
- **PostCSS**: CSS processing with Autoprefixer

### Future Integrations (Prepared)
- **Service Workers**: For PWA offline capabilities (HTML includes manifest.json reference)
- **Web Speech API**: For audio recording and speech-to-text in notes
- **Local Notifications**: Browser notification API for task reminders