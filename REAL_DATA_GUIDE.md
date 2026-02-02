# Moving from Synthetic to Real-World Data

To transition SunSight from a simulation prototype to a real-world solar forecasting tool, you need to replace the random number generators with real data sources.

## 1. Weather Data Integration (The Input)
Solar forecasting relies heavily on accurate weather data (Irradiance, Temperature, Cloud Cover).

**Action:** Integrate a Weather API.
*   **Providers:** OpenWeatherMap (free tier available), Solcast (specialized for solar), Visual Crossing.
*   **Implementation:**
    *   Create a service in the backend to fetch live weather for the requested `lat`/`lng`.
    *   You will need an **API Key** from one of these providers.

## 2. Solar Modeling (The Logic)
Instead of "guessing" the power output based on a sine wave, you need a physics-based or ML model.

**Option A: Physics-Based (PVLib)**
*   Use the `pvlib` python library.
*   **Inputs:** Weather data (GHI, DNI, Temperature), Panel specifications (Tilt, Azimuth, Capacity).
*   **Output:** Accurate power generation in Watts.

**Option B: Machine Learning**
*   Train a model (XGBoost/LSTM) on *historical* data from the specific site.
*   **Inputs:** Historical weather + Historical power output.
*   **Output:** Predicted power.

## 3. Backend Changes (`main.py`)
Currently, `main.py` generates random numbers. You need to update the `/forecast` endpoint:

```python
# Pseudo-code for main.py update
@app.get("/forecast")
def get_forecast(lat: float, lng: float):
    # 1. Fetch real weather
    weather = weather_service.get_current_weather(lat, lng)
    
    # 2. Feed into model
    power_output = solar_model.predict(
        irradiance=weather.ghi,
        temperature=weather.temp,
        capacity=5.0 # MW
    )
    
    return {"predicted_power_kw": power_output}
```

## 4. Frontend Changes
The frontend is already designed to accept dynamic data!
*   **Remove Disclaimers:** Once real data is flowing, remove the "Synthetic Data" badges.
*   **Error Handling:** Add better error handling for API limits or network timeouts.

## Recommended Next Step
If you have an OpenWeatherMap API key, we can implement the **Weather Service** right now.
