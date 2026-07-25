const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, PageBreak, Header, Footer, PageNumber, NumberFormat,
  TabStopType, TabStopPosition, LevelFormat, convertInchesToTwip, VerticalAlign, ImageRun,
} = require("docx");
const fs = require("fs");

const GREEN = "1F7A3D";
const DARKGRAY = "333333";
const LIGHTGREEN_SHADE = "E8F5E9";

function h1(text) {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 200 },
    pageBreakBefore: true,
  });
}
function h2(text) {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 160 },
  });
}
function h3(text) {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 120 },
  });
}
function p(text, opts = {}) {
  return new Paragraph({
    children: [new TextRun({ text, size: 22 })],
    spacing: { after: 180, line: 300 },
    alignment: AlignmentType.JUSTIFIED,
    ...opts,
  });
}
function bullet(text) {
  return new Paragraph({
    children: [new TextRun({ text, size: 22 })],
    bullet: { level: 0 },
    spacing: { after: 90, line: 280 },
  });
}
function numbered(text, refNum = "num-list") {
  return new Paragraph({
    children: [new TextRun({ text, size: 22 })],
    numbering: { reference: refNum, level: 0 },
    spacing: { after: 90, line: 280 },
  });
}
function caption(text) {
  return new Paragraph({
    children: [new TextRun({ text, italics: true, size: 20, color: "555555" })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 240 },
  });
}
function centerImage(path, width, height, captionText) {
  const children = [
    new Paragraph({
      children: [new ImageRun({ data: fs.readFileSync(path), transformation: { width, height }, type: "png" })],
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 100 },
    }),
  ];
  if (captionText) children.push(caption(captionText));
  return children;
}

function simpleTable(headerRow, rows, colWidths) {
  const tableWidth = colWidths.reduce((a, b) => a + b, 0);
  const mkCell = (text, isHeader = false) =>
    new TableCell({
      width: { size: colWidths[0], type: WidthType.DXA },
      shading: isHeader ? { type: ShadingType.CLEAR, fill: GREEN } : undefined,
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [
        new Paragraph({
          children: [new TextRun({ text, bold: isHeader, color: isHeader ? "FFFFFF" : "000000", size: 20 })],
        }),
      ],
    });

  const headerCells = headerRow.map((text, i) =>
    new TableCell({
      width: { size: colWidths[i], type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, fill: GREEN },
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({ children: [new TextRun({ text, bold: true, color: "FFFFFF", size: 20 })] })],
    })
  );

  const bodyRows = rows.map(
    (row, ri) =>
      new TableRow({
        children: row.map(
          (text, i) =>
            new TableCell({
              width: { size: colWidths[i], type: WidthType.DXA },
              shading: ri % 2 === 0 ? undefined : { type: ShadingType.CLEAR, fill: "F5F5F5" },
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 70, bottom: 70, left: 120, right: 120 },
              children: [new Paragraph({ children: [new TextRun({ text: String(text), size: 20 })] })],
            })
        ),
      })
  );

  return new Table({
    width: { size: tableWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [new TableRow({ tableHeader: true, children: headerCells }), ...bodyRows],
  });
}

module.exports = {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, PageBreak, Header, Footer, PageNumber, NumberFormat,
  TabStopType, TabStopPosition, LevelFormat, convertInchesToTwip, VerticalAlign, ImageRun,
  GREEN, DARKGRAY, LIGHTGREEN_SHADE,
  h1, h2, h3, p, bullet, numbered, caption, centerImage, simpleTable, fs,
};
