const { Paragraph, TextRun, HeadingLevel, AlignmentType, TabStopType, TabStopPosition } = require("docx");
const { h1, h2, h3, p, bullet, simpleTable } = require("./helpers.js");

const TOC_ENTRIES = [
  ["Chapter 1: Introduction", 1],
  ["Chapter 2: Problem Statement", 3],
  ["Chapter 3: Objectives", 4],
  ["Chapter 4: Literature Review", 5],
  ["Chapter 5: Existing System", 7],
  ["Chapter 6: Proposed System", 8],
  ["Chapter 7: System Architecture", 9],
  ["Chapter 8: Workflow", 10],
  ["Chapter 9: Technology Stack", 11],
  ["Chapter 10: Dataset Description", 13],
  ["Chapter 11: Data Preprocessing", 15],
  ["Chapter 12: Machine Learning Algorithms Used", 16],
  ["Chapter 13: Why These Algorithms Were Chosen", 17],
  ["Chapter 14: Model Training", 18],
  ["Chapter 15: Performance Evaluation", 19],
  ["Chapter 16: API Design", 21],
  ["Chapter 17: Frontend Design", 23],
  ["Chapter 18: Backend Design", 25],
  ["Chapter 19: Database Design", 26],
  ["Chapter 20: Testing", 28],
  ["Chapter 21: Results", 30],
  ["Chapter 22: Screenshots", 32],
  ["Chapter 23: Advantages", 33],
  ["Chapter 24: Limitations", 34],
  ["Chapter 25: Future Scope", 35],
  ["Chapter 26: Conclusion", 36],
  ["Chapter 27: References", 37],
];

function tocEntry(title, pageNum) {
  return new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX, leader: "dot" }],
    children: [
      new TextRun({ text: title, size: 22 }),
      new TextRun({ text: `\t${pageNum}`, size: 22 }),
    ],
    spacing: { after: 140 },
  });
}

const tocPage = [
  new Paragraph({
    text: "TABLE OF CONTENTS",
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
  }),
  ...TOC_ENTRIES.map(([title, pg]) => tocEntry(title, pg)),
];

const introChapter = [
  h1("CHAPTER 1: INTRODUCTION"),
  p(
    "Agriculture forms the backbone of food security and rural livelihoods worldwide, and the choice of which crop to cultivate on a given plot of land is one of the most consequential decisions a farmer makes each season. This decision is traditionally guided by experience, local convention, or the advice of agricultural extension officers. However, soil composition and climate can vary substantially even across small geographic areas, and traditional decision-making does not always account for the precise nutrient and climatic profile of a specific field."
  ),
  p(
    "Advances in machine learning and the increasing availability of soil and climate sensor data have created an opportunity to make crop selection more precise, data-driven, and accessible. By training a classification model on historical records that pair measurable soil and climate parameters with the crop that thrived under those conditions, it becomes possible to recommend a suitable crop for a new, previously unseen combination of parameters."
  ),
  p(
    "This project, AgriSense, implements such a system end-to-end: a machine learning pipeline that trains and compares multiple classification algorithms, a REST API that serves predictions in real time, and a web-based dashboard that presents those predictions alongside actionable agronomic guidance. The system is designed not as an isolated model but as a complete, deployable software product, reflecting the kind of full-stack engineering work expected in a professional machine learning engineering role."
  ),
  h2("1.1 Motivation"),
  p(
    "The motivation for this project stems from three observations. First, incorrect crop selection is a leading cause of suboptimal yields and wasted agricultural inputs (fertilizer, water, labor), directly affecting farmer income. Second, while agronomic knowledge about which crops suit which conditions is well established in agricultural science, it is not always readily accessible or usable in a data-driven form by an individual farmer or student. Third, from an engineering education standpoint, crop recommendation is a well-scoped, real-world problem that touches nearly every layer of a modern software stack — data preprocessing, supervised learning, model evaluation, API design, database persistence, and frontend engineering — making it an ideal vehicle for demonstrating full-stack machine learning engineering skills."
  ),
  h2("1.2 Scope of the Project"),
  p("The scope of this project includes:"),
  bullet("Generating and documenting a structured, agronomically-informed dataset of soil and climate parameters across 22 crop classes."),
  bullet("Training and rigorously comparing four supervised classification algorithms: Decision Tree, Random Forest, SVM, and XGBoost."),
  bullet("Automatically selecting and persisting the best-performing model based on weighted F1-score."),
  bullet("Building a documented, validated, and error-handled REST API using FastAPI to serve predictions and supporting data."),
  bullet("Persisting every prediction request to a SQLite database for history and auditability."),
  bullet("Building a modern, responsive, animated, dark-mode-capable React + Tailwind CSS dashboard consuming that API."),
  bullet("Containerizing the entire system with Docker and docker-compose for reproducible deployment."),
  bullet("Producing complete supporting documentation: API reference, installation guide, user manual, and this report."),
  p(
    "Explicitly out of scope: real-time integration with live weather APIs or satellite imagery, mobile native applications, multi-language localization, and yield-quantity prediction (as opposed to crop-type recommendation) — each of which is discussed as future work in Chapter 27."
  ),
];

