from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import joblib
import os
import numpy as np
from datetime import datetime
from app.services.weather_service import WeatherService

app = FastAPI(
    title="SunSight API",
    description="Solar Output Forecasting API",
    version="0.1.0"
)

origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global model variable
model = None
MODEL_PATH = os.path.join(os.path.dirname(__file__), "../../models/baseline_1h.joblib")
weather_service = WeatherService()

class ForecastRequest(BaseModel):
    site_id: str
    timestamp: datetime

class ForecastResponse(BaseModel):
    site_id: str
    timestamp: datetime
    horizon: str
    predicted_power_kw: float
    uncertainty_lower: float
    uncertainty_upper: float
    is_real_data: bool = False
    weather_details: dict = {}

@app.on_event("startup")
def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print(f"Loaded model from {MODEL_PATH}")
    else:
        print(f"Warning: Model not found at {MODEL_PATH}")

@app.get("/")
def read_root():
    return {"message": "Welcome to SunSight API"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

@app.get("/api/v1/sites/{site_id}/forecast", response_model=ForecastResponse)
async def get_forecast(
    site_id: str, 
    horizon: str = "1h", 
    location: str = "Jaipur",
    lat: float = None,
    lng: float = None
):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    # Default values (Mock)
    seed = sum(ord(c) for c in location) 
    np.random.seed(seed)
    base_power = 50.0 + (seed % 20)
    
    is_real_data = False
    weather_details = {
        "cloud_opacity": seed % 60,
        "temperature": 25 + (seed % 10),
        "ghi": 500 + (seed % 500)
    }

    # Try to get real weather data
    real_weather = None
    if lat is not None and lng is not None:
        real_weather = await weather_service.get_current_weather(lat, lng)
    
    if real_weather:
        # USE REAL DATA FROM SOLCAST
        is_real_data = True
        weather_details = real_weather
        
        ghi = real_weather.get('ghi', 0)
        cloud_opacity = real_weather.get('cloud_opacity', 0)
        temp = real_weather.get('temperature', 25)
        
        # Capacity of our farm is 5 MW = 5000 kW
        capacity_kw = 5000
        
        # Temperature coefficient (panels lose efficiency as they get hot)
        # Approx -0.4% per degree above 25C
        temp_loss = max(0, (temp - 25) * 0.004)
        
        # Performance Ratio (system losses like inverter, wiring) ~ 0.85
        pr = 0.85 * (1 - temp_loss)
        
        # Calculate Power
        # If GHI is 0 (night), power is 0.
        current_power = capacity_kw * (ghi / 1000.0) * pr
        
        print(f"Using Solcast Real Data: GHI={ghi}W/m2, Clouds={cloud_opacity}%, Power={current_power:.2f}kW")
        
        # Override base_power for the "mock history" to align with current scale
        base_power = current_power if current_power > 0 else 0
        
    else:
        # USE SYNTHETIC DATA (Fallback)
        current_noise = np.random.normal(0, 5)
        current_power = base_power + current_noise
    
    # Prepare features for the ML model (mocking history for now)
    lag_24h_power = base_power + np.random.normal(0, 5)
    features = pd.DataFrame([[current_power, lag_24h_power]], columns=['power_lag_0', 'power_lag_24h'])
    
    prediction = model.predict(features)[0]
    
    # If using real physics, prefer that over the ML model for "current" prediction if we have it
    if is_real_data:
        prediction = current_power
    else:
        prediction = max(0, prediction) # Clip negative values
    
    # Simple uncertainty
    uncertainty = prediction * 0.1
    
    return {
        "site_id": site_id,
        "timestamp": datetime.now(),
        "horizon": horizon,
        "predicted_power_kw": round(prediction, 2),
        "uncertainty_lower": round(max(0, prediction - uncertainty), 2),
        "uncertainty_upper": round(prediction + uncertainty, 2),
        "is_real_data": is_real_data,
        "weather_details": weather_details
    }

@app.post("/api/v1/retrain")
def retrain_model():
    from app.train import train_baseline
    success = train_baseline()
    if success:
        load_model() # Reload the model
        return {"status": "success", "message": "Model retrained and reloaded"}
    else:
        raise HTTPException(status_code=500, detail="Training failed")
