# HeliosGPU ☀️

Interactive, GPU-accelerated solar position and terrain shadow simulation for any coordinate on Earth.

🔗 **Live demo:** [helios-gpu-three.vercel.app](https://helios-gpu-three.vercel.app)

---

## Modes

| Mode        | Description                                                                               | Preview                       |
| ----------- | ----------------------------------------------------------------------------------------- | ----------------------------- |
| **Globe**   | Planetary CesiumJS visualization with dynamic day/night terminator and global coordinates | _[Screenshot: Globe View]_    |
| **3D Map**  | Tilted perspective map with high-resolution satellite imagery and terrain depth           | _[Screenshot: 3D Map View]_   |
| **Sky**     | Hemispherical local sky dome with celestial sun position, compass rose, and solar arc     | _[Screenshot: Sky Dome View]_ |
| **Shadows** | WebGPU-powered terrain elevation rendering with real-time raymarched cast shadows         | _[Screenshot: Shadows View]_  |

---

## Features

- **Solar Position Engine**: Real-time solar altitude and azimuth calculations for any date, time, and latitude/longitude coordinates.
- **Physics-Based Timeline Scrubber**: Interactive day timeline with sunrise, solar noon, sunset indicators, and timezone/DST-aware scrubbing.
- **WebGPU Terrain Shadows**: Client-side GPU compute shader performing raymarching over digital elevation model (DEM) grids to produce terrain shadow masks.
- **Elevation Color Ramp**: Procedural slope and elevation shading blending vegetation, rock strata, and alpine snow caps based on normalized terrain height.
- **Authentication & Saved Locations**: Email + password login with bcrypt (cost 12), JWT httpOnly cookies, and rotating refresh tokens. **Login is required** to use the app. After registering or signing in, locations can be saved to your account and recalled from the "My Locations" menu.
- **Four Cohesive Viewports**: Seamless switching across Globe, 3D Map, Sky, and Shadows view modes with shared time and location state.

---

## Tech Stack

### Frontend

- **Framework**: React 19, Vite 7
- **3D & Planetary Rendering**: CesiumJS, Three.js (`@react-three/fiber`, `@react-three/drei`)
- **Compute & Shaders**: WebGPU (WGSL compute and render pipelines)
- **State Management**: Zustand
- **Animations & UI**: `@react-spring/web`, Framer Motion, Tailwind CSS, Lucide Icons
- **Astronomical & Date Math**: SunCalc, Luxon
- **DEM Parsing**: `geotiff`, `lerc`

### Backend (Required)

- **Runtime**: Node.js, Express 5
- **Database**: MySQL 8 (`mysql2/promise`)
- **Security & Middleware**: Helmet, CORS, Express Rate Limit, Morgan, Multer
- **Solar Calculations**: SunCalc, `date-fns`

---

## Setup & Running

### Prerequisites

- Node.js ≥ 18
- Modern browser with WebGPU support (Chrome 113+, Edge 113+, Safari 18+) for Shadows mode

### 1. Frontend Setup

```bash
cd frontend

# Copy environment template
cp .env.example .env
# (Optional) Add your Cesium Ion access token to VITE_CESIUM_TOKEN in .env

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will run at `http://localhost:5173`.

### 2. Backend Setup (Required)

> **Login is required** to use the app. The backend must be running.

```bash
cd backend

# Copy environment template
cp .env.example .env
# Configure PORT, DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
# Set JWT_ACCESS_SECRET and JWT_REFRESH_SECRET (each ≥ 32 chars)

# Install dependencies
npm install

# Start backend server
npm start
```

#### Demo credentials

Register any email/password via the sign-up tab on first run. There is no seeded demo account — create your own.

> **Production note**: If frontend and backend are on different domains, set `COOKIE_SECURE=true`, `COOKIE_SAMESITE=none`, and `CLIENT_ORIGIN` to your frontend URL in the backend `.env`.

Or start MySQL using Docker:

```bash
cd database
docker compose up -d
```

---

## Architecture

```
                 ┌────────────────────────────────────────┐
                 │       HeliosGPU Web Application        │
                 │              (React 19)                │
                 └───────────────────┬────────────────────┘
                                     │
           ┌─────────────────────────┼─────────────────────────┐
           │                         │                         │
     ┌─────▼──────┐            ┌─────▼──────┐            ┌─────▼──────┐
     │  CesiumJS  │            │  Three.js  │            │   WebGPU   │
     │ Globe & 3D │            │  Sky Dome  │            │  Compute & │
     │    Map     │            │  Solar Arc │            │   Render   │
     └─────┬──────┘            └─────┬──────┘            └─────┬──────┘
           │                         │                         │
           └─────────────────────────┼─────────────────────────┘
                                     │
                        ┌────────────▼───────────┐
                        │   Zustand State Store  │
                        │ (Coords, Time, SunPos) │
                        └────────────┬───────────┘
                                     │
                    ┌────────────────┴────────────────┐
                    │                                 │
           ┌────────▼────────┐               ┌────────▼────────┐
           │ Open-Meteo API  │               │ Node.js Backend │
           │  (Client-side   │               │   (Optional /   │
           │   Geocoding)    │               │  MySQL Storage) │
           └─────────────────┘               └─────────────────┘
```

- **Client-Centric Compute**: All solar geometry calculations, terrain tile fetching, and shadow raymarching run directly in the client browser.
- **Unified Store**: `useHeliosStore` orchestrates view mode, date/time, solar angles, and coordinates across all three rendering runtimes (Cesium, Three.js, WebGPU).
- **Auth-Gated App**: The app requires login. No Cesium tiles, WebGPU workers, or API calls are made until authentication is confirmed.

---

## Limitations

- **Terrain-Only Shadows**: Shadow computation is performed exclusively on terrain elevation rasters. Building structures, vegetation canopy, and urban infrastructure shadows are not modeled.
- **Approximate Raymarch**: Shadows are generated via raymarching over a discretized elevation grid with stepping increments; results are visual approximations designed for interactive exploration.
- **WebGPU Dependency**: Shadows mode requires browser WebGPU support. On browsers lacking WebGPU, Globe, 3D Map, and Sky modes remain fully functional, while Shadows mode displays a fallback notice.
- **Backend Required**: The backend (Node.js / MySQL) must be running. Login is enforced before any tiles, API calls, or GPU resources are loaded.
- **Authentication Scope (v1)**: Email verification, password reset, OAuth social logins, and refresh token rotation across multiple concurrent devices are out of scope for v1. Zero tokens are stored in `localStorage`. Cross-domain production hosting requires `SameSite=None; Secure` and `COOKIE_SECURE=true`.

---

## API & Data Attributions

- **[CesiumJS](https://cesium.com/)**: 3D globe and virtual globe rendering engine.
- **[ArcGIS / Esri](https://www.esri.com/)**: World Imagery satellite basemap tiles.
- **[Open-Meteo](https://open-meteo.com/)**: Geocoding search API and weather data.
- **[AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)**: Mapzen / Nextzen elevation tiles for terrain relief.
- **[OpenStreetMap](https://www.openstreetmap.org/)**: Map data and cartography contributors.

---

## Deployment

- **Frontend:** Vercel (`https://helios-gpu-three.vercel.app`)
- **Backend:** Render (Node.js + MySQL)

---

## Author

Devneal Bharati | [LinkedIn](https://www.linkedin.com/in/devneal-bharati)
