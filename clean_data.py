import pandas as pd
import numpy as np

# 1. Load the raw dataset
df = pd.read_csv('owid-co2-data.csv')

# 2. Drop noise: Remove non-country aggregate entities (e.g., 'World', 'High-income countries')
# Valid countries always have a 3-letter ISO code.
df_clean = df.dropna(subset=['iso_code']).copy()

# 3. Drop historical noise: Keep recent relevant years (e.g., 1990 onwards)
df_clean = df_clean[df_clean['year'] >= 1990]

# 4. Select primary feature columns for model training and dashboard visualizers
selected_columns = [
    'country', 'iso_code', 'year', 'co2', 'co2_per_capita',
    'gdp', 'population', 'primary_energy_consumption',
    'coal_co2', 'oil_co2', 'gas_co2', 'flaring_co2', 'cement_co2'
]
# Retain only available columns from our list
available_cols = [col for col in selected_columns if col in df_clean.columns]
df_clean = df_clean[available_cols]

# 5. Handle Critical Nulls: Drop rows where our main target variable (co2) is missing
df_clean = df_clean.dropna(subset=['co2'])

# 6. Smart Imputation for Numeric Features:
# A. Fuel breakdown emissions (coal, oil, gas, etc.) -> fill NaN with 0 (indicates no significant emissions recorded)
fuel_cols = ['coal_co2', 'oil_co2', 'gas_co2', 'flaring_co2', 'cement_co2']
for col in fuel_cols:
    if col in df_clean.columns:
        df_clean[col] = df_clean[col].fillna(0)

# B. Economic & Energy indicators (gdp, population, energy consumption) -> Interpolate linearly per country, then backward/forward fill
indicator_cols = ['gdp', 'population', 'primary_energy_consumption', 'co2_per_capita']
for col in indicator_cols:
    if col in df_clean.columns:
        # Interpolate missing values temporally for each country
        df_clean[col] = df_clean.groupby('country')[col].transform(lambda x: x.interpolate(method='linear'))
        # Fill remaining boundary NaNs (if any remain at start/end of a country's timeline)
        df_clean[col] = df_clean.groupby('country')[col].transform(lambda x: x.bfill().ffill())

# 7. Remove Extreme Outliers / Noise (Optional scaling safety check)
# Keep data where essential metrics are non-negative
df_clean = df_clean[df_clean['co2'] >= 0]

# Fill any remaining isolated NaNs with 0
df_clean = df_clean.fillna(0)

# 8. Export clean, noise-reduced output files
df_clean.to_csv('cleaned_ml_data.csv', index=False)
df_clean.to_json('dashboard_data.json', orient='records')

print("--- Data Cleaning Pipeline Completed ---")
print(f"Original shape: {df.shape}")
print(f"Cleaned shape: {df_clean.shape}")
print(f"Remaining null values: {df_clean.isnull().sum().sum()}")