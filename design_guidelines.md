# Go Campuz Design Guidelines

## Design Approach
**Selected Approach**: Design System (Material Design influence) with transportation app best practices
**Justification**: This is a utility-focused application requiring clear information hierarchy, real-time status updates, and mobile-first design. Students need quick access to bus schedules and availability without confusion.

**Design Principles**:
- Mobile-first: Most students will access via smartphones
- Information clarity: Bus status and schedules must be instantly readable
- Quick actions: Common tasks (view schedule, check availability) within 1-2 taps
- Trust through transparency: Clear real-time updates and contact information

## Typography System

**Font Family**: 
- Primary: Inter (via Google Fonts CDN) - excellent readability for Indonesian text and UI elements
- Fallback: system-ui, sans-serif

**Type Scale**:
- Hero/Page Titles: text-3xl md:text-4xl font-bold
- Section Headers: text-2xl font-semibold
- Card Titles: text-lg font-semibold
- Body Text: text-base font-normal
- Labels/Metadata: text-sm font-medium
- Captions/Timestamps: text-xs

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8
- Component padding: p-4 to p-6
- Section spacing: py-8 md:py-12
- Card gaps: gap-4
- Element margins: mb-2, mb-4, mb-6

**Container Strategy**:
- Mobile: px-4 (full-width with breathing room)
- Desktop: max-w-7xl mx-auto px-6
- Content cards: max-w-4xl for readability

**Grid Patterns**:
- Bus availability cards: grid-cols-1 md:grid-cols-3 lg:grid-cols-7 (7 buses total)
- Feature sections: grid-cols-1 md:grid-cols-2

## Core Components

### Navigation
- Bottom tab bar (mobile): Fixed navigation with 5 tabs (Beranda, Jadwal Saya, Kalender, Feedback, Profile)
- Icons: Heroicons (via CDN)
- Active state: Emphasized with icon weight change and label
- Desktop: Side navigation with same structure

### Bus Status Cards
- Available buses: Large cards with bus number, route code, next departure time
- Unavailable buses: Muted appearance with reason (maintenance/off-duty)
- Status indicators: Circle badges (available, en-route, unavailable)
- Card structure: Elevated with subtle shadow, rounded corners (rounded-lg)

### Schedule Display
- Timeline format: Vertical timeline with hourly markers
- Bus entries: Cards attached to timeline showing route and capacity
- Today indicator: Prominent visual marker for current time
- Responsive: Horizontal scroll on mobile if needed

### Real-time Tracking
- Map integration placeholder: Full-width container with minimum height
- Live indicator: Pulsing badge showing "Dalam Perjalanan" status
- ETA display: Large, readable time estimate

### Forms (Schedule Input, Feedback, Profile Edit)
- Input fields: Full-width on mobile, grouped logically
- Labels: Clear, above inputs with required indicators
- Buttons: Primary actions full-width on mobile, auto-width on desktop
- Form sections: Separated with mb-6 spacing

### Calendar Integration
- Event cards: Compact design with date badge, event title, transport option
- Sync indicator: Small badge showing Google Calendar connection status
- Auto-booking suggestion: Highlight card treatment for important events

### Feedback History
- Timeline/list format: Most recent first
- Each entry: Date, rating display, feedback text, response status
- Submission form: Textarea with character counter, rating selector

### Contact Section (Beranda)
- Card format with phone icon, name, role, clickable phone number
- WhatsApp integration: Direct link button

## Status Indicators
- Available: Green accent (use border or badge)
- En-route: Blue accent with animation hint
- Unavailable: Gray muted state
- Upcoming: Orange/amber accent
- Use Heroicons for status icons

## Component Hierarchy

**Beranda (Homepage)**:
1. Header with "Go Campuz" branding and notification bell
2. Today's date and welcome message
3. Quick status overview (X buses available today)
4. Bus availability grid (7 buses with status)
5. Today's schedule timeline
6. Frequently used route codes (chip/badge display)
7. Contact information card
8. Footer with navigation

**Jadwal Saya (My Schedule)**:
1. Tomorrow's reminder notification (if scheduled)
2. Schedule input form (collapsible if schedule exists)
3. Live tracking section (if bus en-route)
4. Upcoming pickups list

**Kalender Akademik**:
1. Month view with event markers
2. Event list for selected day
3. Google Calendar sync status
4. Auto-booking suggestions panel

**Feedback**:
1. New feedback form
2. Submission history with filters

**Profile**:
1. Photo upload (large circular avatar)
2. Editable fields (full-width inputs with edit toggle)
3. Save changes button

## Accessibility
- Touch targets: Minimum 44x44px
- Form inputs: Consistent height (h-12)
- Focus states: Visible outline on all interactive elements
- ARIA labels: For icons and status indicators

## Images
No large hero images required for this application. Focus on functional UI with icons and status indicators. Profile page includes user-uploaded avatar photos (circular, 120x120px display size).