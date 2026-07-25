const { h1, h2, h3, p, bullet, simpleTable, centerImage } = require("./helpers.js");
const path = require("path");
const MODELS_DIR = path.resolve(__dirname, "../backend/models");

const apiDesignChapter = [
  h1("CHAPTER 16: API DESIGN"),
  p(
    "The backend exposes a versioned, RESTful JSON API built with FastAPI. Endpoints are grouped into three routers — prediction, crop information, and statistics — each implemented as a self-contained module under backend/app/routers/, promoting modularity and independent testability."
  ),
  h2("16.1 Design Principles"),
  bullet("Resource-oriented URLs — e.g. /api/crops/{crop_name} rather than verb-based endpoints."),
  bullet("Strict request/response validation via Pydantic schemas (app/schemas.py), with field-level range constraints (e.g. ph between 0-14, with an additional agronomic sanity check for 3-10)."),
  bullet("Consistent JSON error format ({\"detail\": \"...\"}) across all endpoints, including a global exception handler for unhandled errors."),
  bullet("Automatic, always-up-to-date interactive documentation via FastAPI's built-in OpenAPI/Swagger UI (/docs) and ReDoc (/redoc)."),
  bullet("CORS middleware configured via environment variable (ALLOWED_ORIGINS), so the same backend can safely serve multiple frontend deployment origins."),
  h2("16.2 Endpoint Summary"),
  simpleTable(
    ["Method", "Path", "Purpose"],
    [
      ["GET", "/", "API root / metadata"],
      ["GET", "/api/health", "Health check (model loaded status)"],
      ["POST", "/api/predict", "Predict crop from soil/climate parameters"],
      ["GET", "/api/crops", "List all supported crop names"],
      ["GET", "/api/crops/{crop_name}", "Get full agronomic detail for one crop"],
      ["GET", "/api/stats", "Model comparison metrics & feature importance"],
      ["GET", "/api/dataset-stats", "Dataset descriptive statistics"],
      ["GET", "/api/history", "Recent prediction history"],
    ],
    [1400, 3400, 4560]
  ),
  p("Full request/response examples for every endpoint are documented in docs/API_DOCUMENTATION.md, included with this submission."),
  h2("16.3 Input Validation Example"),
  p(
    "The PredictionRequest schema enforces numeric ranges on every field (e.g. nitrogen between 0-200, rainfall between 0-500) using Pydantic's Field(..., ge=..., le=...) constraints, plus a custom field_validator on pH that raises a descriptive error if the value falls outside an agronomically realistic range, even if it is within the raw numeric bounds — demonstrating layered validation beyond simple type-checking."
  ),
  h2("16.4 Error Handling Strategy"),
  p(
    "Three categories of error are handled distinctly: (1) validation errors, returned automatically by FastAPI/Pydantic as 422 responses with field-level detail; (2) known application errors, such as the model not yet being trained/loaded, raised as a custom ModelNotLoadedError and mapped to a 503 Service Unavailable response; and (3) unexpected errors, caught by a global exception handler that logs the full stack trace server-side while returning a generic, non-leaking 500 error message to the client."
  ),
];

const frontendDesignChapter = [
  h1("CHAPTER 17: FRONTEND DESIGN"),
  p(
    "The frontend is a single-page application built with React 18 and Vite, styled with Tailwind CSS, and organized around five primary pages accessible via React Router."
  ),
  h2("17.1 Page Structure"),
  simpleTable(
    ["Page", "Route", "Purpose"],
    [
      ["Dashboard", "/", "Landing overview: key stats, feature highlights, call to action"],
      ["Predict", "/predict", "Input form and real-time prediction result display"],
      ["Crop Library", "/crops", "Searchable grid of all 22 crops with detail modal"],
      ["Model Insights", "/insights", "Model comparison charts, confusion matrix, feature importance"],
      ["History", "/history", "Recent predictions pulled from the backend"],
    ],
    [2200, 1600, 5560]
  ),
  h2("17.2 Component Architecture"),
  p(
    "Reusable UI is factored into components under src/components/ (Navbar, Footer, PredictionForm, ResultCard, StatCard), each with a single, well-defined responsibility. Global concerns — theme (dark/light mode) and the API client — are implemented once via React Context (ThemeContext.jsx) and a centralized Axios instance (api/client.js) respectively, avoiding prop-drilling and duplicated fetch logic across pages."
  ),
  h2("17.3 Styling & Design System"),
  p(
    "Tailwind CSS is configured with a custom primary color palette (a green scale appropriate to an agricultural product) and custom animation keyframes (fade-in, slide-up, float) defined in tailwind.config.js. Shared component classes (.card, .btn-primary, .input-field, .label-text) are defined once via Tailwind's @layer components directive in index.css, ensuring visual consistency without repeating utility class strings across every component."
  ),
  h2("17.4 Data Visualization"),
  p(
    "Recharts is used for two distinct visualizations: a radial confidence gauge on the prediction result card, and grouped/stacked bar charts comparing model metrics and feature importance on the Model Insights page. Framer Motion provides entrance and hover animations throughout (fade/slide transitions on page load, scale-on-hover for interactive cards), giving the interface a polished, modern feel without harming usability or accessibility."
  ),
  h2("17.5 Dark Mode"),
  p(
    "Dark mode is implemented via Tailwind's class-based dark mode strategy (darkMode: \"class\"), toggled through ThemeContext, which adds/removes a dark class on the document root and persists the user's preference to localStorage, respecting the operating system's prefers-color-scheme as an initial default for first-time visitors."
  ),
  h2("17.6 Responsiveness"),
  p(
    "All layouts use Tailwind's responsive utility prefixes (sm:, md:, lg:) to adapt grid column counts, font sizes, and spacing across mobile, tablet, and desktop breakpoints; the navigation bar collapses into a mobile menu below the md breakpoint."
  ),
];

