import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer

class HousingModel:
    def __init__(self):
        self.model = None
        self.preprocessor = None
        self.feature_names = None
        
    def train(self, df, target_col='Price_INR'):
        """
        Trains a Random Forest Regressor on the provided dataframe.
        """
        import time
        start = time.time()
        print("Training model...")
        
        # Drop non-feature columns
        drop_cols = [target_col, 'id']
        X = df.drop(columns=[c for c in drop_cols if c in df.columns])
        y = df[target_col]
        
        # Identify numerical and categorical columns
        self.num_cols = X.select_dtypes(include=['number']).columns.tolist()
        self.cat_cols = X.select_dtypes(include=['object', 'category']).columns.tolist()
        
        # Create preprocessor
        numeric_transformer = Pipeline(steps=[
            ('imputer', SimpleImputer(strategy='median')),
            ('scaler', StandardScaler())
        ])
        
        categorical_transformer = Pipeline(steps=[
            ('imputer', SimpleImputer(strategy='most_frequent')),
            ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
        ])
        
        self.preprocessor = ColumnTransformer(
            transformers=[
                ('num', numeric_transformer, self.num_cols),
                ('cat', categorical_transformer, self.cat_cols)
            ])
            
        # Create pipeline — 50 trees with parallel jobs for speed
        self.model = Pipeline(steps=[
            ('preprocessor', self.preprocessor),
            ('regressor', RandomForestRegressor(n_estimators=50, random_state=42, n_jobs=-1))
        ])
        
        # Train model
        self.model.fit(X, y)
        elapsed = time.time() - start
        print(f"Model training complete in {elapsed:.1f}s")
        
    def predict(self, input_data):
        """
        Predicts house price given input data.
        Returns prediction, confidence interval, and top features.
        """
        if self.model is None:
            raise ValueError("Model is not trained yet.")
            
        # Convert dict to DataFrame
        df_input = pd.DataFrame([input_data])
        
        # Ensure all required columns are present
        for col in self.num_cols:
            if col not in df_input.columns:
                df_input[col] = 0
                
        for col in self.cat_cols:
            if col not in df_input.columns:
                df_input[col] = "None"
                
        df_input = df_input[self.num_cols + self.cat_cols]
        
        # Predict
        prediction = float(self.model.predict(df_input)[0])
        
        # Estimate confidence interval (simple heuristic for this example: +/- 10%)
        rf = self.model.named_steps['regressor']
        
        # Get predictions from all trees
        X_transformed = self.model.named_steps['preprocessor'].transform(df_input)
        tree_preds = [tree.predict(X_transformed)[0] for tree in rf.estimators_]
        
        std_dev = float(np.std(tree_preds))
        conf_interval = {
            "lower": max(0, prediction - 1.96 * std_dev),
            "upper": prediction + 1.96 * std_dev
        }
        
        # Get feature importances
        importances = rf.feature_importances_
        
        # Get feature names after one-hot encoding
        cat_encoder = self.model.named_steps['preprocessor'].named_transformers_['cat'].named_steps['onehot']
        cat_features = cat_encoder.get_feature_names_out(self.cat_cols).tolist()
        all_features = self.num_cols + cat_features
        
        # Match importances to features
        feature_importance = [{"feature": f, "importance": float(imp)} for f, imp in zip(all_features, importances)]
        feature_importance = sorted(feature_importance, key=lambda x: x['importance'], reverse=True)
        
        # Try to aggregate one-hot encoded features back to original categories
        agg_importance = {}
        for fi in feature_importance:
            feat_name = fi['feature']
            base_feat = feat_name.split('_')[0] if '_' in feat_name else feat_name
            if base_feat in self.cat_cols:
                agg_importance[base_feat] = agg_importance.get(base_feat, 0) + fi['importance']
            else:
                agg_importance[base_feat] = fi['importance']
                
        top_3 = sorted([{"feature": k, "importance": v} for k, v in agg_importance.items()], 
                       key=lambda x: x['importance'], reverse=True)[:3]
        
        return {
            "predicted_price": prediction,
            "confidence_interval": conf_interval,
            "top_influential_features": top_3
        }
