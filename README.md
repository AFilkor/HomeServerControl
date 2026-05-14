# Home Server Control Tower

Self-hostable dashboard for monitoring and managing Docker containers on a home server.

## What It Does

This project gives you a single place to:

- inspect running and stopped containers
- start, stop, and restart containers
- read container logs in a terminal-style viewer
- review alerts stored locally in JSON
- run maintenance shortcuts like restarting stopped containers or pruning images

It is designed to work in two modes:

- `live` mode connects to the Docker socket and shows real container data
- `mock` mode falls back to demo data when Docker is unavailable

## Why This Exists

The goal is to have a practical homelab dashboard that still feels polished enough for a portfolio or demo. The UI stays responsive and visually consistent even when Docker is missing, so the project remains usable in more environments.

## Features

- Dashboard with CPU, RAM, disk, uptime, and container counts
- Live refresh polling
- Start, stop, and restart actions for containers
- Logs viewer with timestamped output
- Alert system with local JSON persistence
- Quick Actions panel for common maintenance tasks
- Environment-based login
- Mock mode when Docker is unavailable
- Responsive dark UI with glassmorphism styling

## Tech Stack

- Next.js 15
- TypeScript
- TailwindCSS
- Node.js route handlers
- `dockerode`
- Recharts

## How It Works

- `app/` contains pages, layouts, and API routes
- `components/` contains the reusable UI pieces
- `lib/docker.ts` decides whether to use live Docker or mock data
- `lib/store.ts` persists settings and alerts to JSON files
- `middleware.ts` protects authenticated routes with a signed session cookie

The app talks to its own API routes. Those routes either call Docker directly or return mock data, depending on whether the socket is available.

## Required Environment Variables

Copy `.env.example` to `.env` and adjust these values as needed:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `AUTH_SECRET`
- `SERVER_NAME`
- `MOCK_DOCKER`
- `REFRESH_INTERVAL_SECONDS`
- `ALERT_CPU_THRESHOLD`
- `ALERT_DISK_THRESHOLD`

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and log in with the credentials from `.env`.

## Docker Deployment

The default compose setup expects the Docker socket at `/var/run/docker.sock`.

Build and start:

```bash
docker compose up -d --build
```

If the socket cannot be accessed, the app automatically switches to mock mode.

## Repository Notes

- `data/.gitkeep` keeps the local persistence directory in the repo
- runtime JSON files under `data/` are ignored
- build artifacts like `.next/` and `node_modules/` are not committed

## Future Improvements

- WebSocket-based real-time updates
- Alert acknowledgement workflow
- Per-container resource charts
- Persistent user management
- Multi-server support
- Metric history stored in a lightweight database
- Dark/light theme toggle
