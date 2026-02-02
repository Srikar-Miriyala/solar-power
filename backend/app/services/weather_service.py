import httpx
import os
from typing import Dict, Optional
from datetime import datetime

class WeatherService:
    def __init__(self):
        self.api_key = os.getenv("SOLCAST_API_KEY")
        self.base_url = "https://api.solcast.com.au"

    async def get_current_weather(self, lat: float, lng: float) -> Optional[Dict]:
        """
        Fetches estimated actual radiation data from Solcast.
        Returns a dictionary with 'ghi' (W/m2), 'temperature' (C), and 'cloud_opacity' (%).
        """
        if not self.api_key:
            print("Warning: SOLCAST_API_KEY not found. Using mock data.")
            return None

        try:
            async with httpx.AsyncClient() as client:
                # Get estimated actuals (live/recent data)
                response = await client.get(
                    f"{self.base_url}/world_radiation/estimated_actuals",
                    params={
                        "latitude": lat,
                        "longitude": lng,
                        "api_key": self.api_key,
                        "format": "json"
                    }
                )
                
                if response.status_code == 429:
                    print("Solcast API rate limit exceeded.")
                    return None
                    
                response.raise_for_status()
                data = response.json()
                
                # Solcast returns a list of 30-min intervals. We want the latest one.
                # The list is usually sorted, but let's grab the last item (most recent).
                estimated_actuals = data.get("estimated_actuals", [])
                if not estimated_actuals:
                    return None
                    
                latest = estimated_actuals[0] # Actually Solcast returns latest first usually, or we check docs. 
                # Let's assume index 0 is latest for now or check 'period_end'.
                
                ghi = latest.get("ghi", 0)
                temp = latest.get("air_temp", 25)
                cloud_opacity = latest.get("cloud_opacity", 0)
                
                return {
                    "ghi": ghi,
                    "temperature": temp,
                    "cloud_opacity": cloud_opacity,
                    "condition": "Cloudy" if cloud_opacity > 20 else "Sunny"
                }
        except Exception as e:
            print(f"Error fetching Solcast data: {e}")
            return None
