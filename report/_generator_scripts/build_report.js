const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Header, Footer, PageNumber, NumberFormat, convertInchesToTwip,
} = require("./helpers.js");
const fs = require("fs");

const {
  coverPage, certificatePage, declarationPage, acknowledgementPage, abstractPage,
} = require("./part1_frontmatter.js");

const {
  tocPage, introChapter, problemStatementChapter, objectivesChapter,
  literatureReviewChapter, existingSystemChapter, proposedSystemChapter,
} = require("./part2_intro.js");

const {
  architectureChapter, workflowChapter, techStackChapter, datasetChapter, preprocessingChapter,
} = require("./part3_architecture.js");

const {
  algorithmsChapter, whyChosenChapter, trainingChapter, evaluationChapter,
} = require("./part4_ml.js");

const {
  apiDesignChapter, frontendDesignChapter, backendDesignChapter, databaseDesignChapter,
} = require("./part5_design.js");

const {
  testingChapter, resultsChapter, screenshotsChapter, advantagesChapter,
  limitationsChapter, futureScopeChapter, conclusionChapter, referencesChapter,
} = require("./part6_results.js");

// ===================== DOCUMENT ASSEMBLY =====================

const bodyContent = [
  ...introChapter,
  ...problemStatementChapter,
  ...objectivesChapter,
  ...literatureReviewChapter,
  ...existingSystemChapter,
  ...proposedSystemChapter,
  ...architectureChapter,
  ...workflowChapter,
  ...techStackChapter,
  ...datasetChapter,
  ...preprocessingChapter,
  ...algorithmsChapter,
  ...whyChosenChapter,
  ...trainingChapter,
  ...evaluationChapter,
  ...apiDesignChapter,
  ...frontendDesignChapter,
  ...backendDesignChapter,
  ...databaseDesignChapter,
  ...testingChapter,
  ...resultsChapter,
  ...screenshotsChapter,
  ...advantagesChapter,
  ...limitationsChapter,
  ...futureScopeChapter,
  ...conclusionChapter,
  ...referencesChapter,
];

const footer = new Footer({
  children: [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "666666" }),
      ],
    }),
  ],
});

const header = new Header({
  children: [
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({ text: "AgriSense — Crop Recommendation System", size: 16, color: "999999", italics: true }),
      ],
    }),
  ],
});

const doc = new Document({
  creator: "AgriSense Internship Project",
  title: "AgriSense: A Machine Learning-Based Crop Recommendation System",
  description: "Internship project report",
  styles: {
    default: {
      document: {
        run: { font: "Calibri", size: 22 },
      },
      heading1: {
        run: { font: "Calibri", size: 32, bold: true, color: "1F7A3D" },
        paragraph: { spacing: { before: 240, after: 200 } },
      },
      heading2: {
        run: { font: "Calibri", size: 26, bold: true, color: "205A2D" },
        paragraph: { spacing: { before: 220, after: 140 } },
      },
      heading3: {
        run: { font: "Calibri", size: 24, bold: true, color: "333333" },
        paragraph: { spacing: { before: 160, after: 100 } },
      },
    },
  },
  numbering: {
    config: [
      {
        reference: "num-list",
        levels: [{ level: 0, format: "decimal", text: "%1.", alignment: AlignmentType.START }],
      },
    ],
  },
  sections: [
    // Front matter section — no header/footer, no page numbers displayed as body
    {
      properties: {
        page: {
          size: { width: 12240, height: 15840 }, // US Letter
          margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
        },
      },
      children: [
        ...coverPage,
        new Paragraph({ children: [], pageBreakBefore: true }),
        ...certificatePage,
        new Paragraph({ children: [], pageBreakBefore: true }),
        ...declarationPage,
        new Paragraph({ children: [], pageBreakBefore: true }),
        ...acknowledgementPage,
        new Paragraph({ children: [], pageBreakBefore: true }),
        ...abstractPage,
        new Paragraph({ children: [], pageBreakBefore: true }),
        ...tocPage,
      ],
    },
    // Main body section — with header/footer/page numbers
    {
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      headers: { default: header },
      footers: { default: footer },
      children: bodyContent,
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(__dirname + "/Internship_Report.docx", buffer);
  console.log("Report generated: Internship_Report.docx");
});
