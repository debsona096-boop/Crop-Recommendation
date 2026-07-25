# User Manual — AgriSense Crop Recommendation System

This manual explains how to use every feature of the AgriSense dashboard once
the application is running (see `INSTALLATION_GUIDE.md` to get it running).

---

## 1. Dashboard (Home)

The landing page gives an at-a-glance overview:
- **Crops Supported** — total number of crop classes the model can predict
- **Training Samples** — size of the dataset used to train the models
- **Best Model** — which of the four algorithms was auto-selected
- **Model Accuracy** — the best model's accuracy on held-out test data

Click **"Get a Recommendation"** to jump straight to the Predict page.

---

## 2. Predict Page

This is the core feature of the application.

### Entering data
Fill in the seven fields:
1. **Nitrogen (N)** — kg/ha, from a soil test
2. **Phosphorus (P)** — kg/ha
3. **Potassium (K)** — kg/ha
4. **Temperature** — average ambient temperature in °C
5. **Humidity** — average relative humidity in %
6. **Soil pH** — 0–14 scale
7. **Rainfall** — average rainfall in mm

Each field validates its range as you type; invalid entries are highlighted
in red with a short explanation.

### Quick presets
Don't have soil test data handy? Click **"Try Rice"**, **"Try Coffee"**, or
**"Try Grapes"** to auto-fill the form with realistic sample values so you can
explore the feature immediately.

### Submitting
Click **"Predict Best Crop"**. Within a second you'll see:
- The **recommended crop** with a **confidence ring** showing the model's
  certainty
- **Top alternative matches** — other crops the model considered, ranked by
  probability
- **Growing tips**, **disease prevention** guidance, and **organic farming
  suggestions** as bullet lists
- **Fertilizer**, **irrigation**, **harvest period**, and **market demand**
  details

Every prediction you make is automatically saved and viewable on the
**History** page.

---

## 3. Crop Library

Browse all 22 supported crops as a searchable grid.
- Use the **search box** to filter by name (e.g. type "ban" to find "banana")
- Click any crop card to open a **detail modal** with its full description,
  growing tips, disease prevention, organic tips, fertilizer, irrigation,
  harvest period, and market demand — the same knowledge base used to enrich
  predictions, but browsable independent of running a prediction.
- Close the modal by clicking the **X** or clicking outside the card.

---

## 4. Model Insights

For anyone curious about *how* the recommendation engine works:
- **Model Performance Comparison** — a grouped bar chart comparing Accuracy,
  Precision, Recall, and F1-score across all four trained models
- **Feature Importance** — which of the 7 inputs (N, P, K, temperature,
  humidity, pH, rainfall) most influenced the best model's decisions
- **Confusion Matrix** — a heatmap showing where the best model's predictions
  matched (diagonal) or missed (off-diagonal) the true crop labels on the test set
- **Detailed Metrics Table** — every metric for every model in one place, with
  the winning model highlighted

This page is powered by `metrics.json`, generated automatically each time you
run `python app/ml/train.py`.

---

## 5. History

Shows the most recent predictions made through the app (persisted in the
SQLite database), each with:
- The predicted crop
- Confidence percentage
- Which model produced it
- Timestamp

Click **Refresh** to pull the latest records — useful if predictions were
made from another browser tab or by another user of a shared deployment.

---

## 6. Dark Mode

Click the **sun/moon icon** in the top-right of the navigation bar to toggle
dark mode. Your preference is remembered across visits (stored in your
browser's local storage).

---

## 7. Tips for Best Results

- Use realistic, region-appropriate values — the model was trained on typical
  agronomic ranges (e.g. pH 3.5–9.5, rainfall 15–300mm) and may give low-
  confidence or unexpected results for extreme, out-of-distribution inputs.
- If you're unsure of your soil's NPK values, a local agricultural extension
  office or soil testing lab can provide them.
- Use the **Top Alternative Matches** section when the top confidence is
  moderate (e.g. below 70%) — the second or third suggestion may also be
  agronomically reasonable for borderline conditions.
