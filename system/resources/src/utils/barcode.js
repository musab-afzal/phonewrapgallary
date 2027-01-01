// The same printed barcode can reach us in different forms: a UPC code is an EAN-13 with a
// zero in front, and labels of 7, 11, 12 or 13 digit product codes carry one extra check digit.

const RETAIL_FORMATS = ["ean13", "ean8", "upca", "upce", "itf", "itf14"];

const simplify = value => String(value || "").trim().toLowerCase();

const isRetail = format => RETAIL_FORMATS.includes(simplify(format).replace(/[^a-z0-9]/g, ""));

const hasCheckDigit = digits => {
  const sum = digits
    .slice(0, -1)
    .split("")
    .reverse()
    .reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === Number(digits.slice(-1));
};

// One name per printed barcode, whichever reader read it.
export function barcodeKey(text) {
  const code = simplify(text);
  return /^0\d{12}$/.test(code) ? code.slice(1) : code;
}

// Every way the shop may have typed this barcode as a product code, the exact one first.
export function barcodeForms(text, format) {
  const code = simplify(text);
  const forms = [code];
  if (/^0\d{12}$/.test(code)) forms.push(code.slice(1));
  if (/^\d{12}$/.test(code)) forms.push("0" + code);
  if (isRetail(format)) {
    forms
      .filter(form => /^(\d{8}|\d{12,14})$/.test(form) && hasCheckDigit(form))
      .forEach(form => forms.push(form.slice(0, -1)));
  }
  return forms;
}

export function findByBarcode(products, text, format) {
  for (const form of barcodeForms(text, format)) {
    const product = form && products.find(item => simplify(item.code) === form || simplify(item.barcode) === form);
    if (product) return product;
  }
  return null;
}
