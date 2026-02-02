# SunSight Agent Implementation Plan

## Phase 1: Foundation & MVP (Current)
- [ ] **Project Setup**: Initialize Git, Monorepo structure (Frontend, Backend, ML).
- [ ] **Frontend Skeleton**: Next.js + Tailwind setup.
- [ ] **Backend Skeleton**: FastAPI + Basic Endpoints.
- [ ] **Data Ingestion (MVP)**: Script to generate synthetic PV data & fetch sample satellite tiles.
- [ ] **Baseline Model**: Simple LSTM or Persistence model.
- [ ] **Dashboard v1**: Map view + Chart component.

## Phase 2: Core ML & Data Pipeline
- [ ] **Data Pipeline**: Airflow/Prefect DAGs for weather/satellite ingestion.
- [ ] **Advanced Model**: CNN-LSTM implementation.
- [ ] **Experiment Tracking**: MLflow integration.
- [ ] **Database**: TimescaleDB setup for telemetry.

## Phase 3: Production & Polish
- [ ] **Real-time Inference**: WebSocket integration.
- [ ] **Battery Optimization**: Logic for charge/discharge recommendations.
- [ ] **Deployment**: Docker Compose & K8s manifests.
- [ ] **CI/CD**: GitHub Actions.

## Phase 4: Advanced Features
- [ ] **Multi-site Support**.
- [ ] **Uncertainty Estimation**.
- [ ] **Edge Deployment**.
