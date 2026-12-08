# MiniTask Frontend

React + TypeScript + Vite frontend for the MiniTask FastAPI backend.

## Requirements
- Node.js 20+
- npm
- Running MiniTask backend

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

Set `VITE_API_URL` to the backend API base URL, including `/api/v1`.
For example: `https://api.example.com/api/v1`.

## Production build

```bash
npm run build
npm run preview
```

The static production files are generated in `dist/`.

## NewHost native deployment
Deploy this as a static frontend project:
- Build command: `npm ci && npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://YOUR-BACKEND-DOMAIN/api/v1`

`VITE_*` variables are embedded into the frontend at build time. Rebuild after changing them.
Configure the backend `CORS_ORIGINS` to the exact frontend origin, e.g.
`https://YOUR-FRONTEND-DOMAIN`.

## Features
- Register / login / logout
- Access token + refresh token flow
- Projects list, create, edit and delete
- Add project members
- Tasks list, create, update status/priority, assign and delete
- Dashboard summary
- Project WebSocket connection indicator

## API compatibility
This frontend targets the MiniTask backend routes documented in the companion backend project.
