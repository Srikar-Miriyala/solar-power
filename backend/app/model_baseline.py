import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error
import joblib
import os

class BaselineModel:
    def __init__(self):
        self.model = LinearRegression()
        
    def prepare_features(self, df, horizon_hours=1):
        """
        Create lag features for the baseline model.
        """
        df_processed = df.copy()
        
        # Target: Future power output
        # We want to predict power at t + horizon
        # But for training, we shift the target back to align with features at t
        # Actually, standard way: Features at t, Target at t+horizon
        
        target_col = f'power_kw_plus_{horizon_hours}h'
        steps = int(horizon_hours * 4) # 15 min intervals
        
        df_processed['target'] = df_processed['power_kw'].shift(-steps)
        
        # Features: Current power, and power 24h ago (persistence)
        df_processed['power_lag_0'] = df_processed['power_kw']
        df_processed['power_lag_24h'] = df_processed['power_kw'].shift(24 * 4)
        
        # Drop NaNs created by shifting
        df_processed = df_processed.dropna()
        
        return df_processed
        
    def train(self, df, horizon_hours=1):
        print(f"Training baseline model for {horizon_hours}h horizon...")
        data = self.prepare_features(df, horizon_hours)
        
        X = data[['power_lag_0', 'power_lag_24h']]
        y = data['target']
        
        # Simple time-based split
        train_size = int(len(data) * 0.8)
        X_train, X_test = X.iloc[:train_size], X.iloc[train_size:]
        y_train, y_test = y.iloc[:train_size], y.iloc[train_size:]
        
        self.model.fit(X_train, y_train)
        
        preds = self.model.predict(X_test)
        rmse = np.sqrt(mean_squared_error(y_test, preds))
        print(f"Horizon {horizon_hours}h - RMSE: {rmse:.2f} kW")
        
        return rmse
        
    def save(self, filepath):
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        joblib.dump(self.model, filepath)
        print(f"Model saved to {filepath}")
        
    def load(self, filepath):
        self.model = joblib.load(filepath)

if __name__ == "__main__":
    # Test run
    data_path = os.path.join(os.path.dirname(__file__), "../../data/raw/pv_output.csv")
    if os.path.exists(data_path):
        df = pd.read_csv(data_path, index_col=0, parse_dates=True)
        model = BaselineModel()
        model.train(df, horizon_hours=1)
    else:
        print("Data file not found. Run ingest_data.py first.")