const problemStatementChapter = [
  h1("CHAPTER 2: PROBLEM STATEMENT"),
  p(
    "Farmers and agricultural planners often lack a fast, objective, data-driven method to determine which crop is best suited to a specific combination of soil nutrient levels and climatic conditions. Existing decision-making relies heavily on regional convention, generational experience, or manual consultation with agronomists, none of which scale efficiently or account precisely for quantifiable soil test results."
  ),
  p(
    "Formally, the problem can be stated as: given a 7-dimensional feature vector x = (N, P, K, temperature, humidity, pH, rainfall) describing the soil nutrient content and prevailing climate of a plot of land, predict the crop label y from a set of C candidate crops that is most likely to thrive under those conditions, and additionally provide the practical agronomic guidance (fertilizer, irrigation, harvest timing, disease prevention) needed to act on that recommendation."
  ),
  p(
    "This is a multi-class classification problem in the machine learning sense. The challenge lies not only in achieving high classification accuracy, but in packaging that classification capability into a usable, reliable, and well-documented software system that a non-technical end user (a farmer, agricultural student, or extension worker) could operate through a simple web interface."
  ),
];

const objectivesChapter = [
  h1("CHAPTER 3: OBJECTIVES"),
  p("The primary objectives of this internship project are:"),
  bullet("To design and generate a representative, well-structured dataset capturing the relationship between soil/climate parameters and suitable crop type."),
  bullet("To preprocess the data appropriately (encoding, scaling, splitting) for supervised multi-class classification."),
  bullet("To implement, train, and evaluate four distinct classification algorithms — Decision Tree, Random Forest, SVM, and XGBoost — using a consistent, reproducible methodology."),
  bullet("To rigorously compare these models using Accuracy, Precision, Recall, F1-score, cross-validation, and confusion matrix analysis, and to automatically select the best-performing model."),
  bullet("To design and implement a modular, well-documented REST API using FastAPI that exposes prediction, crop-information, and statistics endpoints with proper input validation and error handling."),
  bullet("To design a relational schema and persist prediction history using SQLite and SQLAlchemy."),
  bullet("To design and implement a responsive, accessible, and visually polished frontend dashboard using React and Tailwind CSS, including a dark mode and data visualizations."),
  bullet("To containerize the complete system using Docker for reproducible, one-command deployment."),
  bullet("To produce professional-grade documentation suitable for open-source publication and internship evaluation."),
];

const literatureReviewChapter = [
  h1("CHAPTER 4: LITERATURE REVIEW"),
  p(
    "The application of machine learning to agricultural decision-making, often termed precision agriculture or smart farming, has been an active area of research over the past decade. This chapter reviews the conceptual foundations and prior approaches relevant to crop recommendation systems."
  ),
  h2("4.1 Precision Agriculture and Data-Driven Farming"),
  p(
    "Precision agriculture refers to the practice of using data — from soil sensors, weather stations, satellite imagery, or historical records — to make farm management decisions more precise and resource-efficient. A recurring theme in this literature is that soil macronutrients (Nitrogen, Phosphorus, Potassium), soil pH, and climatic variables (temperature, humidity, rainfall) are the most consistently predictive features for crop suitability, which directly informs the choice of the seven input features used in this project."
  ),
  h2("4.2 Classification Algorithms for Agricultural Prediction"),
  p(
    "Tree-based ensemble methods such as Random Forest and Gradient Boosting (including XGBoost) are widely reported in agricultural machine learning literature as strong performers for tabular, structured data of the kind produced by soil testing, owing to their ability to capture non-linear feature interactions without extensive feature engineering. Decision Trees, while typically less accurate than ensembles, are valued for their interpretability — a single tree can be visualized and reasoned about directly, which is pedagogically useful and can build farmer trust in a recommendation. Support Vector Machines (SVMs) with a Radial Basis Function (RBF) kernel are also commonly reported to perform competitively on this class of problem, particularly after feature scaling, because they can model non-linear decision boundaries in the transformed feature space."
  ),
  h2("4.3 Evaluation Methodology in Multi-Class Agricultural Classification"),
  p(
    "Because crop recommendation is inherently a multi-class problem (many candidate crops, not a binary yes/no), literature in this space consistently emphasizes reporting weighted Precision, Recall, and F1-score in addition to raw Accuracy, since accuracy alone can be misleading when class distributions are imbalanced. Confusion matrix analysis is likewise standard practice, as it reveals which specific crop pairs a model tends to confuse — often crops with genuinely overlapping agronomic requirements (e.g. rice and jute, both requiring high rainfall and humidity) — which is valuable diagnostic information distinct from a single aggregate score."
  ),
  h2("4.4 Full-Stack Machine Learning System Design"),
  p(
    "Beyond model selection, a growing body of applied machine learning engineering practice emphasizes that a model's value is only realized once it is served reliably to end users. This has popularized the pattern followed in this project: a Python-based ML pipeline (Scikit-learn/XGBoost) whose trained artifacts are wrapped by a lightweight, asynchronous REST API framework (FastAPI), decoupled from a modern JavaScript frontend framework (React) communicating over JSON, with a relational or embedded database (SQLite here) for persistence — an architecture sometimes referred to as an MLOps-lite or 'model-as-a-service' pattern, appropriate for small-to-medium scale deployments such as this one."
  ),
  h2("4.5 Research Gap Addressed by This Project"),
  p(
    "While numerous academic notebooks demonstrate crop-recommendation model training in isolation (typically achieving high accuracy on the well-known public Kaggle crop recommendation dataset schema), fewer publicly available projects carry that model through to a fully productionized, documented, containerized, full-stack application with proper input validation, error handling, logging, prediction history, and a polished user interface. This project addresses that gap by treating the machine learning model as one component of a complete software system rather than the entire deliverable."
  ),
];

