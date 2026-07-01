import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report
from sklearn.tree import DecisionTreeClassifier, plot_tree
from sklearn.ensemble import RandomForestClassifier
import pickle
import os

# -----------------------------
# Ensure model directory exists
# -----------------------------
os.makedirs("model", exist_ok=True)

# -----------------------------
# Load Dataset
# -----------------------------
df = pd.read_csv("data/final_nutrition_dataset.csv")

print("✅ Dataset Loaded Successfully!")
print(df.head())

# -----------------------------
# Label Encoding
# -----------------------------
encode_cols = ["Gender", "Activity_Level", "Food_Preference", "Diet_Category"]
label_encoders = {}

for col in encode_cols:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col])
    label_encoders[col] = le

print("\n✅ Label Encoding Done!")
print(df.head())

# -----------------------------
# Feature & Target Split
# -----------------------------
X = df.drop(["Recommended_Foods", "Diet_Category", "Category"], axis=1)
y = df["Diet_Category"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.20, random_state=42
)

print("\n📌 Shapes:")
print("Train Data:", X_train.shape)
print("Test Data:", X_test.shape)

# -----------------------------
# Decision Tree Model
# -----------------------------
dt_model = DecisionTreeClassifier(random_state=42)
dt_model.fit(X_train, y_train)

dt_pred = dt_model.predict(X_test)
dt_acc = accuracy_score(y_test, dt_pred)

print("\n🌳 Decision Tree Accuracy:", round(dt_acc * 100, 2), "%")
print("\nDecision Tree Classification Report:\n", classification_report(y_test, dt_pred))

# ✅ Tree Visualization
plt.figure(figsize=(18,10))
plot_tree(dt_model, feature_names=X.columns, class_names=y.astype(str).unique(),
          filled=True, rounded=True, fontsize=8)
plt.title("Decision Tree Visualization")
plt.show()

# -----------------------------
# Random Forest Model
# -----------------------------
rf_model = RandomForestClassifier(random_state=42, n_estimators=200)
rf_model.fit(X_train, y_train)

rf_pred = rf_model.predict(X_test)
rf_acc = accuracy_score(y_test, rf_pred)

print("\n🌲 Random Forest Accuracy:", round(rf_acc * 100, 2), "%")
print("\nRandom Forest Classification Report:\n", classification_report(y_test, rf_pred))

# -----------------------------
# Feature Importance Plot
# -----------------------------
feat_importance = pd.Series(rf_model.feature_importances_, index=X.columns)
feat_importance.sort_values().plot(kind='barh', figsize=(8,5))
plt.title("Feature Importance - Random Forest")
plt.show()

# -----------------------------
# ✅ Save Model + Label Encoders
# -----------------------------
pickle.dump(rf_model, open("model/diet_recommendation_model.pkl", "wb"))
pickle.dump(label_encoders, open("model/label_encoders.pkl", "wb"))
print("\n✅ Model & Label Encoders Saved Successfully!")
