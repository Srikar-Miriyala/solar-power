# SunSight Agent MVP Status

## Completed Setup
- **Frontend**: Next.js + Tailwind + Leaflet + Recharts initialized in `/frontend`.
- **Backend**: FastAPI app initialized in `/backend`.
- **Model**: Baseline Linear Regression model implemented.
- **Data Pipeline**: Synthetic data generator script created.

## Recent Updates
- **UI Overhaul**: Implemented "Apple Glass" premium design with light mode, glassmorphism, and smoother animations.
- **Components**: Upgraded `KPICard`, `ForecastChart`, and `Map` with new styling.
- **Features**: Added Location Search (mock) and Retrain button to the dashboard.
- **Fixes**: Resolved hydration errors by moving data generation to `useEffect` and ensuring consistent server/client rendering.

## How to Run
1. Run the development server script:
   ```powershell
   .\run_dev.ps1
   ```
   *If that fails, run these commands manually in separate terminals:*
   *   **Backend**: `cd backend; .\venv\Scripts\activate; uvicorn app.main:app --reload --port 8000`
   *   **Frontend**: `cd frontend; npm run dev`

2. Open [http://localhost:3000](http://localhost:3000) to view the dashboard.
3. The backend API will be available at [http://localhost:8000](http://localhost:8000).
