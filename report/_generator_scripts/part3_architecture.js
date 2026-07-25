const { h1, h2, h3, p, bullet, simpleTable } = require("./helpers.js");

const architectureChapter = [
  h1("CHAPTER 7: SYSTEM ARCHITECTURE"),
  p(
    "AgriSense follows a three-tier architecture consisting of a presentation tier (React frontend), an application/logic tier (FastAPI backend and ML inference service), and a data tier (SQLite database and persisted model artifacts). Figure 7.1 (described textually below, with the rendered diagram available in the project's README) illustrates the overall data flow."
  ),
  h2("7.1 High-Level Architecture"),
  p(
    "The React frontend, running in the user's browser, sends HTTPS/JSON requests to the FastAPI backend's REST endpoints (e.g. POST /api/predict). The backend validates the request using Pydantic schemas, passes the validated feature vector to the ML inference service, which loads the pre-trained best_model.pkl, scaler.pkl, and label_encoder.pkl artifacts (produced offline by the training pipeline) to compute a prediction and confidence score. The backend enriches this prediction with agronomic metadata from a static knowledge base, persists a record of the request to the SQLite database via SQLAlchemy, and returns a structured JSON response to the frontend, which renders it as an interactive result card."
  ),
  h2("7.2 Component Breakdown"),
  bullet("Presentation Tier — React 18 + Vite + Tailwind CSS + Framer Motion + Recharts, communicating via Axios."),
  bullet("Application Tier — FastAPI application with routers for prediction, crop information, and statistics; Pydantic for validation; centralized logging and exception handling."),
  bullet("ML Tier — Scikit-learn/XGBoost training pipeline (offline) producing serialized artifacts (Joblib .pkl files) consumed by the inference service (online)."),
  bullet("Data Tier — SQLite database (via SQLAlchemy ORM) storing prediction history; static agronomic knowledge base (Python dictionary) for crop metadata."),
  bullet("Infrastructure — Docker containers for backend and frontend, orchestrated by docker-compose, with Nginx serving the built frontend and reverse-proxying API calls in production."),
  h2("7.3 Why This Architecture"),
  p(
    "Decoupling the ML training pipeline from the inference service means model retraining (which can take from milliseconds to seconds for this dataset size, but could be considerably longer for larger production datasets) never blocks or slows down API response times — the API simply loads already-trained artifacts at startup. Decoupling the frontend from the backend via a versioned REST API allows either to be replaced or scaled independently — for instance, the same backend API could serve a future mobile application without any backend changes."
  ),
];

const workflowChapter = [
  h1("CHAPTER 8: WORKFLOW"),
  p("The end-to-end workflow of the system spans two distinct phases: an offline training workflow and an online inference workflow."),
  h2("8.1 Offline Training Workflow"),
  bullet("Step 1: Generate or load the crop dataset (data/generate_dataset.py or an existing Crop_recommendation.csv)."),
  bullet("Step 2: Encode the categorical crop label using LabelEncoder."),
  bullet("Step 3: Split the dataset into stratified training (80%) and test (20%) sets."),
  bullet("Step 4: Fit a StandardScaler on the training features and apply it to both splits."),
  bullet("Step 5: Train Decision Tree, Random Forest, SVM, and (if available) XGBoost classifiers on the scaled training data."),
  bullet("Step 6: Evaluate each model on the test set (Accuracy, Precision, Recall, F1-score) and via 5-fold cross-validation on the training set."),
  bullet("Step 7: Select the model with the highest weighted F1-score as the 'best model'."),
  bullet("Step 8: Persist the best model, the scaler, the label encoder, a metrics summary (metrics.json), and diagnostic plots (confusion matrix, feature importance) to the models/ directory."),
  h2("8.2 Online Inference Workflow"),
  bullet("Step 1: The FastAPI application starts and loads best_model.pkl, scaler.pkl, and label_encoder.pkl into memory once (not per-request)."),
  bullet("Step 2: A user submits soil/climate parameters through the React frontend's Predict page."),
  bullet("Step 3: The frontend performs client-side validation and sends a POST request to /api/predict."),
  bullet("Step 4: FastAPI validates the request body against the PredictionRequest Pydantic schema, rejecting out-of-range or malformed input with a 422 error."),
  bullet("Step 5: The validated feature vector is scaled using the loaded StandardScaler and passed to the loaded model's predict_proba method."),
  bullet("Step 6: The predicted class index is decoded back to a crop name via the LabelEncoder, and the top-5 most probable crops are computed."),
  bullet("Step 7: The predicted crop is enriched with agronomic metadata (growing tips, fertilizer, irrigation, harvest period, market demand, disease prevention, organic tips) from the static knowledge base."),
  bullet("Step 8: The request parameters and prediction result are persisted to the prediction_history table in SQLite."),
  bullet("Step 9: A structured JSON response is returned to the frontend, which renders the result card, confidence ring, and guidance sections."),
];

