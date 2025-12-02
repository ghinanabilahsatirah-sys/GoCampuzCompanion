# Go Campuz - Campus Transportation Management System

## Overview
Go Campuz is a comprehensive campus bus transportation management platform designed for university students. It provides real-time bus availability, schedule management, academic calendar integration, feedback submission, and user profile management.

## Recent Changes
- **December 2024**: Initial implementation of all MVP features
  - Created complete frontend with 5 main pages (Beranda, Jadwal Saya, Kalender, Feedback, Profile)
  - Implemented backend API endpoints for all features
  - Added in-memory storage with seed data for buses, schedules, contacts, and academic events
  - Responsive design with mobile bottom navigation and desktop sidebar

## Features

### 1. Beranda (Homepage)
- Real-time bus availability display (7 buses total - 3 available, 4 unavailable)
- Hourly bus schedule timeline with current time indicator
- Frequently used route codes display
- Contact information for transport personnel with WhatsApp integration

### 2. Jadwal Saya (My Schedule)
- Personal pickup schedule management
- Tomorrow's pickup reminder notifications
- Live bus tracking indicator (shows buses en-route)
- Add/delete schedule functionality with day, time, location, and destination

### 3. Kalender Akademik (Academic Calendar)
- Calendar view with event markers
- Academic events display (exams, seminars, holidays, graduations)
- Google Calendar sync status (UI ready for integration)
- Auto-booking transportation for important events

### 4. Feedback
- Feedback submission form with rating, category, and message
- Star rating system (1-5 stars)
- Categories: Service, Bus Condition, Routes & Schedules, Facilities
- Feedback history with status tracking (pending, reviewed, resolved)

### 5. Profile
- Editable user profile (name, NIM, major)
- Profile photo upload (base64)
- Username display with verification badge

## Technical Architecture

### Frontend
- **Framework**: React with TypeScript
- **Routing**: Wouter
- **State Management**: TanStack Query v5
- **UI Components**: Shadcn/UI with Tailwind CSS
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation

### Backend
- **Framework**: Express.js
- **Storage**: In-memory storage (MemStorage)
- **Validation**: Zod schemas from drizzle-zod

### API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/buses | Get all buses |
| GET | /api/buses/:id | Get single bus |
| PATCH | /api/buses/:id | Update bus status |
| GET | /api/schedules | Get all bus schedules |
| GET | /api/schedules/:dayOfWeek | Get schedules for specific day |
| GET | /api/user-schedules | Get user's personal schedules |
| POST | /api/user-schedules | Create new user schedule |
| DELETE | /api/user-schedules/:id | Delete user schedule |
| GET | /api/feedbacks | Get all feedbacks |
| POST | /api/feedbacks | Submit new feedback |
| PATCH | /api/feedbacks/:id | Update feedback status |
| GET | /api/academic-events | Get academic events |
| POST | /api/academic-events | Create academic event |
| PATCH | /api/academic-events/:id | Update academic event |
| GET | /api/contacts | Get transport contacts |
| GET | /api/profile | Get user profile |
| PATCH | /api/profile | Update user profile |

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/          # Shadcn UI components
│   │   │   ├── theme-provider.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── pages/
│   │   │   ├── beranda.tsx
│   │   │   ├── jadwal-saya.tsx
│   │   │   ├── kalender.tsx
│   │   │   ├── feedback.tsx
│   │   │   ├── profile.tsx
│   │   │   └── not-found.tsx
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── App.tsx
│   │   └── index.css
│   └── index.html
├── server/
│   ├── index.ts
│   ├── routes.ts
│   ├── storage.ts
│   └── vite.ts
├── shared/
│   └── schema.ts
└── design_guidelines.md
```

## User Preferences
- Language: Indonesian (Bahasa Indonesia)
- Theme: Light/Dark mode toggle available
- Mobile-first design with responsive layout

## Running the Application
The application runs on port 5000 with:
- Frontend: Vite dev server
- Backend: Express.js API server

Start with: `npm run dev`

## Seed Data
The application includes pre-populated data:
- 7 buses (3 available, 4 unavailable with various statuses)
- 12 bus schedules throughout the day
- 3 transport contacts
- 4 upcoming academic events
- 1 default user profile
