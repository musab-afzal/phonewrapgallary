import JsBarcode from "jsbarcode";

// One printed sheet of product labels. The preview and the print window both use this file,
// so what is on the screen is what comes out of the printer.

const PX = 96; // CSS pixels in one inch
const A4_HEIGHT = 11.69;

// width and height of one label in inches, font and bar (height of the barcode) in pixels
const size = (perSheet, a4, columns, width, height, font, bar) => ({
  value: "style" + perSheet,
  label: `${perSheet} per sheet ${a4 ? "(a4) " : ""}(${width} * ${height})`,
  perSheet, a4, columns, width, height, font, bar
});

export const PAPER_SIZES = [
  size(40, true, 4, 1.799, 1.003, 10, 25),
  size(30, false, 3, 2.625, 1, 10, 25),
  size(24, true, 3, 2.48, 1.334, 12, 35),
  size(20, false, 2, 4, 1, 10, 25),
  size(18, true, 3, 2.5, 1.835, 14, 50),
  size(14, false, 2, 4, 1.33, 12, 35),
  size(12, true, 3, 2.5, 2.834, 16, 80),
  size(10, false, 2, 4, 2, 16, 60)
];

const BORDER = 1;
const PADDING = 3;
// empty space a scanner needs between the bars and the cutting line
const QUIET_ZONE = 12;

const lineHeight = paper => Math.round(paper.font * 1.2);

/** How many labels go on each page, for example 50 labels on a sheet of 40: [40, 10]. */
export function labelPages(labels, paper) {
  const count = Math.max(0, parseInt(labels, 10) || 0);
  const pages = Array(Math.floor(count / paper.perSheet)).fill(paper.perSheet);
  return count % paper.perSheet ? pages.concat(count % paper.perSheet) : pages;
}

/** Lines the product name may use (1 or 2), so the barcode below it always fits in the label. */
export function nameLines(paper, otherLines) {
  const room = paper.height * PX - 2 * BORDER - 2 * PADDING - paper.bar - otherLines * lineHeight(paper);
  return room >= 2 * lineHeight(paper) ? 2 : 1;
}

/** The barcode as SVG text. A code its own barcode type cannot hold is printed as Code 128. */
export function barcodeSvg(code, type, paper) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const draw = format => {
    let valid = false;
    JsBarcode(svg, String(code), {
      format,
      width: 1,
      height: paper.bar,
      margin: 0,
      displayValue: false,
      valid: result => (valid = result)
    });
    return valid;
  };
  if (!draw(type || "CODE128") && !draw("CODE128")) return "";

  const room = paper.width * PX - 2 * QUIET_ZONE;
  svg.setAttribute("width", Math.min(room, parseFloat(svg.getAttribute("width")) * 1.5));
  svg.setAttribute("height", paper.bar);
  svg.setAttribute("preserveAspectRatio", "none");
  return svg.outerHTML;
}

export function labelCss(paper) {
  const top = paper.a4 ? (A4_HEIGHT - (paper.perSheet / paper.columns) * paper.height) / 2 : 0.5;
  return `
    .label-page {
      box-sizing: border-box;
      width: 8.27in;
      margin: 10px auto;
      padding: ${top.toFixed(3)}in 0;
      background: #fff;
      border: 1px solid #ccc;
    }
    .label-grid {
      display: flex;
      flex-wrap: wrap;
      width: calc(${paper.columns * paper.width}in + ${BORDER}px);
      margin: 0 auto;
    }
    /* neighbours share one line: cut along it */
    .label-item {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: calc(${paper.width}in + ${BORDER}px);
      height: calc(${paper.height}in + ${BORDER}px);
      margin: 0 -${BORDER}px -${BORDER}px 0;
      padding: ${PADDING}px;
      overflow: hidden;
      border: ${BORDER}px solid #000;
      color: #000;
      font: bold ${paper.font}px/${lineHeight(paper)}px Arial, Helvetica, sans-serif;
      text-align: center;
    }
    .label-item > * { flex: none; max-width: 100%; }
    .label-line { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .label-name {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      overflow: hidden;
      overflow-wrap: anywhere;
      text-transform: uppercase;
    }
    .label-category { font-weight: normal; }
    .label-barcode svg { display: block; }
    @media print {
      @page { margin: 0; ${paper.a4 ? "size: A4 portrait;" : ""} }
      body { margin: 0; }
      .label-page {
        width: auto;
        margin: 0;
        padding-bottom: 0;
        border: 0;
        break-after: page;
      }
      .label-page:last-child { break-after: auto; }
    }`;
}
