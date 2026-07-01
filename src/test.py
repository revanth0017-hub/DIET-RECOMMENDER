import pickle
import pandas as pd
import os

# ✅ Automatic Absolute Path Loader (No more file not found!)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

model_path = os.path.join(BASE_DIR, "model", "diet_recommendation_model.pkl")
encoder_path = os.path.join(BASE_DIR, "model", "label_encoders.pkl")

model = pickle.load(open(model_path, "rb"))
label_encoders = pickle.load(open(encoder_path, "rb"))

# ✅ Feature names (same order as during training)
feature_columns = ["Age", "Gender", "Height(m)", "Weight(kg)", "BMI", "Activity_Level", "Food_Preference"]

# ✅ Food Recommendation Rules
food_rules = {
    ("No-Weight-Loss Diet", 0): "Chicken Curry, Eggs, Rice, Nuts",
    ("No-Weight-Loss Diet", 1): "Paneer, Nuts, Rice, Bananas",

    ("Mild-Calorie-Deficit", 0): "Grilled Chicken, Eggs, Veggies",
    ("Mild-Calorie-Deficit", 1): "Dal, Veg Salad, Oats, Fruits",

    ("Moderate-Calorie-Deficit", 0): "Fish, Grilled Chicken, Veg Soup",
    ("Moderate-Calorie-Deficit", 1): "Sprouts, Millet, Veg Soup",

    ("High-Calorie-Deficit", 0): "Boiled Chicken, Fish, Leafy Greens",
    ("High-Calorie-Deficit", 1): "Broccoli, Tofu, Low-carb Salad"
}

# ✅ Activity Advice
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

# ✅ Validated Input Section
while True:
    age = int(input("Enter Age (15-60): "))
    if 15 <= age <= 60:
        break
    print("❌ Age should be between 15 and 60")

gender = int(input("Gender (1 = Male, 0 = Female): "))

while True:
    height = float(input("Enter Height in meters (1.2 - 2.2): "))
    if 1.2 <= height <= 2.2:
        break
    print("❌ Height must be between 1.2 and 2.2 meters")

while True:
    weight = float(input("Enter Weight in kg (40 - 250): "))
    if 40 <= weight <= 250:
        break
    print("❌ Weight must be between 40kg and 250kg")

bmi = weight / (height ** 2)
print(f"\n✅ Your BMI: {bmi:.2f}")

activity_level = int(input("Activity Level (0=Low, 1=Moderate, 2=High): "))
food_pref = int(input("Food Preference (0=Non-Veg, 1=Veg): "))

# ✅ BMR Calculation (Mifflin-St Jeor)
height_cm = height * 100
if gender == 1:
    bmr = 88.36 + (13.4 * weight) + (4.8 * height_cm) - (5.7 * age)
else:
    bmr = 447.6 + (9.2 * weight) + (3.1 * height_cm) - (4.3 * age)

activity_factors = {0: 1.2, 1: 1.55, 2: 1.725}
current_calories = bmr * activity_factors[activity_level]

# ✅ Prediction Input
user_input_df = pd.DataFrame([[age, gender, height, weight, bmi, activity_level, food_pref]],
                             columns=feature_columns)

# ✅ Predict Diet Category
pred_encoded = model.predict(user_input_df)[0]
pred_label = label_encoders['Diet_Category'].inverse_transform([pred_encoded])[0]

# ✅ Required Calories based on deficit category
calorie_targets = {
    "No-Weight-Loss Diet": current_calories,
    "Mild-Calorie-Deficit": current_calories - 200,
    "Moderate-Calorie-Deficit": current_calories - 450,
    "High-Calorie-Deficit": current_calories - 700
}
required_calories = calorie_targets[pred_label]

# ✅ Macronutrient Breakdown
protein_grams = (required_calories * 0.30) / 4
carbs_grams = (required_calories * 0.40) / 4
fats_grams = (required_calories * 0.30) / 9

# ✅ Food + Activity Info
recommended_foods = food_rules[(pred_label, food_pref)]
activity_msg = activity_advice[(pred_label, activity_level)]

# ✅ Final Health Report Output
print("\n============================================")
print("🔥 HEALTH REPORT 🔥")
print("============================================")
print(f"Diet Category: {pred_label}")
print(f"Your Current Calorie Intake: {current_calories:.0f} kcal/day")
print(f"Recommended Calorie Intake: {required_calories:.0f} kcal/day\n")

print("💪 Daily Macronutrient Targets:")
print(f"Protein: {protein_grams:.1f} g/day")
print(f"Carbs: {carbs_grams:.1f} g/day")
print(f"Fats: {fats_grams:.1f} g/day\n")

print("🍱 Suggested Foods:", recommended_foods)
print("🏃 Activity Advice:", activity_msg)
print("============================================\n")