const existingSystemChapter = [
  h1("CHAPTER 5: EXISTING SYSTEM"),
  p(
    "Prior to undertaking this project, crop selection support available to a typical farmer or student generally falls into one of the following categories:"
  ),
  h2("5.1 Manual / Experience-Based Decision Making"),
  p(
    "The most common existing approach is reliance on generational farming experience, local convention, and informal advice. While valuable, this approach does not scale to new or atypical soil/climate conditions, cannot be easily audited or improved, and is not accessible in a standardized digital form."
  ),
  h2("5.2 Agricultural Extension Services"),
  p(
    "Government or NGO-run agricultural extension services provide expert consultation, but these services are often under-resourced relative to the number of farmers needing support, and recommendations are not always backed by a systematic, quantifiable model of the farmer's specific soil test results."
  ),
  h2("5.3 Standalone Machine Learning Notebooks"),
  p(
    "Numerous academic projects and Kaggle notebooks demonstrate training a single classifier (most commonly Random Forest) on a crop-recommendation-style dataset and reporting accuracy, but stop at the notebook stage. These are valuable learning exercises but are not usable by an end user: there is no API, no input validation, no persistence of results, and no interface beyond the notebook itself. They also typically compare fewer algorithms and do not include the agronomic guidance layer (fertilizer, irrigation, disease prevention) that makes a recommendation actionable."
  ),
  h2("5.4 Limitations of Existing Approaches"),
  bullet("No systematic, quantitative use of soil test data in most real-world decision-making."),
  bullet("Limited scalability of expert-driven advisory services."),
  bullet("Machine learning notebooks that stop short of a usable, deployable application."),
  bullet("Lack of integrated agronomic guidance (fertilizer/irrigation/harvest/disease) alongside the raw prediction."),
  bullet("No persistent record of past recommendations for review or analysis."),
];

const proposedSystemChapter = [
  h1("CHAPTER 6: PROPOSED SYSTEM"),
  p(
    "AgriSense addresses the limitations identified in Chapter 5 by proposing a complete, deployable, full-stack crop recommendation system with the following distinguishing characteristics:"
  ),
  h2("6.1 Key Proposed Capabilities"),
  bullet("A trained, automatically-selected best-of-four machine learning model (Decision Tree, Random Forest, SVM, XGBoost) exposed through a documented REST API rather than a static notebook."),
  bullet("Real-time inference (sub-second response times) with a returned confidence score and ranked alternative crop suggestions, so the user understands not just the top answer but the model's certainty and close contenders."),
  bullet("An integrated agronomic knowledge base covering all 22 supported crops — growing tips, fertilizer and irrigation recommendations, harvest period, market demand, disease prevention, and organic farming suggestions — automatically attached to every prediction and independently browsable."),
  bullet("Persistent storage of every prediction in a SQLite database, enabling a browsable history feature and future analytics."),
  bullet("A model-insights dashboard exposing the underlying model comparison metrics, feature importance, and confusion matrix, promoting transparency about how the recommendation was produced."),
  bullet("A modern, responsive, dark-mode-capable user interface built with React and Tailwind CSS, designed to be usable by non-technical end users."),
  bullet("Full input validation and error handling at the API layer (via Pydantic schemas), with clear, structured error responses."),
  bullet("Containerized deployment via Docker and docker-compose, so the entire system can be started with a single command on any machine with Docker installed."),
  h2("6.2 Design Philosophy"),
  p(
    "The system is designed around separation of concerns: the ML pipeline (training) is fully decoupled from the inference service (the FastAPI app loads pre-trained artifacts rather than retraining on each request), the backend is fully decoupled from the frontend (communicating only via a versioned JSON REST API), and the agronomic knowledge base is decoupled from the statistical model (allowing agronomic content to be updated without retraining, and vice versa). This separation mirrors production machine learning system design and makes each component independently testable, replaceable, and maintainable."
  ),
];

module.exports = {
  tocPage, introChapter, problemStatementChapter, objectivesChapter,
  literatureReviewChapter, existingSystemChapter, proposedSystemChapter,
};
