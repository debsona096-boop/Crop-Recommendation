const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, PageBreak, Header, Footer, PageNumber, NumberFormat,
  convertInchesToTwip, VerticalAlign,
  GREEN, h1, h2, h3, p, bullet, caption, centerImage, simpleTable, fs,
} = require("./helpers.js");

// ===================== FRONT MATTER =====================

const coverPage = [
  new Paragraph({ text: "", spacing: { after: 800 } }),
  new Paragraph({
    children: [new TextRun({ text: "INTERNSHIP PROJECT REPORT", bold: true, size: 32, color: GREEN })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "ON", size: 24 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "AGRISENSE: A MACHINE LEARNING-BASED", bold: true, size: 40 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "CROP RECOMMENDATION SYSTEM", bold: true, size: 40 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
  }),
  new Paragraph({
    children: [
      new TextRun({
        text: "A full-stack web application combining Scikit-learn / XGBoost machine learning models with a FastAPI backend and a React + Tailwind CSS frontend to recommend the most suitable crop from soil and climate parameters.",
        italics: true,
        size: 22,
        color: "555555",
      }),
    ],
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "Submitted in partial fulfilment of the requirements for the internship program", size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "in Artificial Intelligence / Machine Learning & Full Stack Development", size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "Submitted by:", bold: true, size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "[Student Name]", size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "[Enrollment / Roll Number]", size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "[Course / Program Name, e.g. B.Tech Computer Science & Engineering]", size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "Under the Guidance of:", bold: true, size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "[Mentor / Supervisor Name]", size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "[Designation, Organization Name]", size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "[Institution / Organization Name]", bold: true, size: 24 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "[City, State]", size: 22 })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 40 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "[Month, Year]", size: 22 })],
    alignment: AlignmentType.CENTER,
  }),
];

const certificatePage = [
  new Paragraph({
    text: "CERTIFICATE",
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
  }),
  p(
    "This is to certify that the project report entitled \u201CAgriSense: A Machine Learning-Based Crop Recommendation System\u201D is a bona fide record of the internship work carried out by [Student Name], [Enrollment/Roll Number], during the period [Start Date] to [End Date], under my/our supervision and guidance, in partial fulfilment of the requirements of the internship program in Artificial Intelligence / Machine Learning & Full Stack Development."
  ),
  p(
    "The work presented in this report is original and has been carried out by the student. It has not been submitted elsewhere for the award of any other degree or diploma. The project demonstrates a sound understanding of machine learning model development, REST API design, and modern frontend engineering, and is recommended for evaluation."
  ),
  new Paragraph({ text: "", spacing: { after: 600 } }),
  new Paragraph({
    children: [new TextRun({ text: "Date: ______________", size: 22 })],
    spacing: { after: 100 },
  }),
  new Paragraph({
    children: [new TextRun({ text: "Place: ______________", size: 22 })],
    spacing: { after: 600 },
  }),
  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [4680, 4680],
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 4680, type: WidthType.DXA },
            borders: { top: {style:"none"}, bottom: {style:"none"}, left:{style:"none"}, right:{style:"none"} },
            children: [
              new Paragraph({ text: "", spacing: { after: 600 } }),
              new Paragraph({ children: [new TextRun({ text: "_______________________", size: 22 })] }),
              new Paragraph({ children: [new TextRun({ text: "Internal Guide / Mentor", bold: true, size: 22 })] }),
              new Paragraph({ children: [new TextRun({ text: "[Name & Designation]", size: 20 })] }),
            ],
          }),
          new TableCell({
            width: { size: 4680, type: WidthType.DXA },
            borders: { top: {style:"none"}, bottom: {style:"none"}, left:{style:"none"}, right:{style:"none"} },
            children: [
              new Paragraph({ text: "", spacing: { after: 600 } }),
              new Paragraph({ children: [new TextRun({ text: "_______________________", size: 22 })] }),
              new Paragraph({ children: [new TextRun({ text: "Head of Department / Program Coordinator", bold: true, size: 22 })] }),
              new Paragraph({ children: [new TextRun({ text: "[Name & Designation]", size: 20 })] }),
            ],
          }),
        ],
      }),
    ],
  }),
];