const backendDesignChapter = [
  h1("CHAPTER 18: BACKEND DESIGN"),
  p(
    "The backend follows a layered, modular architecture within backend/app/, separating configuration, database access, ORM models, request/response schemas, ML inference, routing, and application wiring into distinct files."
  ),
  h2("18.1 Module Responsibilities"),
  simpleTable(
    ["Module", "Responsibility"],
    [
      ["config.py", "Centralized, environment-variable-driven settings (Settings class)"],
      ["logger.py", "Console + rotating file logging configuration"],
      ["database.py", "SQLAlchemy engine/session setup and the get_db() dependency"],
      ["models.py", "SQLAlchemy ORM model(s), e.g. PredictionHistory"],
      ["schemas.py", "Pydantic request/response schemas with validation"],
      ["ml/train.py", "Offline training pipeline (Chapter 14)"],
      ["ml/predict.py", "CropPredictor service: loads artifacts, runs inference"],
      ["ml/crop_data.py", "Static agronomic knowledge base for all 22 crops"],
      ["routers/predict.py", "POST /api/predict endpoint"],
      ["routers/crops.py", "GET /api/crops, /api/crops/{name} endpoints"],
      ["routers/stats.py", "GET /api/stats, /api/dataset-stats, /api/history endpoints"],
      ["main.py", "FastAPI app instantiation, middleware, router registration, lifespan events"],
    ],
    [2400, 6960]
  ),
  h2("18.2 Dependency Injection"),
  p(
    "FastAPI's dependency injection system is used throughout via the get_db() generator function, which yields a database session per request and guarantees it is closed afterward (in a finally block) regardless of whether the request succeeds or raises an exception — preventing connection leaks."
  ),
  h2("18.3 Application Lifecycle"),
  p(
    "An async lifespan context manager in main.py ensures database tables are created (Base.metadata.create_all) exactly once at application startup, and logs whether the ML model was successfully loaded, giving immediate operational visibility (via container logs) into whether the API is ready to serve real predictions."
  ),
  h2("18.4 Logging & Observability"),
  p(
    "A centralized logger (logger.py) writes to both the console (for Docker/container log aggregation) and a rotating file handler (logs/app.log, capped at 5MB with 3 backups), ensuring the API remains debuggable in both development and containerized production environments without unbounded log growth."
  ),
];

const databaseDesignChapter = [
  h1("CHAPTER 19: DATABASE DESIGN"),
  p(
    "The system uses SQLite, accessed through SQLAlchemy's ORM, as a lightweight, zero-configuration, file-based relational database appropriate for the scale of this application. This section documents its schema."
  ),
  h2("19.1 Schema: prediction_history"),
  simpleTable(
    ["Column", "Type", "Description"],
    [
      ["id", "Integer (PK)", "Auto-incrementing primary key"],
      ["nitrogen", "Float", "Submitted nitrogen value"],
      ["phosphorus", "Float", "Submitted phosphorus value"],
      ["potassium", "Float", "Submitted potassium value"],
      ["temperature", "Float", "Submitted temperature value"],
      ["humidity", "Float", "Submitted humidity value"],
      ["ph", "Float", "Submitted pH value"],
      ["rainfall", "Float", "Submitted rainfall value"],
      ["predicted_crop", "String", "The crop predicted by the model"],
      ["confidence", "Float", "Model's confidence (0-1) in the top prediction"],
      ["model_used", "String", "Name of the model that served the prediction (e.g. random_forest)"],
      ["created_at", "DateTime", "UTC timestamp of the prediction request"],
    ],
    [2400, 1800, 5160]
  ),
  h2("19.2 Design Rationale"),
  p(
    "Storing the full input feature vector alongside the prediction (rather than just the output) was a deliberate design choice: it allows future analysis of which soil/climate profiles are most commonly queried, supports potential retraining-on-real-usage-data workflows, and provides a complete audit trail for any given historical recommendation — important in an agricultural advisory context where a farmer might reasonably ask 'why was this crop recommended to me three months ago?'"
  ),
  h2("19.3 Persistence Failure Handling"),
  p(
    "History persistence is treated as best-effort: if a database write fails for any reason (e.g. disk full, transient lock), the exception is caught, logged, and the transaction is rolled back, but the prediction response is still returned successfully to the user. This reflects a deliberate reliability prioritization — a user should never see a failed request merely because the auxiliary history-logging feature encountered an issue."
  ),
  h2("19.4 Migration Path"),
  p(
    "Because access is mediated entirely through the SQLAlchemy ORM rather than raw SQL, migrating from SQLite to a production-grade RDBMS such as PostgreSQL in a future deployment would require only a change to the DATABASE_URL environment variable (and, for large existing datasets, a data migration script) — no changes to application logic."
  ),
];

module.exports = {
  apiDesignChapter, frontendDesignChapter, backendDesignChapter, databaseDesignChapter,
};