const techStackChapter = [
  h1("CHAPTER 9: TECHNOLOGY STACK"),
  p("The technology choices for this project were guided by industry relevance, documentation quality, and suitability for rapid, reliable full-stack development."),
  h2("9.1 Frontend"),
  simpleTable(
    ["Technology", "Purpose"],
    [
      ["React 18", "Component-based UI library for building the single-page application"],
      ["Vite", "Fast development server and production build tool"],
      ["Tailwind CSS", "Utility-first CSS framework for styling and dark mode"],
      ["Framer Motion", "Declarative animations for a polished, modern feel"],
      ["Recharts", "Charting library for model metrics and confidence visualizations"],
      ["React Router", "Client-side routing between dashboard pages"],
      ["Axios", "Promise-based HTTP client for calling the REST API"],
      ["Lucide React", "Consistent, lightweight icon set"],
    ],
    [4200, 5160]
  ),
  h2("9.2 Backend"),
  simpleTable(
    ["Technology", "Purpose"],
    [
      ["FastAPI", "High-performance, async-capable Python web framework with automatic OpenAPI docs"],
      ["Pydantic", "Request/response validation and schema definition"],
      ["Uvicorn", "ASGI server used to run the FastAPI application"],
      ["SQLAlchemy", "ORM for interacting with the SQLite database"],
      ["python-dotenv", "Loading environment-based configuration"],
    ],
    [4200, 5160]
  ),
  h2("9.3 Machine Learning"),
  simpleTable(
    ["Technology", "Purpose"],
    [
      ["Scikit-learn", "Decision Tree, Random Forest, SVM implementations; preprocessing; metrics"],
      ["XGBoost", "Gradient-boosted tree classifier, compared alongside the Scikit-learn models"],
      ["Pandas / NumPy", "Data loading, manipulation, and numerical computation"],
      ["Matplotlib / Seaborn", "Confusion matrix and feature importance visualizations"],
      ["Joblib", "Serialization of trained model, scaler, and label encoder artifacts"],
    ],
    [4200, 5160]
  ),
  h2("9.4 Database & DevOps"),
  simpleTable(
    ["Technology", "Purpose"],
    [
      ["SQLite", "Lightweight, file-based relational database for prediction history"],
      ["Docker", "Containerization of the backend and frontend services"],
      ["docker-compose", "Multi-container orchestration for one-command deployment"],
      ["Nginx", "Production static file serving and reverse proxy for the frontend container"],
    ],
    [4200, 5160]
  ),
];

