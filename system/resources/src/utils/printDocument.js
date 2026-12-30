/**
 * Printing without popup windows: the content is written into a hidden iframe and printed from there.
 *
 *   printInvoice(element, posSettings)      - a <pos-invoice>; paper follows the POS settings
 *   printElement(element, { paper, ... })   - any block (reports, ledger statements)
 *
 * Only CSS rules whose selector contains one of `prefixes` are copied, so the app's own
 * layout styles never leak into the printed page.
 */

function collectCss(prefixes) {
  let css = "";
  Array.from(document.styleSheets).forEach(sheet => {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch (e) {
      return; // cross-origin sheet
    }
    if (!rules) return;
    Array.from(rules).forEach(rule => {
      const text = rule.cssText || "";
      if (prefixes.some(prefix => text.indexOf(prefix) > -1)) {
        css += text + "\n";
      }
    });
  });
  return css;
}

function waitForImages(doc, timeout) {
  const images = Array.from(doc.images || []).filter(img => !img.complete);
  if (!images.length) return Promise.resolve();
  return new Promise(resolve => {
    let left = images.length;
    const done = () => {
      left -= 1;
      if (left <= 0) resolve();
    };
    images.forEach(img => {
      img.addEventListener("load", done);
      img.addEventListener("error", done);
    });
    setTimeout(resolve, timeout);
  });
}

const PAPER_WIDTH = { "58mm": 58, "80mm": 80, A5: 148, A4: 210 };

export function printElement(element, options = {}) {
  if (!element) return;

  const paper = PAPER_WIDTH[options.paper] ? options.paper : "A4";
  const roll = paper === "58mm" || paper === "80mm"; // thermal roll: page is as long as the content
  const landscape = !roll && options.landscape === true;
  const margin = options.margin || (roll ? "0" : "10mm");
  const prefixes = options.prefixes || [".pwg-invoice"];
  const widthMm = landscape ? (paper === "A4" ? 297 : 210) : PAPER_WIDTH[paper];

  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText =
    "position:fixed;left:-10000px;top:0;border:0;visibility:hidden;height:1000px;width:" + widthMm + "mm";
  document.body.appendChild(frame);

  const pageRule = roll
    ? ""
    : "@page{size:" + paper + (landscape ? " landscape" : "") + ";margin:" + margin + "}";

  const html =
    "<!DOCTYPE html><html><head><meta charset='utf-8'><title>" +
    (options.title || document.title || "Print") +
    "</title><style>" +
    "html,body{margin:0;padding:0;background:#fff;}" +
    "body{font-family:Arial,Helvetica,sans-serif;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact;}" +
    (roll ? "html,body{width:" + widthMm + "mm;}" : "") +
    collectCss(prefixes) +
    (options.css || "") +
    pageRule +
    "</style></head><body>" +
    element.outerHTML +
    "</body></html>";

  const doc = frame.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    if (frame.parentNode) frame.parentNode.removeChild(frame);
  };

  waitForImages(doc, 1500).then(() => {
    setTimeout(() => {
      if (roll) {
        // make the page exactly as long as the receipt, so the printer does not feed blank paper
        const heightMm = Math.ceil((doc.body.scrollHeight * 25.4) / 96) + 4;
        const style = doc.createElement("style");
        style.textContent = "@page{size:" + widthMm + "mm " + heightMm + "mm;margin:0}";
        doc.head.appendChild(style);
      }
      frame.contentWindow.addEventListener("afterprint", () => setTimeout(cleanup, 500));
      setTimeout(cleanup, 120000);
      frame.contentWindow.focus();
      frame.contentWindow.print();
    }, 150);
  });
}

/** Print a <pos-invoice> element on the paper chosen in POS settings. */
export function printInvoice(element, posSettings = {}) {
  const thermal = posSettings.printer_type !== "standard";
  const allowed = thermal ? ["58mm", "80mm"] : ["A4", "A5"];
  const paper = allowed.indexOf(posSettings.paper_size) > -1 ? posSettings.paper_size : thermal ? "80mm" : "A4";

  printElement(element, {
    paper,
    title: "Invoice",
    prefixes: [".pwg-invoice"]
  });
}
