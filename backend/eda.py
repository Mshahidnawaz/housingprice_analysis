import pandas as pd
import numpy as np

def get_correlation_matrix(df, target_col='Price_INR'):
    """
    Computes correlation matrix between numerical features and price.
    """
    num_df = df.select_dtypes(include=['number'])
    corr_matrix = num_df.corr()
    
    # Get top 5 features most correlated with target
    if target_col in corr_matrix.columns:
        # Drop the target itself
        target_corr = corr_matrix[target_col].drop(target_col)
        top_5 = target_corr.abs().sort_values(ascending=False).head(5)
        top_5_features = [{"feature": k, "correlation": float(v)} for k, v in top_5.items()]
    else:
        top_5_features = []
        
    return {
        "matrix": corr_matrix.to_dict(),
        "top_5_correlated": top_5_features
    }

def get_price_distribution(df, target_col='Price_INR', bins=20):
    """
    Computes price distribution bins for histogram.
    """
    if target_col not in df.columns:
        return []
        
    counts, bin_edges = np.histogram(df[target_col].dropna(), bins=bins)
    
    distribution = []
    for i in range(len(counts)):
        distribution.append({
            "bin_start": float(bin_edges[i]),
            "bin_end": float(bin_edges[i+1]),
            "count": int(counts[i])
        })
        
    return distribution

def get_average_price_by_category(df, category_col, target_col='Price_INR'):
    """
    Computes average price grouped by a categorical variable.
    """
    if category_col not in df.columns or target_col not in df.columns:
        return []
        
    grouped = df.groupby(category_col)[target_col].mean().reset_index()
    grouped = grouped.sort_values(by=target_col, ascending=False)
    
    result = []
    for _, row in grouped.iterrows():
        result.append({
            "category": str(row[category_col]),
            "average_price": float(row[target_col])
        })
        
    return result
