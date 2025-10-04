# Design Guidelines: Personal Management PWA

## Design Approach
**System-Based Approach**: Inspired by modern productivity tools (Notion, Linear, Todoist) with emphasis on clarity, efficiency, and delightful micro-interactions. This utility-focused app prioritizes readability and quick task completion while maintaining visual appeal.

## Core Design Principles
- **Clarity First**: Information hierarchy guides user attention to most important data
- **Efficient Interactions**: Minimal clicks to complete common actions
- **Contextual Feedback**: Visual confirmation for every user action
- **Breathing Room**: Generous whitespace prevents cognitive overload

## Color Palette

### Light Mode
- **Primary Brand**: 220 85% 55% (Confident blue for actions)
- **Background Base**: 0 0% 100% (Pure white)
- **Surface**: 220 20% 97% (Subtle gray for cards)
- **Text Primary**: 220 15% 15% (Near black)
- **Text Secondary**: 220 10% 45% (Muted gray)
- **Success**: 142 70% 45% (Task completion green)
- **Warning**: 38 92% 50% (Budget caution yellow)
- **Danger**: 0 72% 51% (Budget alert red)

### Dark Mode
- **Primary Brand**: 220 85% 60% (Slightly brighter for contrast)
- **Background Base**: 220 20% 10% (Deep charcoal)
- **Surface**: 220 18% 14% (Elevated surface)
- **Text Primary**: 220 15% 95% (Near white)
- **Text Secondary**: 220 10% 65% (Lighter gray)
- **Success**: 142 60% 50%
- **Warning**: 38 82% 55%
- **Danger**: 0 65% 55%

### Accent Colors (Strategic Use Only)
- **Points/Gamification**: 280 70% 60% (Purple for rewards)
- **Audio/Voice**: 340 75% 55% (Warm pink for voice features)

## Typography

### Font Families
- **Primary (UI)**: Inter via Google Fonts - Clean, highly legible, optimized for screens
- **Numeric (Finance)**: Tabular Lining Nums variant of Inter for aligned financial data
- **Optional Arabic**: Cairo or Tajawal for Arabic text support

### Type Scale
- **Heading 1**: 32px/40px, Font Weight 700 (Dashboard welcome)
- **Heading 2**: 24px/32px, Font Weight 600 (Section titles)
- **Heading 3**: 18px/24px, Font Weight 600 (Card headers)
- **Body Large**: 16px/24px, Font Weight 400 (Primary content)
- **Body**: 14px/20px, Font Weight 400 (Secondary content)
- **Caption**: 12px/16px, Font Weight 500 (Labels, metadata)

## Layout System

### Spacing Primitives
Use Tailwind units: **2, 4, 6, 8, 12, 16, 20** for consistent rhythm
- Component padding: p-4 to p-6
- Section spacing: my-8 to my-12
- Card gaps: gap-4
- Icon-text spacing: gap-2

### Grid Structure
- **Dashboard**: 12-column grid with 2-column on mobile, 3-column on tablet, 4-column on desktop for stat cards
- **Task Lists**: Single column with full-width cards
- **Finance Section**: 2-column split (categories left, charts right) on desktop, stacked on mobile
- **Max Content Width**: 1280px centered with px-4 to px-8 margins

## Component Library

### Cards
- **Border Radius**: 12px (rounded-xl) for all cards
- **Shadow**: Soft elevation - `0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`
- **Dark Mode Shadow**: Subtle glow `0 4px 6px -1px rgb(255 255 255 / 0.05)`
- **Hover State**: Slight lift with `0 10px 15px -3px rgb(0 0 0 / 0.1)` transition

### Buttons
- **Primary**: Solid primary color, white text, 10px padding vertical, 20px horizontal, rounded-lg
- **Secondary**: Transparent with 1px border, primary color text, same padding
- **Icon Buttons**: 40px square, rounded-lg, subtle hover background
- **FAB (Add Actions)**: 56px circle, primary color, fixed bottom-right with shadow

### Form Inputs
- **Text Fields**: 44px height (mobile-friendly), 12px border-radius, subtle border with focus ring
- **Dark Mode**: Background surface color with lighter border
- **Labels**: Caption size, 4px margin-bottom
- **Error State**: Danger color border and text