const declarationPage = [
  new Paragraph({
    text: "DECLARATION",
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
  }),
  p(
    "I hereby declare that the project report entitled \u201CAgriSense: A Machine Learning-Based Crop Recommendation System\u201D submitted in partial fulfilment of the requirements for the internship program is an original record of work carried out by me under the guidance of [Mentor Name]."
  ),
  p(
    "I further declare that this report, or any part of it, has not been submitted to any other institute or university for the award of any degree, diploma, or certificate. All sources of information and assistance used in the preparation of this report have been duly acknowledged. The dataset used for model training was synthetically generated for this project (see Chapter 12: Dataset Description) to ensure the work is original and free of third-party licensing restrictions."
  ),
  new Paragraph({ text: "", spacing: { after: 600 } }),
  new Paragraph({ children: [new TextRun({ text: "Date: ______________", size: 22 })], spacing: { after: 100 } }),
  new Paragraph({ children: [new TextRun({ text: "Place: ______________", size: 22 })], spacing: { after: 600 } }),
  new Paragraph({ children: [new TextRun({ text: "_______________________", size: 22 })] }),
  new Paragraph({ children: [new TextRun({ text: "[Student Name]", bold: true, size: 22 })] }),
  new Paragraph({ children: [new TextRun({ text: "[Enrollment / Roll Number]", size: 20 })] }),
];

const acknowledgementPage = [
  new Paragraph({
    text: "ACKNOWLEDGEMENT",
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
  }),
  p(
    "I would like to express my sincere gratitude to my mentor, [Mentor Name], for their invaluable guidance, patience, and constructive feedback throughout the course of this internship. Their insights into both machine learning best practices and production-grade software architecture were instrumental in shaping the final outcome of this project."
  ),
  p(
    "I am also thankful to [Institution / Organization Name] for providing the opportunity, infrastructure, and mentorship needed to undertake this project. I extend my appreciation to the faculty and staff of [Department Name] for their continuous support and encouragement."
  ),
  p(
    "Finally, I would like to thank my family and peers for their unwavering support and motivation during the course of this internship. This project would not have been possible without the collective encouragement of everyone mentioned above."
  ),
  new Paragraph({ text: "", spacing: { after: 400 } }),
  new Paragraph({ children: [new TextRun({ text: "[Student Name]", bold: true, size: 22 })], alignment: AlignmentType.RIGHT }),
];

const abstractPage = [

  new Paragraph({
    text: "ABSTRACT",
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
  }),
  p(
    "Agriculture remains one of the most fundamental sectors of the global economy, yet farmers frequently face difficulty deciding which crop is best suited to their land's soil composition and prevailing climate. Poor crop selection leads to reduced yields, wasted resources, and financial loss. This project, AgriSense, addresses this problem by building a complete, production-style Crop Recommendation System that applies supervised machine learning to suggest the most agronomically suitable crop from seven measurable soil and climate parameters: Nitrogen (N), Phosphorus (P), Potassium (K), temperature, humidity, soil pH, and rainfall."
  ),
  p(
    "The system was engineered as a full-stack web application. The backend, built with FastAPI (Python), exposes a documented REST API that wraps a trained Scikit-learn/XGBoost inference pipeline and persists every prediction to a SQLite database for auditability. Four classification algorithms — Decision Tree, Random Forest, Support Vector Machine (SVM), and XGBoost — were trained on an agronomically-modelled dataset of 2,200 samples spanning 22 crop classes, and evaluated using Accuracy, Precision, Recall, F1-score, cross-validation, and confusion matrix analysis. The Random Forest classifier was automatically selected as the best-performing model, achieving a weighted F1-score of approximately 95.2% on a held-out test set, and its artifacts (model, scaler, label encoder) are persisted and loaded by the API at runtime."
  ),
  p(
    "The frontend, built with React and Tailwind CSS, provides a modern, responsive, and animated dashboard offering real-time crop prediction with a confidence score, a browsable knowledge base covering growing tips, fertilizer and irrigation recommendations, harvest periods, market demand, disease prevention, and organic farming suggestions for all 22 crops, as well as a model-insights view exposing performance metrics and feature importance, and a history view of past predictions. The entire system is containerized with Docker and orchestrated via docker-compose for one-command deployment, and is accompanied by full API documentation, an installation guide, and a user manual."
  ),
  p(
    "This report documents the complete lifecycle of the project — from problem definition and literature review, through system design, data preprocessing, model training and evaluation, to API/frontend/database design, testing, and results — and concludes with a discussion of the system's advantages, limitations, and scope for future enhancement, such as integrating real-time weather API data, satellite soil imagery, and yield-prediction capabilities."
  ),
];

module.exports = { coverPage, certificatePage, declarationPage, acknowledgementPage, abstractPage };
