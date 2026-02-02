import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os

def generate_synthetic_pv_data(start_date, end_date, freq='15T'):
    """
    Generates synthetic PV output data based on simple solar geometry and random noise.
    """
    date_range = pd.date_range(start=start_date, end=end_date, freq=freq)
    df = pd.DataFrame(index=date_range)
    
    # Simple synthetic generation:
    # 1. Day/Night cycle based on hour
    # 2. Seasonality (simplified)
    # 3. Random cloud cover noise
    
    df['hour'] = df.index.hour
    df['day_of_year'] = df.index.dayofyear
    
    # Peak solar hours roughly 6am to 6pm
    # Simple parabola for daily cycle
    df['solar_elevation'] = np.sin((df['hour'] - 6) * np.pi / 12)
    df.loc[df['solar_elevation'] < 0, 'solar_elevation'] = 0
    
    # Base capacity (e.g., 100kW plant)
    capacity = 100
    
    # Clear sky radiation approximation
    df['clear_sky_power'] = capacity * df['solar_elevation']
    
    # Add random cloud noise (0 to 1, where 1 is clear, 0 is fully blocked)
    # Autocorrelated noise to simulate passing clouds
    noise = np.random.normal(0, 1, len(df))
    # Smooth noise to simulate cloud persistence
    cloud_factor = pd.Series(noise).rolling(window=4, min_periods=1).mean().values
    # Normalize to [0.2, 1.0] range roughly
    cloud_factor = (cloud_factor - cloud_factor.min()) / (cloud_factor.max() - cloud_factor.min()) * 0.8 + 0.2
    
    df['power_kw'] = df['clear_sky_power'] * cloud_factor
    
    # Add some measurement noise
    df['power_kw'] += np.random.normal(0, 0.5, len(df))
    df.loc[df['power_kw'] < 0, 'power_kw'] = 0
    
    return df[['power_kw']]

def save_data(df, filepath):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    df.to_csv(filepath)
    print(f"Saved {len(df)} records to {filepath}")

if __name__ == "__main__":
    start = datetime.now() - timedelta(days=30)
    end = datetime.now()
    print(f"Generating data from {start} to {end}...")
    
    df = generate_synthetic_pv_data(start, end)
    
    data_dir = os.path.join(os.path.dirname(__file__), "../../data/raw")
    save_path = os.path.join(data_dir, "pv_output.csv")
    
    save_data(df, save_path)
