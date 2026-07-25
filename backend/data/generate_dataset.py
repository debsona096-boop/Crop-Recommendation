"""
generate_dataset.py
--------------------
Generates a realistic, synthetic agronomic dataset for the Crop Recommendation
System. The dataset schema (N, P, K, temperature, humidity, ph, rainfall, label)
mirrors the widely-used public "Crop Recommendation Dataset" schema, but all
2,200 sample rows here are synthetically generated from agronomically-informed
per-crop distributions (mean/std pulled from general agronomy reference ranges),
so the data is original and safe to redistribute with this project.

Run:
    python generate_dataset.py

Produces:
    Crop_recommendation.csv  (2200 rows, 22 crops x 100 samples)
"""

import numpy as np
import pandas as pd
import os

RANDOM_SEED = 42
SAMPLES_PER_CROP = 100

# Per-crop agronomic profile: (N, P, K, temperature C, humidity %, ph, rainfall mm)
# mean values based on general agronomic reference ranges for each crop.
CROP_PROFILES = {
    "rice":        {"N": (80, 15), "P": (45, 12), "K": (40, 10), "temperature": (24, 2.5), "humidity": (82, 5),  "ph": (6.4, 0.4), "rainfall": (230, 35)},
    "maize":       {"N": (80, 18), "P": (40, 10), "K": (20, 6),  "temperature": (23, 3.5), "humidity": (65, 8),  "ph": (6.3, 0.4), "rainfall": (85, 20)},
    "chickpea":    {"N": (40, 8),  "P": (65, 10), "K": (80, 10), "temperature": (19, 3.0), "humidity": (17, 4),  "ph": (7.3, 0.4), "rainfall": (80, 15)},
    "kidneybeans": {"N": (20, 6),  "P": (65, 10), "K": (20, 5),  "temperature": (18, 2.5), "humidity": (21, 4),  "ph": (5.7, 0.4), "rainfall": (105, 18)},
    "pigeonpeas":  {"N": (20, 6),  "P": (65, 10), "K": (20, 5),  "temperature": (27, 3.5), "humidity": (48, 8),  "ph": (5.8, 0.5), "rainfall": (150, 25)},
    "mothbeans":   {"N": (20, 6),  "P": (40, 8),  "K": (20, 5),  "temperature": (28, 3.0), "humidity": (53, 8),  "ph": (6.8, 0.5), "rainfall": (50, 12)},
    "mungbean":    {"N": (20, 6),  "P": (45, 8),  "K": (20, 5),  "temperature": (28, 2.5), "humidity": (85, 5),  "ph": (6.7, 0.4), "rainfall": (48, 10)},
    "blackgram":   {"N": (40, 8),  "P": (60, 10), "K": (20, 5),  "temperature": (29, 2.8), "humidity": (65, 6),  "ph": (7.1, 0.4), "rainfall": (68, 14)},
    "lentil":      {"N": (20, 6),  "P": (65, 10), "K": (20, 5),  "temperature": (24, 3.0), "humidity": (65, 6),  "ph": (6.9, 0.4), "rainfall": (45, 10)},
    "pomegranate": {"N": (18, 5),  "P": (18, 5),  "K": (40, 8),  "temperature": (21, 3.0), "humidity": (90, 4),  "ph": (6.4, 0.4), "rainfall": (107, 18)},
    "banana":      {"N": (100, 15),"P": (82, 12), "K": (50, 10), "temperature": (27, 2.5), "humidity": (80, 5),  "ph": (5.9, 0.4), "rainfall": (105, 18)},
    "mango":       {"N": (20, 6),  "P": (27, 6),  "K": (30, 6),  "temperature": (31, 2.5), "humidity": (50, 8),  "ph": (5.7, 0.4), "rainfall": (95, 18)},
    "grapes":      {"N": (23, 6),  "P": (132, 15),"K": (200, 18),"temperature": (24, 2.5), "humidity": (81, 4),  "ph": (6.0, 0.4), "rainfall": (70, 14)},
    "watermelon":  {"N": (100, 15),"P": (17, 5),  "K": (50, 8),  "temperature": (25, 2.5), "humidity": (85, 5),  "ph": (6.5, 0.4), "rainfall": (50, 10)},
    "muskmelon":   {"N": (100, 15),"P": (17, 5),  "K": (50, 8),  "temperature": (28, 2.5), "humidity": (92, 4),  "ph": (6.4, 0.4), "rainfall": (25, 8)},
    "apple":       {"N": (21, 6),  "P": (134, 15),"K": (200, 18),"temperature": (22, 2.5), "humidity": (92, 4),  "ph": (5.9, 0.4), "rainfall": (113, 18)},
    "orange":      {"N": (19, 5),  "P": (16, 4),  "K": (10, 3),  "temperature": (22, 2.5), "humidity": (92, 4),  "ph": (7.0, 0.4), "rainfall": (110, 18)},
    "papaya":      {"N": (50, 10), "P": (59, 10), "K": (50, 8),  "temperature": (33, 2.5), "humidity": (92, 4),  "ph": (6.7, 0.4), "rainfall": (142, 20)},
    "coconut":     {"N": (22, 6),  "P": (16, 4),  "K": (30, 6),  "temperature": (27, 2.0), "humidity": (94, 3),  "ph": (5.9, 0.4), "rainfall": (175, 25)},
    "cotton":      {"N": (118, 15),"P": (46, 10), "K": (20, 5),  "temperature": (24, 3.0), "humidity": (80, 6),  "ph": (6.9, 0.4), "rainfall": (80, 15)},
    "jute":        {"N": (78, 12), "P": (47, 10), "K": (40, 8),  "temperature": (25, 2.5), "humidity": (80, 5),  "ph": (6.7, 0.4), "rainfall": (175, 25)},
    "coffee":      {"N": (100, 15),"P": (20, 5),  "K": (30, 6),  "temperature": (25, 2.5), "humidity": (58, 8),  "ph": (6.8, 0.4), "rainfall": (160, 25)},
}

BOUNDS = {
    "N": (0, 145), "P": (5, 145), "K": (5, 205),
    "temperature": (8, 45), "humidity": (10, 100),
    "ph": (3.5, 9.5), "rainfall": (15, 300),
}


def generate_dataset(samples_per_crop: int = SAMPLES_PER_CROP, seed: int = RANDOM_SEED) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    for crop, profile in CROP_PROFILES.items():
        for _ in range(samples_per_crop):
            row = {}
            for feature, (mean, std) in profile.items():
                value = rng.normal(mean, std)
                lo, hi = BOUNDS[feature]
                value = float(np.clip(value, lo, hi))
                row[feature] = round(value, 2)
            row["label"] = crop
            rows.append(row)

    df = pd.DataFrame(rows)
    df = df[["N", "P", "K", "temperature", "humidity", "ph", "rainfall", "label"]]
    df = df.sample(frac=1, random_state=seed).reset_index(drop=True)  # shuffle
    return df


if __name__ == "__main__":
    df = generate_dataset()
    out_path = os.path.join(os.path.dirname(__file__), "Crop_recommendation.csv")
    df.to_csv(out_path, index=False)
    print(f"Generated {len(df)} rows across {df['label'].nunique()} crops -> {out_path}")
    print(df.groupby("label").size())
