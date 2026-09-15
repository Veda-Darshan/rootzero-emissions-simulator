import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingRegressor

df = pd.read_csv('cleaned_ml_data.csv')
features = [
    'year', 'gdp', 'population', 'primary_energy_consumption',
    'coal_co2', 'oil_co2', 'gas_co2', 'flaring_co2', 'cement_co2'
]

X = df[features]
y = df['co2']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = GradientBoostingRegressor(n_estimators=120, learning_rate=0.08, max_depth=5, random_state=42)
model.fit(X_train, y_train)

# Compare predictions vs reality on 10 random holdout test records
predictions = model.predict(X_test)
comparison = pd.DataFrame({
    'Actual CO2 (Mt)': y_test.values,
    'Predicted CO2 (Mt)': np.round(predictions, 2),
    'Absolute Error (Mt)': np.round(np.abs(y_test.values - predictions), 2),
    'Accuracy %': np.round(100 - (np.abs(y_test.values - predictions) / y_test.values * 100), 2)
})

print(comparison.head(10).to_string(index=False))