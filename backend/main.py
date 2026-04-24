import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, List
import uuid

from data_loader import load_and_clean_data, get_data_summary
from eda import get_correlation_matrix, get_price_distribution, get_average_price_by_category
from model import HousingModel

app = FastAPI(title="EstateIQ API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
df = None
ml_model = None

@app.on_event("startup")
def startup_event():
    global df, ml_model
    # Load data
    df = load_and_clean_data()
    
    # Train model
    ml_model = HousingModel()
    ml_model.train(df)

@app.get("/")
def read_root():
    return {"message": "Welcome to EstateIQ API"}

@app.get("/data/summary")
def data_summary():
    if df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    return get_data_summary(df)

@app.get("/eda/correlation")
def eda_correlation():
    if df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    return get_correlation_matrix(df)

@app.get("/eda/price-distribution")
def eda_price_distribution():
    if df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    return get_price_distribution(df)

@app.get("/eda/price-by-category")
def eda_price_by_category(column: str = Query(..., description="Categorical column to group by")):
    if df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    if column not in df.columns:
        raise HTTPException(status_code=400, detail=f"Column '{column}' not found")
    return get_average_price_by_category(df, column)

@app.post("/predict")
def predict_price(property_data: Dict[str, Any]):
    if ml_model is None:
        raise HTTPException(status_code=500, detail="Model not trained")
    try:
        result = ml_model.predict(property_data)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ================= CRUD Operations =================

@app.get("/admin/properties")
def get_properties(skip: int = 0, limit: int = 100):
    if df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    records = df.to_dict(orient="records")
    return records[skip : skip + limit]

@app.post("/admin/properties")
def create_property(prop: Dict[str, Any]):
    global df, ml_model
    if 'id' not in prop or not prop['id']:
        prop['id'] = str(uuid.uuid4())
    
    # Append to dataframe
    new_df = pd.DataFrame([prop])
    df = pd.concat([new_df, df], ignore_index=True)
    return prop

@app.put("/admin/properties/{prop_id}")
def update_property(prop_id: str, prop: Dict[str, Any]):
    global df
    if prop_id not in df['id'].values:
        raise HTTPException(status_code=404, detail="Property not found")
    
    # Update row
    idx = df.index[df['id'] == prop_id][0]
    for key, value in prop.items():
        if key in df.columns:
            df.at[idx, key] = value
    
    return df.iloc[idx].to_dict()

@app.delete("/admin/properties/{prop_id}")
def delete_property(prop_id: str):
    global df
    if prop_id not in df['id'].values:
        raise HTTPException(status_code=404, detail="Property not found")
    
    df = df[df['id'] != prop_id]
    return {"status": "success", "message": f"Property {prop_id} deleted"}

@app.post("/admin/retrain")
def retrain_model():
    global ml_model, df
    try:
        ml_model.train(df)
        return {"status": "success", "message": "Model retrained successfully with latest data."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retraining model: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