### Checkboxes (Tasks)
- **Size**: 24px square with 6px border-radius
- **Checked State**: Primary color fill with white checkmark
- **Animation**: Smooth 200ms ease transition with subtle scale effect

### Chips (Categories)
- **Style**: Pill-shaped (rounded-full), 6px vertical padding, 12px horizontal
- **Colors**: Soft background tints of category colors with darker text
- **Interactive**: Removable X icon on hover for filters

### Progress Bars (Budget)
- **Height**: 8px, rounded-full
- **Background**: Surface color
- **Fill**: Gradient from success → warning → danger based on percentage
- **Labels**: Show percentage and amount above/below bar

### Icons
- **Library**: Heroicons (outline for inactive, solid for active states)
- **Size**: 20px default, 24px for prominent actions, 16px for inline
- **Color**: Inherit text color for consistency

## Screen-Specific Layouts

### Dashboard
- **Hero Section**: Welcome message with user name, current date/time, points display (80px height)
- **Quick Stats Row**: 4 cards showing tasks due today, notes count, current balance, points (grid-cols-2 md:grid-cols-4)
- **Main Content**: 2-column layout on desktop (upcoming tasks left, recent notes + budget alerts right), stacked on mobile
- **Budget Alert Card**: Prominent danger/warning state with icon, clear messaging, and action button

### Add Task Screen
- **Layout**: Centered form, max-width 600px
- **Form Flow**: Vertical stack with clear visual separation between sections
- **Category Pills**: Horizontal scroll on mobile, wrap on desktop
- **Repeat Options**: Expandable accordion for advanced settings

### Notes Screen
- **List View**: Masonry grid of note cards with preview (2 columns on desktop)
- **Note Types**: Visual distinction with icons (text = document icon, audio = microphone icon in accent color)
- **FAB**: Fixed record button bottom-right with pulse animation
- **Audio Player**: Inline waveform visualization with play/pause controls

### Finance Screen
- **Top Section**: Large balance display (48px font) with trend indicator (up/down arrow)
- **Wallet Cards**: Horizontal scroll cards showing different wallets/categories
- **Transaction List**: Grouped by date with category icons and color-coded amounts
- **Budget Visualization**: Vertical bars for each category with clear labels and percentage indicators

### Onboarding
- **Full Screen Slides**: Centered content with illustration placeholder (use abstract geometric shapes or productivity icons)
- **Progress Dots**: Bottom center, showing current step
- **Skip Option**: Top-right, secondary text

### Settings
- **Grouped Sections**: Clear section headers with dividers
- **Toggle Switches**: iOS-style toggles for Light/Dark mode, notifications
- **Sliders**: For point rules and thresholds with live preview of value

## Animations

### Task Completion Micro-Animation
- **Trigger**: Checkbox click
- **Effect**: +[points] badge flies from checkbox to points counter (1s duration)
- **Style**: Fade in → arc path motion → fade out, primary color to success color gradient

### General Transitions
- **Page Transitions**: 300ms ease slide-in from right
- **Card Hover**: 200ms ease transform scale(1.02)
- **Loading States**: Subtle skeleton screens with shimmer effect (avoid spinners)

## Images

### Hero Section (Dashboard)
- **Placement**: Small decorative illustration top-right of welcome section (200x200px)
- **Style**: Abstract productivity theme (calendar, checkmarks, coin stack) in primary color tones
- **Treatment**: Soft shadow, slightly transparent in dark mode

### Onboarding Slides
- **Placement**: Center-top of each slide (300x300px)
- **Style**: Simple line art illustrations representing each feature (tasks, notes, money, points)
- **Treatment**: Match primary brand color, minimal detail

### Empty States
- **Placement**: Center of empty sections (tasks, notes, transactions)
- **Style**: Friendly icon with encouraging message below
- **Treatment**: Muted color, smaller size (150x150px)

## Accessibility & Responsiveness
- Minimum touch target: 44x44px
- Focus indicators: 2px primary color ring with 2px offset
- Color contrast: WCAG AA minimum (4.5:1 for text)
- Responsive breakpoints: 640px (mobile), 768px (tablet), 1024px (desktop)