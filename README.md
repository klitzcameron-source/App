# OutfitAI

A full-stack web app that lets you photograph your clothing items and generates AI-powered outfit recommendations for different occasions using Claude's vision capabilities.

## Features

- **Photo Upload & Closet Management** — Camera capture or file upload for clothing items with metadata tagging (type, color, season)
- **Occasion-Based Outfit Builder** — Select from 7 occasion types and let AI pick the best outfit from your closet
- **AI Outfit Generation** — Powered by Anthropic's Claude claude-sonnet-4-20250514 with vision to analyze your clothing and suggest coordinated outfits
- **Outfit History** — Save generated outfits, favorite your best looks, and browse past recommendations

## Tech Stack

- **Frontend**: React 18, Tailwind CSS, Vite, React Router
- **Backend**: Node.js, Express, Multer (file uploads), better-sqlite3
- **AI**: Anthropic API (claude-sonnet-4-20250514 with vision)
- **Storage**: Local filesystem for images, SQLite for metadata

## Project Structure

```
outfitai/
├── client/              # React frontend
│   ├── src/
│   │   ├── api/         # API client functions
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components (Closet, Builder, History, Profile)
│   │   ├── App.jsx      # Root app with routing and nav
│   │   └── main.jsx     # Entry point
│   └── index.html
├── server/              # Express backend
│   ├── src/
│   │   ├── index.js     # Server entry point
│   │   ├── routes.js    # API routes
│   │   ├── database.js  # SQLite setup and schema
│   │   └── anthropic.js # Anthropic API integration
│   └── uploads/         # Uploaded images (selfies + closet)
└── package.json         # Root scripts
```

## Setup

### Prerequisites

- Node.js 18+
- An Anthropic API key

### 1. Install dependencies

```bash
npm run install:all
```

Or install individually:

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Set your Anthropic API key

```bash
export ANTHROPIC_API_KEY=your-api-key-here
```

Or create a `.env` file in the `server/` directory:

```
ANTHROPIC_API_KEY=your-api-key-here
```

### 3. Start the development servers

Run both frontend and backend:

```bash
npm run dev
```

Or run them separately:

```bash
# Terminal 1 - Backend (port 3001)
npm run dev:server

# Terminal 2 - Frontend (port 5173)
npm run dev:client
```

### 4. Open the app

Visit [http://localhost:5173](http://localhost:5173)

## Usage

1. **Add clothing** — Go to the Closet tab, tap "Add Item", photograph or upload a clothing item, tag it with type/color/season
2. **Build an outfit** — Go to the Build tab, select an occasion, tap "Generate Outfit"
3. **Review** — AI will pick items from your closet, explain the reasoning, rate the look, and suggest missing pieces
4. **Save favorites** — Browse outfit history and heart the looks you love
