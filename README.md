# Bajaj Full Stack Challenge - Hierarchy Graph Processor

## Project Overview
This project is a full-stack web application designed to process hierarchical directed graphs. It takes a series of node relationships (like `A->B`) and builds a complex tree hierarchy, identifies disconnected components, filters out duplicate edges, enforces a multi-parent rule, and detects cycles.

## Features
- **Validation**: Rejects invalid strings and self-referential relations (e.g. `A->A`).
- **Duplicate Handing**: Identifies duplicates and filters them cleanly.
- **Cycle Detection**: Fully identifies cyclic components automatically.
- **Tree Generation**: Computes tree depth and renders beautifully nested JSON objects.
- **Glassmorphism UI**: Beautiful, premium, responsive frontend design.
- **Production Ready Backend**: Includes request logging, error handling, and health endpoints.

## Tech Stack
- **Frontend**: React + Vite + vanilla CSS (Glassmorphism)
- **Backend**: Node.js + Express
- **Icons**: Lucide React

## Local Setup

### Prerequisites
- Node.js installed

### Installation
1. Clone the repository
2. Run `npm install` in the root folder to install concurrently.
3. Install dependencies for the frontend: `cd client && npm install`
4. Install dependencies for the backend: `cd server && npm install`

### Running the App
Run both servers simultaneously from the root directory:
```bash
npm run dev
```
Alternatively, run them separately:
- Frontend: `cd client && npm run dev`
- Backend: `cd server && npm start`

## Deployment Steps

### Render Backend
1. Push your repository to GitHub.
2. Sign in to Render and create a new **Web Service**.
3. Connect your GitHub repository.
4. Set the Root Directory to `server`.
5. Set Build Command to `npm install`.
6. Set Start Command to `npm start`.
7. Add Environment Variable `FRONTEND_URL` pointing to your Vercel URL.
8. Deploy.

### Vercel Frontend
1. Sign in to Vercel and create a new project.
2. Import the same GitHub repository.
3. Edit the **Root Directory** to `client`.
4. The Framework Preset should automatically detect Vite.
5. Add an Environment Variable `VITE_API_URL` pointing to your Render backend URL appended with `/bfhl` (e.g., `https://your-backend.onrender.com/bfhl`).
6. Deploy.

## API Endpoint Docs

### `POST /bfhl`
Processes the given array of graph relations.

**Request**:
```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

**Response**:
```json
{
  "user_id": "akashbodanapati_01012000",
  "email_id": "akash_bodanapati@srmap.edu.in",
  "college_roll_number": "YOUR_ROLL_NUMBER",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "A": {
          "B": {
            "D": {}
          },
          "C": {}
        }
      },
      "depth": 3
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

### `GET /health`
Returns the production health status of the API.
```json
{
  "status": "ok"
}
```
