"""
train.py
--------
Trains and compares multiple classification models for the Crop Recommendation
System, evaluates them with standard classification metrics, and persists the
best-performing model (plus the fitted StandardScaler and LabelEncoder) to
disk as .pkl files for use by the FastAPI inference service.

Models compared:
    - Decision Tree
    - Random Forest
    - Support Vector Machine (SVM, RBF kernel)
    - XGBoost (used automatically if the `xgboost` package is installed)

Usage:
    python train.py
"""

import json
import logging
import os
import sys
import time

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.svm import SVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

try:
    from xgboost import XGBClassifier
    XGBOOST_AVAILABLE = True
except ImportError:
    XGBOOST_AVAILABLE = False

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_PATH = os.path.join(BASE_DIR, "data", "Crop_recommendation.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
RANDOM_STATE = 42

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("train")


def load_data(path: str = DATA_PATH) -> pd.DataFrame:
    if not os.path.exists(path):
        # Generate dataset on the fly if missing
        sys.path.insert(0, os.path.join(BASE_DIR, "data"))
        from generate_dataset import generate_dataset  # type: ignore
        df = generate_dataset()
        df.to_csv(path, index=False)
        logger.info("Dataset not found - generated a fresh one at %s", path)
    else:
        df = pd.read_csv(path)
    logger.info("Loaded dataset with shape %s", df.shape)
    return df


def build_models() -> dict:
    models = {
        "decision_tree": DecisionTreeClassifier(max_depth=10, random_state=RANDOM_STATE),
        "random_forest": RandomForestClassifier(
            n_estimators=200, max_depth=15, random_state=RANDOM_STATE, n_jobs=-1
        ),
        "svm": CalibratedClassifierCV(SVC(kernel="rbf", C=10, gamma="scale", random_state=RANDOM_STATE), ensemble=False),
    }
    if XGBOOST_AVAILABLE:
        models["xgboost"] = XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            random_state=RANDOM_STATE,
            eval_metric="mlogloss",
        )
    else:
        logger.warning("xgboost not installed - skipping XGBoost model (pip install xgboost to enable).")
    return models


def evaluate_model(name, model, X_test, y_test, class_names) -> dict:
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred, average="weighted", zero_division=0)
    recall = recall_score(y_test, y_pred, average="weighted", zero_division=0)
    f1 = f1_score(y_test, y_pred, average="weighted", zero_division=0)
    cm = confusion_matrix(y_test, y_pred)
    report = classification_report(y_test, y_pred, target_names=class_names, zero_division=0, output_dict=True)

    logger.info(
        "%-15s | acc=%.4f  precision=%.4f  recall=%.4f  f1=%.4f",
        name, acc, precision, recall, f1
    )
    return {
        "accuracy": acc,
        "precision": precision,
        "recall": recall,
        "f1_score": f1,
        "confusion_matrix": cm,
        "classification_report": report,
    }


def plot_confusion_matrix(cm, class_names, out_path):
    plt.figure(figsize=(12, 10))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Greens", xticklabels=class_names, yticklabels=class_names)
    plt.title("Confusion Matrix - Best Model")
    plt.xlabel("Predicted Label")
    plt.ylabel("True Label")
    plt.xticks(rotation=45, ha="right")
    plt.yticks(rotation=0)
    plt.tight_layout()
    plt.savefig(out_path, dpi=150)
    plt.close()
    logger.info("Saved confusion matrix plot -> %s", out_path)


def plot_feature_importance(model, feature_names, out_path):
    if not hasattr(model, "feature_importances_"):
        logger.info("Best model has no feature_importances_ attribute - skipping importance plot.")
        return None
    importances = model.feature_importances_
    order = np.argsort(importances)[::-1]
    plt.figure(figsize=(8, 5))
    sns.barplot(x=importances[order], y=np.array(feature_names)[order], hue=np.array(feature_names)[order], palette="Greens_r", legend=False)
    plt.title("Feature Importance - Best Model")
    plt.xlabel("Importance")
    plt.tight_layout()
    plt.savefig(out_path, dpi=150)
    plt.close()
    logger.info("Saved feature importance plot -> %s", out_path)
    return {feature_names[i]: float(importances[i]) for i in order}


def main():
    os.makedirs(MODELS_DIR, exist_ok=True)
    df = load_data()

    X = df[FEATURES].values
    y_raw = df["label"].values

    label_encoder = LabelEncoder()
    y = label_encoder.fit_transform(y_raw)
    class_names = list(label_encoder.classes_)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    models = build_models()
    results = {}
    trained_models = {}

    for name, model in models.items():
        start = time.time()
        model.fit(X_train_scaled, y_train)
        elapsed = time.time() - start
        metrics = evaluate_model(name, model, X_test_scaled, y_test, class_names)
        metrics["train_time_seconds"] = round(elapsed, 3)

        # 5-fold cross validation accuracy for robustness check
        cv_scores = cross_val_score(model, X_train_scaled, y_train, cv=5, n_jobs=-1)
        metrics["cv_mean_accuracy"] = float(cv_scores.mean())
        metrics["cv_std_accuracy"] = float(cv_scores.std())

        results[name] = metrics
        trained_models[name] = model

    # Select best model by weighted F1-score
    best_name = max(results, key=lambda n: results[n]["f1_score"])
    best_model = trained_models[best_name]
    best_metrics = results[best_name]
    logger.info("Best model selected: %s (F1=%.4f)", best_name, best_metrics["f1_score"])

    # Persist artifacts
    joblib.dump(best_model, os.path.join(MODELS_DIR, "best_model.pkl"))
    joblib.dump(scaler, os.path.join(MODELS_DIR, "scaler.pkl"))
    joblib.dump(label_encoder, os.path.join(MODELS_DIR, "label_encoder.pkl"))

    # Individual model files too (useful for report / notebook comparison)
    for name, model in trained_models.items():
        joblib.dump(model, os.path.join(MODELS_DIR, f"{name}.pkl"))

    plot_confusion_matrix(
        best_metrics["confusion_matrix"], class_names,
        os.path.join(MODELS_DIR, "confusion_matrix.png")
    )
    feature_importance = plot_feature_importance(
        best_model, FEATURES, os.path.join(MODELS_DIR, "feature_importance.png")
    )

    # Save a JSON summary consumable by the API and the report
    summary = {
        "best_model": best_name,
        "features": FEATURES,
        "classes": class_names,
        "dataset_shape": list(df.shape),
        "models": {
            name: {
                "accuracy": res["accuracy"],
                "precision": res["precision"],
                "recall": res["recall"],
                "f1_score": res["f1_score"],
                "cv_mean_accuracy": res["cv_mean_accuracy"],
                "cv_std_accuracy": res["cv_std_accuracy"],
                "train_time_seconds": res["train_time_seconds"],
            }
            for name, res in results.items()
        },
        "feature_importance": feature_importance,
        "confusion_matrix": best_metrics["confusion_matrix"].tolist(),
    }
    with open(os.path.join(MODELS_DIR, "metrics.json"), "w") as f:
        json.dump(summary, f, indent=2)
    logger.info("Saved metrics.json and model artifacts to %s", MODELS_DIR)

    print("\n=== MODEL COMPARISON SUMMARY ===")
    for name, res in results.items():
        marker = " <== BEST" if name == best_name else ""
        print(f"{name:15s} acc={res['accuracy']:.4f} prec={res['precision']:.4f} "
              f"rec={res['recall']:.4f} f1={res['f1_score']:.4f}{marker}")


if __name__ == "__main__":
    main()
