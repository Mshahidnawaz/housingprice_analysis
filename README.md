# India Housing Price Analysis & Prediction

A full-stack web application for analyzing and predicting housing prices across major Indian cities. Built with a FastAPI backend (Python, scikit-learn) and a React frontend (Vite, Tailwind CSS, Recharts).

## Features

- **📊 Dashboard Overview**: High-level market metrics and key factors influencing prices.
- **🔍 Explore Data**: Interactive charts showing price distributions and geographical trends.
- **🏡 Predict Price**: AI-powered estimator using a Random Forest Regressor to value properties based on user input.

## Tech Stack

- **Backend**: Python, FastAPI, Pandas, Scikit-learn
- **Frontend**: React, Vite, Tailwind CSS, Recharts, Lucide React

## Setup Instructions

### 1. Backend

Open a terminal and navigate to the `backend` directory:

```bash
cd backend
pip install -r requirements.txt
python main.py
```

The FastAPI server will start on `http://localhost:8000` and automatically train the model on startup.

### 2. Frontend

Open another terminal and navigate to the `frontend` directory:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server will start, typically on `http://localhost:5173`. Open this URL in your browser to view the app.
