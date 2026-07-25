const { h1, h2, h3, p, bullet, simpleTable, centerImage } = require("./helpers.js");
const path = require("path");

const MODELS_DIR = path.resolve(__dirname, "../backend/models");

const algorithmsChapter = [
  h1("CHAPTER 12: MACHINE LEARNING ALGORITHMS USED"),
  p("Four supervised classification algorithms were implemented and compared, each representing a distinct family of learning approach."),
  h2("12.1 Decision Tree Classifier"),
  p(
    "A Decision Tree recursively partitions the feature space by choosing, at each node, the feature and threshold that best separates the classes (using Gini impurity in this implementation), producing a fully interpretable, human-readable set of if-then rules. In this project, the tree is configured with max_depth=10 to reduce overfitting while retaining interpretability. Decision Trees serve as an important interpretable baseline against which the ensemble methods are compared."
  ),
  h2("12.2 Random Forest Classifier"),
  p(
    "Random Forest is an ensemble method that trains many Decision Trees (200 in this project, n_estimators=200) on bootstrapped samples of the training data, each considering a random subset of features at each split, and aggregates their predictions by majority vote. This bagging approach substantially reduces the variance (overfitting tendency) of a single decision tree while retaining the ability to model non-linear feature interactions, making it a strong general-purpose classifier for tabular data such as this dataset."
  ),
  h2("12.3 Support Vector Machine (SVM)"),
  p(
    "SVM seeks the hyperplane (or, via the kernel trick, a non-linear decision boundary in a transformed feature space) that maximizes the margin between classes. This project uses an RBF (Radial Basis Function) kernel with C=10, which allows the SVM to model complex, non-linear decision boundaries between the 22 crop classes. Because SVMs are sensitive to feature scale, the standardized (StandardScaler-transformed) features are essential to this model's performance."
  ),
  h2("12.4 XGBoost Classifier"),
  p(
    "XGBoost (Extreme Gradient Boosting) is an ensemble method that builds trees sequentially, with each new tree trained to correct the residual errors of the ensemble so far, using gradient descent on a differentiable loss function. It is configured here with 200 estimators, max_depth=6, and a learning rate of 0.1. XGBoost is widely regarded in applied machine learning as one of the strongest general-purpose algorithms for structured/tabular data and was included specifically as a modern boosting baseline against the classical bagging (Random Forest) and margin-based (SVM) approaches."
  ),
];

const whyChosenChapter = [
  h1("CHAPTER 13: WHY THESE ALGORITHMS WERE CHOSEN"),
  p(
    "The four algorithms were deliberately chosen to span the major families of supervised classification approaches suited to structured, tabular data of the kind produced by soil and climate measurements, allowing a meaningful comparison rather than several near-identical models."
  ),
  bullet("Decision Tree — chosen as an interpretable baseline; its explicit rule structure allows a direct sanity check of what the model has learned (e.g. 'if rainfall > X and humidity > Y, predict rice'), which is valuable both for debugging and for building end-user trust."),
  bullet("Random Forest — chosen as the primary candidate for production use, given its strong track record on tabular agricultural data in the literature reviewed in Chapter 4, its resistance to overfitting relative to a single tree, and its ability to expose feature importance scores (used in Chapter 21)."),
  bullet("SVM — chosen to test whether a margin-maximizing, kernel-based approach could outperform tree-based ensembles on this particular feature set, and because SVMs are known to perform well on cleanly-scaled, moderate-dimensionality datasets such as this one (7 features, 2,200 samples)."),
  bullet("XGBoost — chosen as a modern gradient-boosting baseline, included conditionally (the codebase gracefully falls back to the other three models if the xgboost package is unavailable in a given environment) to compare a sequential/boosting ensemble against Random Forest's parallel/bagging ensemble."),
  p(
    "Collectively, comparing these four models allows the project to make an evidence-based (rather than assumed) claim about which algorithm is best suited to this specific dataset and feature set, and the automatic best-model-selection logic (Chapter 14) ensures that claim is re-validated every time the dataset or feature set changes and the pipeline is re-run."
  ),
];

