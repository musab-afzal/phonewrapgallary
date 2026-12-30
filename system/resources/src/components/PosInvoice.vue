<template>
  <!--
    One invoice layout for the whole app (POS, sales list, POS-settings preview).
    The look is driven by the POS settings: printer type (thermal / standard),
    paper size, font size, the texts typed in the invoice editor and the show/hide switches.
    Tax, discount and shipping lines only appear when they have a value.
  -->
  <div :class="rootClasses">
    <!-- ================= header ================= -->
    <div class="pwg-inv__head">
      <img
        v-if="opt.show_logo && logo"
        class="pwg-inv__logo"
        :src="logo"
        alt
        @error="logoFailed = true"
      >
      <div class="pwg-inv__company">
        <div v-if="opt.show_company_name && companyName" class="pwg-inv__name">{{ companyName }}</div>
        <div v-if="opt.show_address && companyAddress" class="pwg-inv__line">{{ companyAddress }}</div>
        <div v-if="contactLine" class="pwg-inv__line">{{ contactLine }}</div>
        <div v-if="opt.invoice_header" class="pwg-inv__line pwg-inv__pre">{{ opt.invoice_header }}</div>
      </div>
    </div>

    <div class="pwg-inv__title">{{ title }}</div>

    <!-- ================= bill info ================= -->
    <div class="pwg-inv__meta">
      <div v-if="opt.show_invoice_no && sale.Ref" class="pwg-inv__meta-item">
        <span>{{ $t('Invoice') }} #</span><b>{{ sale.Ref }}</b>
      </div>
      <div v-if="opt.show_date && sale.date" class="pwg-inv__meta-item">
        <span>{{ $t('date') }}</span><b>{{ sale.date }}</b>
      </div>
      <div v-if="opt.show_customer && sale.client_name" class="pwg-inv__meta-item">
        <span>{{ $t('Customer') }}</span><b>{{ sale.client_name }}</b>
      </div>
      <div v-if="opt.show_cashier && sale.cashier" class="pwg-inv__meta-item">
        <span>{{ $t('Cashier') }}</span><b>{{ sale.cashier }}</b>
      </div>
      <div v-if="opt.show_Warehouse && sale.warehouse_name" class="pwg-inv__meta-item">
        <span>{{ $t('warehouse') }}</span><b>{{ sale.warehouse_name }}</b>
      </div>
    </div>

    <!-- ================= items ================= -->
    <table class="pwg-inv__items">
      <thead>
        <tr>
          <th class="pwg-inv__num">#</th>
          <th class="pwg-inv__desc">{{ $t('Item') }}</th>
          <th class="pwg-inv__qty">{{ $t('Qty') }}</th>
          <th class="pwg-inv__price">{{ $t('Price') }}</th>
          <th class="pwg-inv__amount">{{ $t('Amount') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(line, index) in details" :key="index">
          <td class="pwg-inv__num">{{ index + 1 }}</td>
          <td class="pwg-inv__desc">
            {{ line.name }}
            <small v-if="opt.show_item_code && line.code" class="pwg-inv__sub">{{ line.code }}</small>
            <small v-if="line.is_imei && line.imei_number" class="pwg-inv__sub">{{ $t('IMEI_SN') }}: {{ line.imei_number }}</small>
          </td>
          <td class="pwg-inv__qty">{{ qty(line.quantity) }}<span v-if="line.unit_sale" class="pwg-inv__unit"> {{ line.unit_sale }}</span></td>
          <td class="pwg-inv__price">{{ money(unitPrice(line)) }}</td>
          <td class="pwg-inv__amount">{{ money(line.total) }}</td>
        </tr>
        <tr v-if="!details.length">
          <td colspan="5" class="pwg-inv__empty">-</td>
        </tr>
      </tbody>
    </table>

    <!-- ================= totals ================= -->
    <div class="pwg-inv__totals">
      <table>
        <tbody>
          <tr v-if="hasExtras">
            <td>{{ $t('SubTotal') }}</td>
            <td>{{ money(subtotal) }}</td>
          </tr>
          <tr v-if="showExtras && num(sale.taxe) > 0">
            <td>{{ $t('OrderTax') }}<span v-if="num(sale.tax_rate) > 0"> ({{ qty(sale.tax_rate) }}%)</span></td>
            <td>{{ money(sale.taxe) }}</td>
          </tr>
          <tr v-if="showExtras && num(sale.discount) > 0">
            <td>{{ $t('Discount') }}</td>
            <td>- {{ money(sale.discount) }}</td>
          </tr>
          <tr v-if="showExtras && num(sale.shipping) > 0">
            <td>{{ $t('Shipping') }}</td>
            <td>{{ money(sale.shipping) }}</td>
          </tr>
          <tr class="pwg-inv__grand">
            <td>{{ $t('Total') }}</td>
            <td>{{ symbol }} {{ money(sale.GrandTotal) }}</td>
          </tr>
          <tr v-if="num(sale.paid_amount) > 0">
            <td>{{ $t('Paid') }}</td>
            <td>{{ money(sale.paid_amount) }}</td>
          </tr>
          <tr v-if="due > 0">
            <td>{{ $t('Due') }}</td>
            <td>{{ money(due) }}</td>
          </tr>
          <tr v-if="change > 0">
            <td>{{ $t('Change') }}</td>
            <td>{{ money(change) }}</td>
          </tr>
          <tr v-if="num(sale.returned_amount) > 0">
            <td>{{ $t('Returned') }}</td>
            <td>- {{ money(sale.returned_amount) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ================= how it was paid ================= -->
    <div v-if="opt.show_payments && payments.length" class="pwg-inv__payments">
      <span class="pwg-inv__payments-label">{{ $t('PayeBy') }}:</span>
      <span v-for="(payment, index) in payments" :key="index" class="pwg-inv__payment">
        {{ payment.Reglement }} {{ money(payment.montant) }}<span v-if="index < payments.length - 1">, </span>
      </span>
    </div>

    <!-- ================= footer ================= -->
    <div class="pwg-inv__foot">
      <div v-if="opt.invoice_terms" class="pwg-inv__terms pwg-inv__pre">{{ opt.invoice_terms }}</div>
      <div v-if="opt.show_note && opt.note_customer" class="pwg-inv__note">{{ opt.note_customer }}</div>
      <div v-if="opt.show_barcode && sale.Ref" class="pwg-inv__barcode">
        <barcode
          :value="sale.Ref"
          format="CODE128"
          :height="isThermal ? 26 : 34"
          :width="1"
          :font-size="11"
          :margin="0"
          :text-margin="0"
        ></barcode>
      </div>
    </div>
  </div>
</template>

<script>
import VueBarcode from "vue-barcode";

// What an invoice looks like before anybody touched the POS settings.
export const INVOICE_DEFAULTS = {
  printer_type: "thermal",
  paper_size: "80mm",
  font_size: "normal",
  invoice_title: "",
  invoice_company_name: "",
  invoice_phone: "",
  invoice_email: "",
  invoice_address: "",
  invoice_header: "",
  invoice_terms: "",
  note_customer: "",
  show_logo: 1,
  show_company_name: 1,
  show_address: 1,
  show_phone: 1,
  show_email: 1,
  show_invoice_no: 1,
  show_date: 1,
  show_customer: 1,
  show_cashier: 0,
  show_Warehouse: 1,
  show_discount: 1,
  show_payments: 1,
  show_item_code: 0,
  show_note: 1,
  show_barcode: 1
};

export default {
  name: "pos-invoice",
  components: { barcode: VueBarcode },
  props: {
    sale: { type: Object, default: () => ({}) },
    details: { type: Array, default: () => [] },
    payments: { type: Array, default: () => [] },
    // company record (settings table): name, phone, address, email, logo
    setting: { type: Object, default: () => ({}) },
    // POS settings record (pos_settings table)
    options: { type: Object, default: () => ({}) },
    symbol: { type: String, default: "" }
  },
  data() {
    return { logoFailed: false };
  },
  computed: {
    opt() {
      const merged = Object.assign({}, INVOICE_DEFAULTS);
      Object.keys(this.options || {}).forEach(key => {
        if (this.options[key] !== null && this.options[key] !== undefined) {
          merged[key] = this.options[key];
        }
      });
      // switches arrive as 1/0, true/false or "1"/"0"
      Object.keys(merged).forEach(key => {
        if (key.indexOf("show_") === 0) {
          merged[key] = merged[key] === true || merged[key] === 1 || merged[key] === "1";
        }
      });
      return merged;
    },
    isThermal() {
      return this.opt.printer_type !== "standard";
    },
    paper() {
      const allowed = this.isThermal ? ["58mm", "80mm"] : ["A4", "A5"];
      if (allowed.indexOf(this.opt.paper_size) > -1) return this.opt.paper_size;
      return this.isThermal ? "80mm" : "A4";
    },
    rootClasses() {
      return [
        "pwg-invoice",
        this.isThermal ? "pwg-invoice--thermal" : "pwg-invoice--standard",
        "pwg-invoice--" + this.paper.toLowerCase(),
        "pwg-invoice--font-" + (this.opt.font_size || "normal"),
        this.opt.show_item_code ? "" : "pwg-invoice--no-code"
      ];
    },
    logo() {
      if (this.logoFailed || !this.setting || !this.setting.logo) return "";
      return "/images/" + this.setting.logo;
    },
    companyName() {
      return this.opt.invoice_company_name || (this.setting && this.setting.CompanyName) || "";
    },
    companyAddress() {
      return this.opt.invoice_address || (this.setting && this.setting.CompanyAdress) || "";
    },
    contactLine() {
      const parts = [];
      const phone = this.opt.invoice_phone || (this.setting && this.setting.CompanyPhone);
      const email = this.opt.invoice_email || (this.setting && this.setting.email);
      if (this.opt.show_phone && phone) parts.push(phone);
      if (this.opt.show_email && email) parts.push(email);
      return parts.join("  |  ");
    },
    title() {
      return this.opt.invoice_title || (this.isThermal ? this.$t("Sale_Receipt") : this.$t("Invoice"));
    },
    showExtras() {
      return this.opt.show_discount;
    },
    hasExtras() {
      return (
        this.showExtras &&
        (this.num(this.sale.taxe) > 0 || this.num(this.sale.discount) > 0 || this.num(this.sale.shipping) > 0)
      );
    },
    subtotal() {
      return this.details.reduce((sum, line) => sum + this.num(line.total), 0);
    },
    due() {
      const due = this.num(this.sale.GrandTotal) - this.num(this.sale.paid_amount);
      return due > 0.004 ? due : 0;
    },
    change() {
      return this.payments.reduce((sum, payment) => sum + this.num(payment.change), 0);
    }
  },
  methods: {
    num(value) {
      const n = parseFloat(value);
      return isNaN(n) ? 0 : n;
    },
    money(value) {
      return this.num(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    qty(value) {
      // 2.00 -> 2, 1.50 -> 1.5
      return String(Math.round(this.num(value) * 1000) / 1000);
    },
    unitPrice(line) {
      if (line.price !== undefined && line.price !== null && line.price !== "") return line.price;
      const quantity = this.num(line.quantity);
      return quantity ? this.num(line.total) / quantity : 0;
    }
  }
};
</script>

<style>
/* Every rule starts with .pwg-invoice: the print helper copies exactly these rules into the print window. */
.pwg-invoice {
  box-sizing: border-box;
  margin: 0 auto;
  background: #fff;
  color: #000;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 12px;
  line-height: 1.3;
  text-align: left;
  text-transform: none;
  letter-spacing: normal;
}
.pwg-invoice *,
.pwg-invoice *::before,
.pwg-invoice *::after {
  box-sizing: border-box;
}
.pwg-invoice table {
  width: 100%;
  border-collapse: collapse;
  /* tables do not inherit text settings in every rendering mode */
  font: inherit;
  color: inherit;
}
.pwg-invoice th,
.pwg-invoice td {
  padding: 0;
  border: 0;
  color: #000;
  font-size: inherit;
  vertical-align: top;
}
.pwg-invoice .pwg-inv__pre {
  white-space: pre-line;
}
.pwg-invoice .pwg-inv__sub {
  display: block;
  font-size: 0.85em;
  color: #333;
}
.pwg-invoice .pwg-inv__unit {
  font-size: 0.85em;
}
.pwg-invoice .pwg-inv__qty,
.pwg-invoice .pwg-inv__price,
.pwg-invoice .pwg-inv__amount {
  text-align: right;
  white-space: nowrap;
}
.pwg-invoice .pwg-inv__desc {
  word-break: break-word;
}
.pwg-invoice .pwg-inv__empty {
  text-align: center;
}
.pwg-invoice .pwg-inv__barcode {
  text-align: center;
  line-height: 0;
}
.pwg-invoice .pwg-inv__barcode svg,
.pwg-invoice .pwg-inv__barcode img,
.pwg-invoice .pwg-inv__barcode canvas {
  max-width: 100%;
  height: auto;
}

/* font size switch */
.pwg-invoice.pwg-invoice--font-small {
  font-size: 10.5px;
}
.pwg-invoice.pwg-invoice--font-large {
  font-size: 13.5px;
}

/* ============================ THERMAL (58mm / 80mm roll) ============================ */
.pwg-invoice--thermal {
  width: 100%;
  max-width: 80mm;
  padding: 2mm 3mm 3mm;
}
.pwg-invoice--thermal.pwg-invoice--58mm {
  max-width: 58mm;
  padding: 1.5mm 2mm 3mm;
  font-size: 11px;
}
.pwg-invoice--thermal.pwg-invoice--58mm.pwg-invoice--font-small {
  font-size: 9.5px;
}
.pwg-invoice--thermal.pwg-invoice--58mm.pwg-invoice--font-large {
  font-size: 12px;
}
.pwg-invoice--thermal .pwg-inv__head {
  text-align: center;
}
.pwg-invoice--thermal .pwg-inv__logo {
  display: block;
  max-width: 34mm;
  max-height: 16mm;
  margin: 0 auto 1mm;
  object-fit: contain;
}
.pwg-invoice--thermal .pwg-inv__name {
  font-size: 1.35em;
  font-weight: 700;
  line-height: 1.15;
}
.pwg-invoice--thermal .pwg-inv__line {
  font-size: 0.92em;
}
.pwg-invoice--thermal .pwg-inv__title {
  margin: 1.2mm 0 1mm;
  padding: 0.6mm 0;
  border-top: 1px dashed #000;
  border-bottom: 1px dashed #000;
  text-align: center;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.pwg-invoice--thermal .pwg-inv__meta-item {
  display: flex;
  justify-content: space-between;
  gap: 2mm;
}
.pwg-invoice--thermal .pwg-inv__meta-item b {
  text-align: right;
  font-weight: 600;
}
.pwg-invoice--thermal .pwg-inv__items {
  margin-top: 1mm;
}
.pwg-invoice--thermal .pwg-inv__items th {
  padding: 0.6mm 0;
  border-top: 1px dashed #000;
  border-bottom: 1px dashed #000;
  font-weight: 700;
}
.pwg-invoice--thermal .pwg-inv__items td {
  padding: 0.7mm 0 0;
}
.pwg-invoice--thermal .pwg-inv__num {
  display: none;
}
.pwg-invoice--thermal .pwg-inv__qty {
  width: 14%;
  padding-left: 1mm;
}
.pwg-invoice--thermal .pwg-inv__price {
  width: 21%;
  padding-left: 1mm;
}
.pwg-invoice--thermal .pwg-inv__amount {
  width: 24%;
  padding-left: 1mm;
}
.pwg-invoice--thermal .pwg-inv__totals {
  margin-top: 1mm;
  padding-top: 0.8mm;
  border-top: 1px dashed #000;
}
.pwg-invoice--thermal .pwg-inv__totals td:last-child {
  text-align: right;
  white-space: nowrap;
}
.pwg-invoice--thermal .pwg-inv__grand td {
  padding: 0.6mm 0;
  border-top: 1px solid #000;
  border-bottom: 1px solid #000;
  font-size: 1.2em;
  font-weight: 700;
}
.pwg-invoice--thermal .pwg-inv__payments {
  margin-top: 1mm;
  font-size: 0.92em;
}
.pwg-invoice--thermal .pwg-inv__payments-label {
  font-weight: 700;
}
.pwg-invoice--thermal .pwg-inv__foot {
  margin-top: 1.5mm;
  text-align: center;
}
.pwg-invoice--thermal .pwg-inv__terms {
  padding-top: 1mm;
  border-top: 1px dashed #000;
  font-size: 0.88em;
  text-align: left;
}
.pwg-invoice--thermal .pwg-inv__note {
  margin-top: 1mm;
  font-weight: 700;
}
.pwg-invoice--thermal .pwg-inv__barcode {
  margin-top: 1.2mm;
}

/* ============================ STANDARD (A4 / A5 sheet) ============================ */
.pwg-invoice--standard {
  width: 100%;
  max-width: 190mm;
  padding: 4mm 2mm;
  font-size: 13px;
  line-height: 1.4;
}
.pwg-invoice--standard.pwg-invoice--a5 {
  max-width: 132mm;
  font-size: 11.5px;
}
.pwg-invoice--standard.pwg-invoice--font-small {
  font-size: 11.5px;
}
.pwg-invoice--standard.pwg-invoice--font-large {
  font-size: 14.5px;
}
.pwg-invoice--standard.pwg-invoice--a5.pwg-invoice--font-small {
  font-size: 10.5px;
}
.pwg-invoice--standard.pwg-invoice--a5.pwg-invoice--font-large {
  font-size: 12.5px;
}
.pwg-invoice--standard .pwg-inv__head {
  display: flex;
  align-items: center;
  gap: 5mm;
  padding-bottom: 3mm;
  border-bottom: 2px solid #111;
}
.pwg-invoice--standard .pwg-inv__logo {
  max-width: 32mm;
  max-height: 22mm;
  object-fit: contain;
}
.pwg-invoice--standard .pwg-inv__company {
  flex: 1;
}
.pwg-invoice--standard .pwg-inv__name {
  font-size: 1.6em;
  font-weight: 700;
  line-height: 1.2;
}
.pwg-invoice--standard .pwg-inv__line {
  color: #222;
}
.pwg-invoice--standard .pwg-inv__title {
  margin: 4mm 0 2mm;
  font-size: 1.45em;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.pwg-invoice--standard .pwg-inv__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5mm 8mm;
  margin-bottom: 3mm;
}
.pwg-invoice--standard .pwg-inv__meta-item span {
  display: block;
  font-size: 0.8em;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.pwg-invoice--standard .pwg-inv__meta-item b {
  font-weight: 600;
}
.pwg-invoice--standard .pwg-inv__items th {
  padding: 2mm 2mm;
  background: #f0f1f4;
  border-top: 1px solid #111;
  border-bottom: 1px solid #111;
  font-weight: 700;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.pwg-invoice--standard .pwg-inv__items td {
  padding: 1.8mm 2mm;
  border-bottom: 1px solid #d9dbe1;
}
.pwg-invoice--standard .pwg-inv__num {
  width: 8mm;
  text-align: center;
}
.pwg-invoice--standard .pwg-inv__qty {
  width: 14%;
}
.pwg-invoice--standard .pwg-inv__price {
  width: 17%;
}
.pwg-invoice--standard .pwg-inv__amount {
  width: 19%;
}
.pwg-invoice--standard .pwg-inv__totals {
  display: flex;
  justify-content: flex-end;
  margin-top: 3mm;
}
.pwg-invoice--standard .pwg-inv__totals table {
  width: 46%;
  min-width: 60mm;
}
.pwg-invoice--standard .pwg-inv__totals td {
  padding: 1.2mm 2mm;
}
.pwg-invoice--standard .pwg-inv__totals td:last-child {
  text-align: right;
  white-space: nowrap;
}
.pwg-invoice--standard .pwg-inv__grand td {
  border-top: 1px solid #111;
  border-bottom: 2px solid #111;
  font-size: 1.15em;
  font-weight: 700;
}
.pwg-invoice--standard .pwg-inv__payments {
  margin-top: 3mm;
}
.pwg-invoice--standard .pwg-inv__payments-label {
  font-weight: 700;
}
.pwg-invoice--standard .pwg-inv__foot {
  margin-top: 6mm;
}
.pwg-invoice--standard .pwg-inv__terms {
  padding-top: 2mm;
  border-top: 1px solid #d9dbe1;
  font-size: 0.9em;
  color: #222;
}
.pwg-invoice--standard .pwg-inv__note {
  margin-top: 3mm;
  text-align: center;
  font-weight: 700;
}
.pwg-invoice--standard .pwg-inv__barcode {
  margin-top: 3mm;
}
</style>
