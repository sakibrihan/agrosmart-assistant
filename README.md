# AgroSmart Assistant

A farmer-friendly digital assistant for crop planning, weather advisories, and farm management.

## Features

- **Crop Planning**: Get personalized crop recommendations based on soil type, season, and location.
- **Daily Advisory**: Receive weather updates and smart farming tips powered by AI.
- **Farmer-Friendly UI**: Simple, intuitive interface with large buttons and clear icons.
- **Interactive Design**: Beautiful background and smooth animations.

## Tech Stack

- **Frontend**: React, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express
- **AI**: Google Gemini API
- **Icons**: Lucide React

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser at the provided URL.

## Folder Structure

- `src/components`: React components for the UI.
- `server/controllers`: Backend logic for handling requests.
- `server/routes`: API route definitions.
- `server/services`: Helper services (e.g., weather).
- `server.ts`: Main server entry point.

## API Endpoints

- `POST /api/crops/recommend`: Get crop recommendations.
- `GET /api/advisory`: Get weather and farming tips.
