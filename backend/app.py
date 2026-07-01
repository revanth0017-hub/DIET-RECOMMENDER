from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import pickle
import os

# =========================================================
# ✅ Initialize FastAPI app
# =========================================================
app = FastAPI(title="Diet Recommendation API")

# Allow React frontend to call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for dev — you can restrict later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================================
# ✅ Load model and encoders
# =========================================================
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
model_path = os.path.join(BASE_DIR, "model", "diet_recommendation_model.pkl")
encoder_path = os.path.join(BASE_DIR, "model", "label_encoders.pkl")

# Load pickled files
with open(model_path, "rb") as f:
    model = pickle.load(f)

with open(encoder_path, "rb") as f:
    label_encoders = pickle.load(f)

# Feature columns used during training
feature_columns = ["Age", "Gender", "Height(m)", "Weight(kg)", "BMI", "Activity_Level", "Food_Preference"]

# =========================================================
# ✅ Input Schema
# =========================================================
class UserInput(BaseModel):
    age: int
    gender: int
    height: float
    weight: float
    activity_level: int
    food_pref: int

# =========================================================
# ✅ Root route
# =========================================================
@app.get("/")
def root():
    return {"message": "Diet Recommender API is running 🚀"}


# =========================================================
# ✅ Prediction Route
# =========================================================
@app.post("/predict")
def predict_diet(data: UserInput):
    # Extract user data
    age, gender, height, weight = data.age, data.gender, data.height, data.weight
    bmi = weight / (height ** 2)

    # -------------------------------
    # BMR Calculation (Mifflin-St Jeor)
    # -------------------------------
    height_cm = height * 100
    if gender == 1:
        bmr = 88.36 + (13.4 * weight) + (4.8 * height_cm) - (5.7 * age)
    else:
        bmr = 447.6 + (9.2 * weight) + (3.1 * height_cm) - (4.3 * age)

    # Activity multiplier
    activity_factors = {0: 1.2, 1: 1.55, 2: 1.725}
    current_calories = bmr * activity_factors[data.activity_level]

    # -------------------------------
    # Predict Diet Category
    # -------------------------------
    user_df = pd.DataFrame(
        [[age, gender, height, weight, bmi, data.activity_level, data.food_pref]],
        columns=feature_columns
    )

    pred_encoded = model.predict(user_df)[0]
    pred_label = label_encoders['Diet_Category'].inverse_transform([pred_encoded])[0]

    # -------------------------------
    # Calorie Deficit Adjustments
    # -------------------------------
    calorie_targets = {
        "No-Weight-Loss Diet": current_calories + 200,  # per request: add 200 for no-weight-loss
        "Mild-Calorie-Deficit": current_calories + 200,
        "Moderate-Calorie-Deficit": current_calories - 450,
        "High-Calorie-Deficit": current_calories - 700
    }
    required_calories = calorie_targets[pred_label]

    # -------------------------------
    # Macronutrients
    # -------------------------------
    protein_grams = (required_calories * 0.30) / 4
    carbs_grams = (required_calories * 0.40) / 4
    fats_grams = (required_calories * 0.30) / 9

    # -------------------------------
    # Food and Activity Advice
    # -------------------------------
    food_rules = {
        ("No-Weight-Loss Diet", 0): "Chicken Curry, Eggs, Rice, Nuts",
        ("No-Weight-Loss Diet", 1): "Paneer, Nuts, Rice, Bananas",
        ("Mild-Calorie-Deficit", 0): "Grilled Chicken, Eggs, Veggies",
        ("Mild-Calorie-Deficit", 1): "Dal, Veg Salad, Oats, Fruits",
        ("Moderate-Calorie-Deficit", 0): "Fish, Grilled Chicken, Veg Soup",
        ("Moderate-Calorie-Deficit", 1): "Sprouts, Millet, Veg Soup",
        ("High-Calorie-Deficit", 0): "Boiled Chicken, Fish, Leafy Greens",
        ("High-Calorie-Deficit", 1): "Broccoli, Tofu, Low-carb Salad",
    }

    activity_advice = {
        ("No-Weight-Loss Diet", 0): "Try increasing daily movement (30 min walk).",
        ("No-Weight-Loss Diet", 1): "Maintain current activity.",
        ("No-Weight-Loss Diet", 2): "Great! Keep up your high activity level.",
        ("Mild-Calorie-Deficit", 0): "Do light exercise like yoga or brisk walk.",
        ("Mild-Calorie-Deficit", 1): "Good balance! Continue regular workouts.",
        ("Mild-Calorie-Deficit", 2): "Increase protein intake due to high activity.",
        ("Moderate-Calorie-Deficit", 0): "Start daily physical activity (20-30 min).",
        ("Moderate-Calorie-Deficit", 1): "Nice! Stay consistent with workouts.",
        ("Moderate-Calorie-Deficit", 2): "Be careful! Don’t over-exercise with deficit diet.",
        ("High-Calorie-Deficit", 0): "Avoid being sedentary. Move frequently.",
        ("High-Calorie-Deficit", 1): "Mild workouts only. Avoid intense exercises!",
        ("High-Calorie-Deficit", 2): "⚠️ Reduce activity — high calorie deficit + high activity = Health Risk!"
    }

    # -------------------------------
    # Final Response
    # -------------------------------
    return {
        "diet_category": pred_label,
        "current_calories": round(current_calories, 2),
        "recommended_calories": round(required_calories, 2),
        "protein_grams": round(protein_grams, 1),
        "carbs_grams": round(carbs_grams, 1),
        "fats_grams": round(fats_grams, 1),
        "suggested_foods": food_rules[(pred_label, data.food_pref)],
        "activity_advice": activity_advice[(pred_label, data.activity_level)]
    }
