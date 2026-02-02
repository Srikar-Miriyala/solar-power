# SunSight Agent: Solar Output Forecasting System

SunSight Agent is an autonomous engineering & research system designed to build, validate, and maintain a production-grade solar-output forecasting system.

## Product Vision
A web + PWA application for solar farm operators and home energy managers to forecast PV output, visualize cloud movement, and get decisions for battery/grid operations.

## Tech Stack
- **Frontend**: Next.js (React) + Tailwind CSS + Leaflet (Maps)
- **Backend**: FastAPI (Python) for ML inference & API
- **Database**: TimescaleDB (Time-series), Postgres (Metadata)
- **ML Ops**: PyTorch, MLflow, DVC
- **Infrastructure**: Docker, Kubernetes

## Key Features
- **Real-time Forecasting**: 1h, 6h, 24h horizons.
- **Visualizations**: Live cloud maps, predicted vs actual charts.
- **Decision Support**: Battery charge/discharge recommendations.
- **API**: REST & WebSocket endpoints for integration.

## Project Structure
- `/frontend`: Next.js Web Application
- `/backend`: FastAPI Service
- `/ml`: Machine Learning Pipelines & Experiments
- `/data`: Local data storage (simulated/real)
- `/infra`: Docker/K8s configurations
