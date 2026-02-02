import os
import pandas as pd
from app.model_baseline import BaselineModel

def train_baseline():
    data_path = os.path.join(os.path.dirname(__file__), "../../data/raw/pv_output.csv")
    model_path = os.path.join(os.path.dirname(__file__), "../../models/baseline_1h.joblib")
    
    if not os.path.exists(data_path):
        print(f"Data file not found at {data_path}")
        return False
        
    print("Loading data...")
    df = pd.read_csv(data_path, index_col=0, parse_dates=True)
    
    model = BaselineModel()
    rmse = model.train(df, horizon_hours=1)
    
    model.save(model_path)
    print(f"Training complete. RMSE: {rmse}")
    return True

if __name__ == "__main__":
    train_baseline()