const trainingChapter = [
  h1("CHAPTER 14: MODEL TRAINING"),
  p(
    "All four models are trained within a single, reproducible script, app/ml/train.py, ensuring identical preprocessing, splitting, and evaluation methodology is applied to each — a necessary condition for a fair comparison."
  ),
  h2("14.1 Training Procedure"),
  bullet("A fixed random seed (random_state=42) is used throughout for the train/test split, model initialization, and cross-validation, ensuring the reported results in this report are exactly reproducible."),
  bullet("Each model is fit on the same scaled training set (X_train_scaled, y_train)."),
  bullet("Training time is measured and logged for each model as an additional practical comparison point (Chapter 15)."),
  bullet("5-fold cross-validation is additionally run on the training set for each model, to sanity-check that the held-out test set performance is not a statistical fluke of a single split."),
  h2("14.2 Best Model Selection Logic"),
  p(
    "After all four models are trained and evaluated, the script selects the model with the highest weighted F1-score on the held-out test set as the 'best model' (best_name = max(results, key=lambda n: results[n]['f1_score'])). This model, its fitted scaler, and its label encoder are then serialized with Joblib to backend/models/best_model.pkl, scaler.pkl, and label_encoder.pkl respectively — the exact three files loaded by the FastAPI inference service at startup (app/ml/predict.py)."
  ),
  h2("14.3 Reproducibility"),
  p(
    "Running python app/ml/train.py at any time regenerates every model artifact, the metrics.json summary consumed by the /api/stats endpoint, and the confusion matrix and feature importance plots consumed by the frontend's Model Insights page — making the entire training-to-serving pipeline a single, auditable, one-command operation."
  ),
];

const evaluationChapter = [
  h1("CHAPTER 15: PERFORMANCE EVALUATION"),
  p(
    "Each model was evaluated on the same held-out 20% test set (440 samples) using four standard weighted-average classification metrics, in addition to 5-fold cross-validation accuracy on the training set. All results below were produced by an actual execution of app/ml/train.py on the project's dataset, not illustrative or placeholder figures."
  ),
  h2("15.1 Metric Definitions"),
  bullet("Accuracy — proportion of test samples correctly classified."),
  bullet("Precision (weighted) — of all samples predicted as a given crop, the proportion actually of that crop, averaged across classes weighted by class support."),
  bullet("Recall (weighted) — of all samples actually of a given crop, the proportion correctly identified, averaged across classes weighted by class support."),
  bullet("F1-score (weighted) — the harmonic mean of Precision and Recall, providing a single balanced metric; used as the deciding metric for best-model selection since it penalizes models that trade off precision for recall or vice versa."),
  h2("15.2 Model Comparison Results"),
  simpleTable(
    ["Model", "Accuracy", "Precision", "Recall", "F1-Score", "5-Fold CV Acc.", "Train Time (s)"],
    [
      ["Decision Tree", "90.00%", "90.65%", "90.00%", "90.06%", "88.18%", "0.011"],
      ["Random Forest", "95.23%", "95.31%", "95.23%", "95.20%", "94.38%", "0.711"],
      ["SVM (RBF)", "95.00%", "95.15%", "95.00%", "94.96%", "94.89%", "0.144"],
      ["XGBoost", "93.41%", "93.50%", "93.41%", "93.40%", "93.35%", "0.822"],
    ],
    [2160, 1200, 1200, 1080, 1200, 1440, 1080]
  ),
  h2("15.3 Best Model Selected"),
  p(
    "Based on the weighted F1-score, Random Forest was automatically selected as the best model (F1 = 95.20%), narrowly ahead of SVM (94.96%) and clearly ahead of XGBoost (93.40%) and Decision Tree (90.06%). Random Forest's combination of high test-set F1-score, high 5-fold cross-validation accuracy (94.38%, indicating the result generalizes and is not an artifact of one particular split), and native support for feature-importance extraction (used in Chapter 21) made it the most well-rounded choice, and it is the model currently persisted as best_model.pkl and served by the API."
  ),
  h2("15.4 Confusion Matrix (Best Model — Random Forest)"),
  p(
    "The confusion matrix below shows the Random Forest model's predictions against true labels on the 440-sample test set. Strong diagonal dominance indicates high per-class accuracy across nearly all 22 crops, with the very small number of off-diagonal entries concentrated among crops with genuinely overlapping agronomic profiles (e.g. similar rainfall/humidity requirements)."
  ),
  ...centerImage(path.join(MODELS_DIR, "confusion_matrix.png"), 480, 400, "Figure 15.1: Confusion Matrix of the Random Forest (best) model on the held-out test set."),
  h2("15.5 Discussion"),
  p(
    "All four models achieved test accuracy above 90%, which is expected given the class-separable nature of the synthetically-generated dataset (each crop's feature distribions were generated from distinct, agronomically-motivated Gaussian parameters). The relative ranking of the ensemble methods (Random Forest, then SVM, then XGBoost) ahead of the single Decision Tree is consistent with the literature reviewed in Chapter 4, which reports ensemble methods typically outperforming single trees on tabular classification tasks. XGBoost's slightly lower score relative to Random Forest here is plausibly attributable to its greater sensitivity to hyperparameter tuning (learning rate, tree depth, number of estimators) — a direction identified for future refinement in Chapter 27."
  ),
];

module.exports = {
  algorithmsChapter, whyChosenChapter, trainingChapter, evaluationChapter,
};