const datasetChapter = [
  h1("CHAPTER 10: DATASET DESCRIPTION"),
  p(
    "The dataset used to train the classification models consists of 2,200 records spanning 22 crop classes (100 samples per crop), each described by seven numeric features: Nitrogen (N), Phosphorus (P), Potassium (K) — all in kg/ha — temperature (°C), relative humidity (%), soil pH, and rainfall (mm)."
  ),
  h2("10.1 Crop Classes"),
  p(
    "The 22 supported crops are: rice, maize, chickpea, kidneybeans, pigeonpeas, mothbeans, mungbean, blackgram, lentil, pomegranate, banana, mango, grapes, watermelon, muskmelon, apple, orange, papaya, coconut, cotton, jute, and coffee — spanning cereals, pulses/legumes, fruits, and fiber crops, giving the model a agronomically diverse set of classes to distinguish between."
  ),
  h2("10.2 Data Generation Methodology"),
  p(
    "To ensure this project's dataset is original and freely redistributable (avoiding third-party licensing ambiguity around any specific external dataset), the training data was synthetically generated by data/generate_dataset.py using per-crop Gaussian distributions parameterized by agronomically-informed mean and standard deviation values for each of the seven features, drawn from general agronomic reference ranges for each crop (for example, rice is generated around high nitrogen, high humidity, and high rainfall means, reflecting its cultivation in flooded, humid conditions, while chickpea is generated around lower humidity and rainfall, reflecting its status as a cool-season, largely rainfed crop). Values are clipped to physically realistic bounds (e.g. pH between 3.5 and 9.5) after sampling. This produces a dataset that is structurally and statistically representative of real soil/climate crop-suitability relationships while being wholly original to this project."
  ),
  h2("10.3 Dataset Statistics"),
  simpleTable(
    ["Property", "Value"],
    [
      ["Total samples", "2,200"],
      ["Number of crop classes", "22"],
      ["Samples per class", "100 (balanced)"],
      ["Number of features", "7 (N, P, K, temperature, humidity, pH, rainfall)"],
      ["Missing values", "None (synthetically generated, fully populated)"],
      ["Feature types", "All continuous / numeric"],
    ],
    [4680, 4680]
  ),
  h2("10.4 Feature Descriptions"),
  simpleTable(
    ["Feature", "Description", "Typical Range"],
    [
      ["N", "Ratio of Nitrogen content in soil", "0 - 145 kg/ha"],
      ["P", "Ratio of Phosphorus content in soil", "5 - 145 kg/ha"],
      ["K", "Ratio of Potassium content in soil", "5 - 205 kg/ha"],
      ["temperature", "Ambient temperature", "8 - 45 °C"],
      ["humidity", "Relative humidity", "10 - 100 %"],
      ["ph", "Soil pH value", "3.5 - 9.5"],
      ["rainfall", "Rainfall", "15 - 300 mm"],
    ],
    [1800, 4680, 2880]
  ),
];

const preprocessingChapter = [
  h1("CHAPTER 11: DATA PREPROCESSING"),
  p("Before training, the raw dataset undergoes a standard supervised-learning preprocessing pipeline, implemented in app/ml/train.py."),
  h2("11.1 Label Encoding"),
  p(
    "The target variable (crop name, a string) is converted to a numeric class index using Scikit-learn's LabelEncoder. This mapping is persisted (label_encoder.pkl) so that the inference service can convert a model's numeric prediction back to a human-readable crop name at request time."
  ),
  h2("11.2 Train/Test Split"),
  p(
    "The dataset is split into an 80% training set and a 20% held-out test set using a stratified split (stratify=y), which preserves the proportion of each crop class in both subsets — important given the multi-class nature of the problem, to ensure the test set remains representative and evaluation metrics are not skewed by an accidental class imbalance in the split."
  ),
  h2("11.3 Feature Scaling"),
  p(
    "All seven input features are standardized using Scikit-learn's StandardScaler, which transforms each feature to zero mean and unit variance based on statistics computed from the training set only (then applied to the test set, avoiding data leakage). Feature scaling is particularly important for the SVM model, whose RBF kernel is sensitive to the relative scale of input features, and it also benefits convergence and numerical stability for the other models, even though tree-based models (Decision Tree, Random Forest, XGBoost) are in principle scale-invariant."
  ),
  h2("11.4 Handling of Missing or Invalid Data"),
  p(
    "Because the dataset is synthetically generated and fully populated, no missing-value imputation was required for this project. However, the production API layer independently enforces input validation (see Chapter 18: API Design) so that any malformed, missing, or out-of-range input submitted at inference time is rejected with a clear validation error rather than silently propagated into the model."
  ),
  h2("11.5 Why No Additional Feature Engineering"),
  p(
    "The seven raw features (N, P, K, temperature, humidity, pH, rainfall) are already the primary agronomic determinants of crop suitability and are directly interpretable by an end user filling out a soil test form; introducing derived or engineered features (e.g. NPK ratios, growing-degree-days) was considered but intentionally deferred, both to keep the input form simple for non-technical users and because the four models tested already achieve strong performance (Chapter 20) on the raw feature set, suggesting engineered features would offer diminishing returns relative to the added complexity."
  ),
];

module.exports = {
  architectureChapter, workflowChapter, techStackChapter, datasetChapter, preprocessingChapter,
};
