# MiLB Road Trip Planner

Interactive web app for planning Minor League Baseball road trips. Optimize your route to maximize games while minimizing driving time.

## Features

- **Interactive Map**: View all 120 MiLB ballparks with color-coded markers by level
- **Route Visualization**: See your optimized route drawn on the map
- **Trip Optimization**: Smart algorithm prioritizes visiting new ballparks while keeping drives reasonable
- **Local Time Zones**: Game times displayed in each venue's local timezone
- **Filtering**: Filter by classification level (Triple-A, Double-A, High-A, Single-A)
- **Export**: Download your itinerary as CSV

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Leaflet** - Interactive maps
- **Vercel** - Hosting

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Deployment to Vercel

1. Push to GitHub
2. Connect repo to Vercel
3. Deploy automatically

Or use Vercel CLI:
```bash
npx vercel
```

## Data

- **120 venues** across 4 classification levels
- **8,012 games** for the 2026 season
- Data sourced from MLB Stats API

## Project Structure

```
src/
├── app/
│   ├── globals.css     # Global styles
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Main page
├── components/
│   ├── TripMap.tsx     # Leaflet map component
│   ├── TripPlanner.tsx # Planning form
│   └── TripResults.tsx # Results table
└── lib/
    ├── games.json      # Game schedule data
    ├── venues.json     # Venue data
    ├── optimizer.ts    # Trip optimization logic
    ├── timezones.ts    # Timezone conversion
    └── types.ts        # TypeScript types
```
