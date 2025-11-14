# Design Guidelines: Sistema de Votação Eletrônica Municipal

## Design Approach

**Selected Approach:** Design System - Material Design 3
**Justification:** Government legislative system requiring trust, clarity, and information density. Material Design provides robust patterns for data-heavy applications with strong accessibility and professional credibility.

## Core Design Principles

1. **Institutional Trust:** Professional, authoritative aesthetic appropriate for legislative context
2. **Information Clarity:** Unambiguous presentation of voting data and session information
3. **Operational Efficiency:** Streamlined workflows for quick voting and session management
4. **Universal Accessibility:** Intuitive for users with varying technical expertise

## Typography System

**Font Family:** Roboto (via Google Fonts CDN)
- **Display/Headers:** Roboto Medium (500) - Session titles, voting results
- **Body Text:** Roboto Regular (400) - General content, labels
- **Data/Numbers:** Roboto Mono (400) - Vote counts, timestamps, IDs
- **Interactive Elements:** Roboto Medium (500) - Buttons, navigation

**Hierarchy:**
- h1: text-4xl md:text-5xl font-medium - Page titles
- h2: text-3xl md:text-4xl font-medium - Section headers
- h3: text-2xl font-medium - Component headers
- Body: text-base - Standard content
- Small: text-sm - Helper text, metadata
- Data Display: text-2xl md:text-3xl font-mono - Vote counts, statistics

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4 to p-8
- Section spacing: space-y-6 to space-y-8
- Grid gaps: gap-4 to gap-6
- Card spacing: p-6 to p-8

**Containers:**
- Dashboard: max-w-7xl mx-auto px-4
- Forms: max-w-2xl
- Data tables: w-full with horizontal scroll on mobile
- Voting interface: max-w-md mx-auto (tablet-optimized)

**Grid Patterns:**
- Admin dashboard: 3-column grid (lg:grid-cols-3) for statistics cards
- Voting history: 2-column responsive (md:grid-cols-2)
- Session list: Single column with detailed rows
- LED panel: Full-width centered display

## Component Library

### Navigation
- **Admin Sidebar:** Fixed left navigation (w-64) with icon + label menu items, collapsible on mobile
- **Top Bar:** Session status, user info, notifications - h-16 sticky top-0
- **Breadcrumbs:** Clear navigation path for nested screens

### Voting Interface (Tablet)
- **Login Screen:** Centered card (max-w-md) with biometric/password authentication
- **Voting Buttons:** Three large, full-width buttons (Sim/Não/Abstenção) - h-20 each with clear labeling
- **Current Vote Display:** Prominent card showing active proposal with title and description
- **Confirmation Modal:** Clear vote confirmation before submission

### Dashboard Components
- **Statistics Cards:** Elevated cards (shadow-md) displaying key metrics - grid layout
- **Session Control Panel:** Primary card with start/pause/end session controls
- **Live Attendance List:** Real-time presence indicators with avatar + name
- **Active Voting Panel:** Current vote status with progress bar and real-time count
- **Agenda List:** Ordered list of voting items with status badges

### LED Panel Display
- **Full-Screen Layout:** Dark background with high-contrast text for visibility
- **Vote Counter:** Massive typography (text-8xl) showing Sim/Não/Abstenção counts
- **Proposal Title:** Scrolling marquee for long titles - text-3xl
- **Timer Display:** Digital countdown in corner - text-6xl font-mono
- **Progress Bar:** Linear indicator showing voting completion percentage

### Data Display
- **Tables:** Striped rows, sticky headers, sortable columns for voting history
- **Results Cards:** Summary cards with vote breakdown and percentages
- **Timeline:** Vertical session timeline showing chronological events
- **Status Badges:** Pill-shaped indicators (Em Andamento, Aprovado, Rejeitado)

### Forms
- **Session Creation:** Multi-step form with clear section divisions
- **Proposal Input:** Text areas with character count, rich text editor for descriptions
- **Settings Panel:** Grouped controls with clear labels and helper text

### Public Portal
- **Results Grid:** Card-based layout showing recent votings - 2-3 columns
- **Search/Filter Bar:** Prominent search with date range and category filters
- **Detail View:** Full-width proposal display with vote breakdown chart
- **Live Stream Integration:** Embedded video player with voting overlay

## Accessibility Implementation

- WCAG AA compliance throughout
- High contrast ratios for all text and interactive elements
- Keyboard navigation for all functions
- Screen reader labels for icons and interactive elements
- Focus indicators on all interactive elements (ring-2 ring-offset-2)
- Large touch targets (min 44x44px) for voting buttons

## Interaction Patterns

**Real-time Updates:**
- WebSocket-driven live vote counts with smooth number transitions
- Presence indicators with fade-in/out animations (duration-200)
- Auto-refresh for session status without page reload

**Feedback:**
- Toast notifications for vote confirmations (top-right)
- Loading states for all async operations (spinner + "Processando...")
- Success/error states with clear messaging

**State Management:**
- Clear visual distinction between active/inactive sessions
- Vote button states (disabled after voting, enabled during open votes)
- Session status indicators always visible in navigation

## Images

**No hero images required.** This is a utility-focused government application. Use iconography (Material Icons via CDN) for:
- Navigation menu items
- Status indicators
- Action buttons
- Data visualization icons

Focus on functional clarity over decorative elements.