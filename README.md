# MagicBricks Real Estate Listing (Next.js)

## Overview
This app fetches real estate projects from MagicBricks for a given city and displays them incrementally with an interactive map.

## Features
- Dynamic route: /city/[cityName]
- Real-time incremental scraping via SSE
- Geocoding via PositionStack
- Map integration (Leaflet)
- Mock mode for when scraping is unavailable

## Setup

1. Clone repo

2. Install:
   npm install

3. Add `.env.local`:
   POSITIONSTACK_KEY=your_key

4. Run:
   npm run dev
   
5. Open http://localhost:3000/city/Hyderabad
