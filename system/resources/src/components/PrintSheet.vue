<template>
  <!--
    A clean sheet used only for printing reports and ledger statements.
    Pages keep it inside a hidden wrapper and call print(); the screen layout stays untouched.

    Helper classes for the content (all scoped under .pwg-report):
      table            plain bordered table      .num    right aligned cell
      .pwg-report__boxes / .pwg-report__box      row of summary figures
      .pwg-report__section                       section heading
      .muted, .strong, .pos, .neg                text helpers
  -->
  <div class="pwg-report">
    <div class="pwg-report__header">
      <div>
        <div class="pwg-report__company">{{ company.CompanyName }}</div>
        <div v-if="company.CompanyAdress" class="muted">{{ company.CompanyAdress }}</div>
        <div v-if="company.CompanyPhone" class="muted">{{ company.CompanyPhone }}</div>
      </div>
      <div class="pwg-report__heading">
        <div class="pwg-report__title">{{ title }}</div>
        <div v-if="subtitle" class="muted">{{ subtitle }}</div>
        <div class="muted pwg-report__printed">{{ printedAt }}</div>
      </div>
    </div>
    <slot></slot>
  </div>
</template>

<script>
import { printElement } from "./../utils/printDocument";

export default {
  name: "print-sheet",
  props: {
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    company: { type: Object, default: () => ({}) }
  },
  data() {
    return { printedAt: "" };
  },
  methods: {
    /** options: { paper: 'A4' | 'A5', landscape: bool } */
    print(options = {}) {
      this.printedAt = "Printed: " + new Date().toLocaleString();
      // let the timestamp render before the sheet is copied to the printer
      this.$nextTick(() => {
        printElement(
          this.$el,
          Object.assign({ paper: "A4", prefixes: [".pwg-report"], title: this.title }, options)
        );
      });
    }
  }
};
</script>

<style>
.pwg-report {
  color: #000;
  background: #fff;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 11px;
  line-height: 1.35;
}
.pwg-report * {
  box-sizing: border-box;
}
.pwg-report .pwg-report__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8mm;
  padding-bottom: 3mm;
  margin-bottom: 4mm;
  border-bottom: 2px solid #111;
}
.pwg-report .pwg-report__company {
  font-size: 17px;
  font-weight: 700;
}
.pwg-report .pwg-report__heading {
  text-align: right;
}
.pwg-report .pwg-report__title {
  font-size: 15px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.pwg-report .pwg-report__printed {
  font-size: 9px;
}
.pwg-report .pwg-report__section {
  margin: 5mm 0 1.5mm;
  font-size: 12.5px;
  font-weight: 700;
  page-break-after: avoid;
}
.pwg-report .pwg-report__boxes {
  display: flex;
  flex-wrap: wrap;
  gap: 2mm;
  margin-bottom: 3mm;
}
.pwg-report .pwg-report__box {
  flex: 1 1 30mm;
  padding: 2mm 2.5mm;
  border: 1px solid #999;
  border-radius: 1.5mm;
}
.pwg-report .pwg-report__box span {
  display: block;
  font-size: 9px;
  color: #444;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
.pwg-report .pwg-report__box b {
  font-size: 13px;
}
.pwg-report table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 2mm;
  font: inherit;
  color: inherit;
}
.pwg-report th,
.pwg-report td {
  padding: 1.2mm 1.6mm;
  border: 1px solid #bbb;
  text-align: left;
  vertical-align: top;
  font-size: inherit;
  color: #000;
}
.pwg-report th {
  background: #eceef2;
  font-weight: 700;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.pwg-report tfoot td {
  font-weight: 700;
  background: #f5f6f8;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.pwg-report tr {
  page-break-inside: avoid;
}
.pwg-report .num {
  text-align: right;
  white-space: nowrap;
}
.pwg-report .muted {
  color: #444;
}
.pwg-report .strong {
  font-weight: 700;
}
.pwg-report .small {
  font-size: 9.5px;
}
.pwg-report .neg {
  color: #b00020;
}
.pwg-report .pos {
  color: #0a6b2d;
}
.pwg-report .pwg-report__empty {
  padding: 2mm 0;
  color: #555;
  font-style: italic;
}
.pwg-report .pwg-report__sign {
  display: flex;
  justify-content: space-between;
  margin-top: 14mm;
}
.pwg-report .pwg-report__sign span {
  width: 55mm;
  padding-top: 1.5mm;
  border-top: 1px solid #000;
  text-align: center;
}
</style>
