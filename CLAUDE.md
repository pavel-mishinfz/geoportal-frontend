# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Frontend for a geospatial system that detects man-made objects and performs land segmentation. Users draw polygons on a map, fetch satellite imagery for those areas, and trigger AI analysis to visualize detection results.

## Commands

```bash
npm start          # Dev server (port 3000)
npm run build      # Production build
npm test           # Run tests (Jest via Create React App)
npm test -- --testPathPattern=<pattern>  # Run a single test file
```

## Architecture

**Stack**: React 18, React Router DOM 7, Axios, Yandex Maps (`@pbe/react-yandex-maps`), Create React App (no TypeScript).

**Structure**:
- `src/pages/` — Route-level components (`Main.jsx`, `Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx`, `RegisterSuccess.jsx`)
- `src/components/` — Reusable components (`MapComponent`, `Sidebar`, `PolygonItem`, `DetectionLayer`, `Modal`, `Loader`)
- `src/css/` — Per-component stylesheets
- `public/assets/` — SVG icons (pencil, trash, save, cancel)

**Routing** (`App.jsx`): `/` → `Main` (auth-protected), plus auth pages at `/login`, `/register`, `/register-success`, `/forgot-password`, `/reset-password?token=X`.

## Multi-Service Backend

The app talks to four backend services, all on `window.location.hostname`:

| Port | Service |
|------|---------|
| 8000 | Areas/Polygons CRUD |
| 8001 | Satellite images |
| 8002 | Detection/AI analysis |
| 8003 | Auth (FastAPI Users + JWT) |

All authenticated requests pass `Authorization: Bearer <token>` header. The token is stored in `sessionStorage` and retrieved with `sessionStorage.getItem('authToken')`.

Environment variables (`.env`):
- `REACT_APP_YMAP_API_KEY` — Yandex Maps API key
- `REACT_APP_HOSTNAME` — fallback hostname (currently unused in favour of `window.location.hostname`)

## Authentication Flow

1. Login POSTs to `8003/auth/jwt/login` (form-encoded), receives JWT, manually decodes payload via `atob` to extract `sub` (userId) and `group_id`, stores in `sessionStorage`.
2. `Main.jsx` calls `8003/users/me` on mount to verify the token; redirects to `/login` on 401.
3. Logout POSTs to `8003/auth/jwt/logout` then clears `sessionStorage`.

## State Management in Main.jsx

All application state lives in `Main.jsx` (~24 `useState` hooks) and is passed down as props. There is no Context API or external state library. Key state groups:
- Polygon drawing/editing: `polygonCoordinates`, `isAddingPolygon`, `isEditing`, `selectedPolygonId`
- Cached data: `polygonImagesCache` (keyed by polygon_id), `detectionResultsCache` (keyed by polygon_id)
- Current user: `currentUser` (object with `id`, `group_id`, etc.)

## Key Behavioural Notes

- **Cascade delete**: Deleting a polygon also calls DELETE on images (8001) and analysis (8002) for that polygon before deleting the polygon itself (8000).
- **Map defaults**: Centered on `[54.187433, 45.183938]` (Mordovia, Russia), zoom 9.
- **Polygon drawing**: Clicking the map appends vertices to `polygonCoordinates`; saving requires ≥ 3 points.
- **UI language**: Russian (hardcoded, no i18n).
