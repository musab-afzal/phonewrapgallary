<template>
  <div class="main-content pwg-day">
    <breadcumb :page="$t('Day_Details')" :folder="$t('Daily_Report')"/>
    <div v-if="isLoading" class="loading_page spinner spinner-primary mr-3"></div>

    <div v-else>
      <!-- Day switcher + actions -->
      <b-card class="mb-3">
        <div class="pwg-day__head">
          <div class="pwg-day__switch">
            <b-button variant="outline-primary" size="sm" :title="$t('Previous_Day')" @click="go(-1)">
              <i class="i-Left"></i>
            </b-button>
            <div class="pwg-day__date">
              <h4 class="m-0">{{ prettyDate(day.date) }}</h4>
              <small class="text-muted">{{ day.weekday }}</small>
            </div>
            <b-button variant="outline-primary" size="sm" :title="$t('Next_Day')" :disabled="isToday" @click="go(1)">
              <i class="i-Right"></i>
            </b-button>
            <b-form-input
              type="date"
              size="sm"
              class="pwg-day__picker"
              :value="day.date"
              :max="today"
              :aria-label="$t('date')"
              @change="jump"
            />
          </div>

          <div class="pwg-day__actions">
            <v-select
              v-if="warehouses.length > 1"
              class="pwg-day__warehouse"
              v-model="warehouse_id"
              @input="warehouseChanged"
              :reduce="option => option.value"
              :placeholder="$t('All_Warehouses')"
              :options="warehouses.map(w => ({ label: w.name, value: w.id }))"
            />
            <b-form-checkbox v-model="showItems" switch class="mr-2">{{ $t('Show_Items') }}</b-form-checkbox>
            <b-button size="sm" variant="success" @click="print">
              <i class="i-Printer mr-1"></i>{{ $t('print') }}
            </b-button>
            <b-button size="sm" variant="outline-secondary" @click="backToRange">
              <i class="i-Back mr-1"></i>{{ $t('Daily_Report') }}
            </b-button>
          </div>
        </div>
      </b-card>

      <!-- Figures of the day -->
      <b-row>
        <b-col v-for="box in boxes" :key="box.key" lg="3" md="6" sm="6" cols="12">
          <div class="pwg-daily__box mb-3" :class="'pwg-daily__box--' + box.tone">
            <span>{{ box.label }}</span>
            <b>{{ currentUser.currency }} {{ money(box.value) }}</b>
            <small v-if="box.hint">{{ box.hint }}</small>
          </div>
        </b-col>
      </b-row>

      <b-row>
        <!-- Cash drawer -->
        <b-col lg="5" class="mb-3">
          <b-card class="h-100">
            <h5 class="card-title mb-3">{{ $t('Cash_Summary') }}</h5>
            <table class="table table-sm pwg-day__cash mb-0">
              <tbody>
                <tr v-for="line in cashLines" :key="line.key" :class="line.strong ? 'pwg-day__cash-total' : ''">
                  <td>{{ line.label }}</td>
                  <td class="text-right" :class="line.tone">{{ line.sign }}{{ money(line.value) }}</td>
                </tr>
              </tbody>
            </table>
            <small class="text-muted d-block mt-2">{{ $t('Money_In_Out_Note') }}</small>
          </b-card>
        </b-col>

        <!-- Jump to a section -->
        <b-col lg="7" class="mb-3">
          <b-card class="h-100">
            <h5 class="card-title mb-3">{{ $t('What_Happened_This_Day') }}</h5>
            <div v-if="!hasAnything" class="text-muted">{{ $t('Nothing_On_This_Day') }}</div>
            <div class="pwg-day__jump">
              <button
                v-for="section in sections"
                :key="section.key"
                type="button"
                class="pwg-day__chip"
                :class="{ 'pwg-day__chip--empty': !section.rows.length }"
                :disabled="!section.rows.length"
                @click="scrollTo(section.key)"
              >
                <b>{{ section.rows.length }}</b>
                <span>{{ section.title }}</span>
                <small v-if="section.rows.length && section.amount !== null">
                  {{ currentUser.currency }} {{ money(section.amount) }}
                </small>
              </button>
            </div>
          </b-card>
        </b-col>
      </b-row>

      <!-- Sections -->
      <template v-for="section in sections">
        <b-card
          v-if="section.rows.length"
          :key="section.key"
          :id="'day-section-' + section.key"
          no-body
          class="mb-3 pwg-day__section"
        >
          <div class="pwg-daily__bar">
            <h5 class="m-0">
              {{ section.title }}
              <span class="badge badge-pill badge-primary ml-1">{{ section.rows.length }}</span>
            </h5>
            <small v-if="section.hasItems" class="text-muted">{{ $t('Click_Row_For_Items') }}</small>
          </div>

          <div class="table-responsive">
            <table class="table pwg-daily__table mb-0" :class="{ 'table-hover': section.hasItems }">
              <thead>
                <tr>
                  <th v-if="section.hasItems" class="pwg-day__toggle"></th>
                  <th v-for="column in section.columns" :key="column.key" :class="column.num ? 'text-right' : ''">
                    {{ column.label }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <template v-for="row in section.rows">
                  <tr
                    :key="section.key + '-' + row.id"
                    :class="{ 'pwg-daily__row': section.hasItems }"
                    @click="section.hasItems && toggle(section.key, row.id)"
                  >
                    <td v-if="section.hasItems" class="pwg-day__toggle">
                      <span v-if="row.items && row.items.length">{{ isOpen(section.key, row.id) ? '−' : '+' }}</span>
                    </td>
                    <td v-for="column in section.columns" :key="column.key" :class="column.num ? 'text-right' : ''">
                      <router-link
                        v-if="column.link && column.link(row)"
                        :to="column.link(row)"
                        @click.native.stop
                      >{{ column.value(row) }}</router-link>
                      <template v-else-if="column.badges">
                        <span
                          v-for="badge in column.badges(row)"
                          :key="badge.text"
                          class="badge mr-1"
                          :class="'badge-outline-' + badge.variant"
                        >{{ badge.text }}</span>
                      </template>
                      <template v-else>{{ column.value(row) }}</template>
                    </td>
                  </tr>
                  <tr
                    v-if="section.hasItems && row.items && row.items.length && isOpen(section.key, row.id)"
                    :key="section.key + '-' + row.id + '-items'"
                    class="pwg-day__items"
                  >
                    <td></td>
                    <td :colspan="section.columns.length">
                      <table class="table table-sm mb-0">
                        <thead>
                          <tr>
                            <th>{{ $t('Item') }}</th>
                            <th>{{ $t('Code') }}</th>
                            <th class="text-right">{{ $t('Qty') }}</th>
                            <th class="text-right">{{ $t('Price') }}</th>
                            <th class="text-right">{{ $t('Amount') }}</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(item, index) in row.items" :key="index">
                            <td class="text-wrap">{{ item.name }}</td>
                            <td>{{ item.code }}</td>
                            <td class="text-right">{{ quantity(item.quantity) }}</td>
                            <td class="text-right">{{ money(item.price) }}</td>
                            <td class="text-right">{{ money(item.total) }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </template>
              </tbody>
              <tfoot v-if="section.footer">
                <tr>
                  <td v-if="section.hasItems"></td>
                  <td v-for="(text, index) in section.footer" :key="index" :class="section.columns[index].num ? 'text-right' : ''">
                    {{ text }}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </b-card>
      </template>
    </div>

    <!-- Printed version -->
    <div class="d-none">
      <print-sheet
        ref="sheet"
        :title="$t('Daily_Report')"
        :subtitle="printSubtitle"
        :company="day.company || {}"
      >
        <div class="pwg-report__boxes">
          <div class="pwg-report__box" v-for="box in boxes" :key="box.key">
            <span>{{ box.label }}</span>
            <b>{{ currentUser.currency }} {{ money(box.value) }}</b>
          </div>
        </div>

        <div class="pwg-report__section">{{ $t('Cash_Summary') }}</div>
        <table>
          <tbody>
            <tr v-for="line in cashLines" :key="line.key">
              <td :class="line.strong ? 'strong' : ''">{{ line.label }}</td>
              <td class="num" :class="line.strong ? 'strong' : ''">{{ line.sign }}{{ money(line.value) }}</td>
            </tr>
          </tbody>
        </table>

        <div v-if="!hasAnything" class="pwg-report__empty">{{ $t('Nothing_On_This_Day') }}</div>

        <template v-for="section in sections">
          <div v-if="section.rows.length" :key="section.key">
            <div class="pwg-report__section">{{ section.title }} ({{ section.rows.length }})</div>
            <table>
              <thead>
                <tr>
                  <th v-for="column in section.columns" :key="column.key" :class="column.num ? 'num' : ''">
                    {{ column.label }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <template v-for="row in section.rows">
                  <tr :key="section.key + '-' + row.id">
                    <td v-for="column in section.columns" :key="column.key" :class="column.num ? 'num' : ''">
                      <template v-if="column.badges">{{ column.badges(row).map(b => b.text).join(', ') }}</template>
                      <template v-else>{{ column.value(row) }}</template>
                    </td>
                  </tr>
                  <tr
                    v-if="showItems && section.hasItems && row.items && row.items.length"
                    :key="section.key + '-' + row.id + '-items'"
                  >
                    <td :colspan="section.columns.length" class="small muted">
                      <span v-for="(item, index) in row.items" :key="index">
                        {{ item.name }} &times; {{ quantity(item.quantity) }} @ {{ money(item.price) }} = {{ money(item.total) }}<span v-if="index < row.items.length - 1">; </span>
                      </span>
                    </td>
                  </tr>
                </template>
              </tbody>
              <tfoot v-if="section.footer">
                <tr>
                  <td v-for="(text, index) in section.footer" :key="index" :class="section.columns[index].num ? 'num' : ''">
                    {{ text }}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </template>
      </print-sheet>
    </div>
  </div>
</template>

<script>
import NProgress from "nprogress";
import { mapGetters } from "vuex";
import PrintSheet from "./../../../../components/PrintSheet";
import "./../../../../assets/styles/css/pwg-pages.css";
import { money, quantity, ymd, addDays, isYmd, prettyDate } from "./../../../../utils/format";

// page-stats module name -> section of this page
const SECTION_OF_MODULE = {
  sales: "sales",
  sale_returns: "sale_returns",
  purchases: "purchases",
  purchase_returns: "purchase_returns",
  expenses: "expenses",
  products: "products_sold",
  customers: "payments",
  suppliers: "payments"
};

function sum(rows, field) {
  return rows.reduce((total, row) => total + (Number(row[field]) || 0), 0);
}

export default {
  metaInfo: {
    title: "Daily Report"
  },
  components: { PrintSheet },
  data() {
    return {
      isLoading: true,
      warehouse_id: "",
      warehouses: [],
      showItems: false,
      opened: {},
      pendingSection: "",
      day: {
        date: "",
        weekday: "",
        summary: {},
        sales: [],
        sale_returns: [],
        purchases: [],
        purchase_returns: [],
        expenses: [],
        payments: [],
        ledger: [],
        products_sold: [],
        company: {}
      }
    };
  },

  computed: {
    ...mapGetters(["currentUser"]),

    today() {
      return ymd();
    },
    isToday() {
      return this.day.date >= this.today;
    },
    summary() {
      return this.day.summary || {};
    },
    hasAnything() {
      return this.sections.some(section => section.rows.length);
    },
    printSubtitle() {
      let text = prettyDate(this.day.date, true);
      const warehouse = this.warehouses.find(w => w.id === this.warehouse_id);
      if (warehouse) text += " | " + warehouse.name;
      return text;
    },

    boxes() {
      const s = this.summary;
      return [
        {
          key: "net_sales",
          tone: "primary",
          label: this.$t("Net_Sales"),
          value: s.net_sales,
          hint: (s.sales_count || 0) + " " + this.$t("Bills") + " · " + this.$t("Sales") + " " + money(s.sales)
        },
        {
          key: "sale_returns",
          tone: s.sale_returns ? "bad" : "plain",
          label: this.$t("SalesReturn"),
          value: s.sale_returns,
          hint: s.sale_returns_count ? s.sale_returns_count + " " + this.$t("Returns") : ""
        },
        {
          key: "purchases",
          tone: "plain",
          label: this.$t("Purchases"),
          value: s.purchases,
          hint: s.purchases_count ? s.purchases_count + " " + this.$t("Bills") : ""
        },
        { key: "expenses", tone: "plain", label: this.$t("Expenses"), value: s.expenses, hint: "" },
        { key: "money_in", tone: "good", label: this.$t("Money_In"), value: s.money_in, hint: "" },
        { key: "money_out", tone: "bad", label: this.$t("Money_Out"), value: s.money_out, hint: "" },
        {
          key: "cash_balance",
          tone: s.cash_balance < 0 ? "bad" : "good",
          label: this.$t("Cash_Balance"),
          value: s.cash_balance,
          hint: this.$t("Money_In") + " − " + this.$t("Money_Out")
        },
        {
          key: "ledger",
          tone: "plain",
          label: this.$t("Ledger_Goods"),
          value: (s.ledger_given || 0) - (s.ledger_returned || 0),
          hint: this.$t("Ledger_Given") + " " + money(s.ledger_given) + " − " + this.$t("Ledger_Returned") + " " + money(s.ledger_returned)
        }
      ];
    },

    cashLines() {
      const s = this.summary;
      return [
        { key: "received", label: this.$t("Sale_Payments_Received"), value: s.received, sign: "+", tone: "" },
        { key: "refund_received", label: this.$t("Purchase_Return_Refunds"), value: s.refund_received, sign: "+", tone: "" },
        { key: "ledger_received", label: this.$t("Ledger_Money_Received"), value: s.ledger_received, sign: "+", tone: "" },
        { key: "money_in", label: this.$t("Money_In"), value: s.money_in, sign: "", tone: "text-success", strong: true },
        { key: "paid", label: this.$t("Purchase_Payments"), value: s.paid, sign: "−", tone: "" },
        { key: "refund_paid", label: this.$t("Sale_Return_Refunds"), value: s.refund_paid, sign: "−", tone: "" },
        { key: "expenses", label: this.$t("Expenses"), value: s.expenses, sign: "−", tone: "" },
        { key: "ledger_paid", label: this.$t("Ledger_Money_Given"), value: s.ledger_paid, sign: "−", tone: "" },
        { key: "money_out", label: this.$t("Money_Out"), value: s.money_out, sign: "", tone: "text-danger", strong: true },
        {
          key: "cash_balance",
          label: this.$t("Cash_Balance"),
          value: s.cash_balance,
          sign: "",
          tone: s.cash_balance < 0 ? "text-danger" : "text-success",
          strong: true
        }
      ];
    },

    sections() {
      const t = key => this.$t(key);
      const d = this.day;
      const text = field => row => row[field] || "";
      const amount = field => row => money(row[field]);
      const blankZero = field => row => (Number(row[field]) ? money(row[field]) : "");
      const total = t("Total_Row");

      const paymentBadge = status => {
        if (status === "paid") return { text: t("Paid"), variant: "success" };
        if (status === "partial") return { text: t("Partial_Paid"), variant: "primary" };
        return { text: t("Unpaid"), variant: "warning" };
      };
      const returnBadge = status => {
        if (status === "returned") return { text: t("Returned"), variant: "danger" };
        if (status === "partial") return { text: t("Partial_Return"), variant: "danger" };
        if (status === "pending") return { text: t("Return_Pending"), variant: "warning" };
        return null;
      };
      const ledgerType = type =>
        ({
          sale: t("Ledger_Goods_Given"),
          return: t("Ledger_Goods_Returned"),
          payment_in: t("Ledger_Money_Received"),
          payment_out: t("Ledger_Money_Given")
        }[type] || type);

      return [
        {
          key: "sales",
          title: t("Sales"),
          rows: d.sales || [],
          amount: sum(d.sales || [], "total"),
          hasItems: true,
          columns: [
            { key: "time", label: t("Time"), value: text("time") },
            { key: "ref", label: t("Reference"), value: text("Ref"), link: row => ({ name: "detail_sale", params: { id: row.id } }) },
            { key: "party", label: t("Customer"), value: text("party") },
            { key: "source", label: t("Sold_From"), value: text("source") },
            { key: "total", label: t("Bill_Total"), num: true, value: amount("total") },
            { key: "returned", label: t("Returned"), num: true, value: blankZero("returned_amount") },
            { key: "paid", label: t("Paid"), num: true, value: amount("paid") },
            { key: "due", label: t("Due"), num: true, value: blankZero("due") },
            {
              key: "status",
              label: t("Status"),
              value: () => "",
              badges: row => [returnBadge(row.return_status), paymentBadge(row.payment_status)].filter(Boolean)
            }
          ],
          footer: [
            total, "", "", "",
            money(sum(d.sales || [], "total")),
            money(sum(d.sales || [], "returned_amount")),
            money(sum(d.sales || [], "paid")),
            money(sum(d.sales || [], "due")),
            ""
          ]
        },
        {
          key: "sale_returns",
          title: t("SalesReturn"),
          rows: d.sale_returns || [],
          amount: sum(d.sale_returns || [], "total"),
          hasItems: true,
          columns: [
            { key: "time", label: t("Time"), value: text("time") },
            { key: "ref", label: t("Reference"), value: text("Ref"), link: row => ({ name: "detail_sale_return", params: { id: row.id } }) },
            {
              key: "sale",
              label: t("Original_Bill"),
              value: row => (row.sale_ref ? row.sale_ref + (row.sale_date ? " (" + prettyDate(row.sale_date) + ")" : "") : "")
            },
            { key: "party", label: t("Customer"), value: text("party") },
            { key: "total", label: t("Return_Total"), num: true, value: amount("total") },
            { key: "paid", label: t("Refunded"), num: true, value: amount("paid") },
            { key: "status", label: t("Status"), value: text("status") }
          ],
          footer: [
            total, "", "", "",
            money(sum(d.sale_returns || [], "total")),
            money(sum(d.sale_returns || [], "paid")),
            ""
          ]
        },
        {
          key: "purchases",
          title: t("Purchases"),
          rows: d.purchases || [],
          amount: sum(d.purchases || [], "total"),
          hasItems: true,
          columns: [
            { key: "time", label: t("Time"), value: text("time") },
            { key: "ref", label: t("Reference"), value: text("Ref"), link: row => ({ name: "detail_purchase", params: { id: row.id } }) },
            { key: "party", label: t("Supplier"), value: text("party") },
            { key: "total", label: t("Bill_Total"), num: true, value: amount("total") },
            { key: "paid", label: t("Paid"), num: true, value: amount("paid") },
            { key: "due", label: t("Due"), num: true, value: blankZero("due") },
            { key: "status", label: t("Status"), value: () => "", badges: row => [paymentBadge(row.payment_status)] }
          ],
          footer: [
            total, "", "",
            money(sum(d.purchases || [], "total")),
            money(sum(d.purchases || [], "paid")),
            money(sum(d.purchases || [], "due")),
            ""
          ]
        },
        {
          key: "purchase_returns",
          title: t("PurchasesReturn"),
          rows: d.purchase_returns || [],
          amount: sum(d.purchase_returns || [], "total"),
          hasItems: false,
          columns: [
            { key: "time", label: t("Time"), value: text("time") },
            { key: "ref", label: t("Reference"), value: text("Ref"), link: row => ({ name: "detail_purchase_return", params: { id: row.id } }) },
            { key: "party", label: t("Supplier"), value: text("party") },
            { key: "total", label: t("Return_Total"), num: true, value: amount("total") },
            { key: "paid", label: t("Refund_Received"), num: true, value: amount("paid") },
            { key: "status", label: t("Status"), value: text("status") }
          ],
          footer: [
            total, "", "",
            money(sum(d.purchase_returns || [], "total")),
            money(sum(d.purchase_returns || [], "paid")),
            ""
          ]
        },
        {
          key: "expenses",
          title: t("Expenses"),
          rows: d.expenses || [],
          amount: sum(d.expenses || [], "amount"),
          hasItems: false,
          columns: [
            { key: "time", label: t("Time"), value: text("time") },
            { key: "ref", label: t("Reference"), value: text("Ref") },
            { key: "category", label: t("Expense_Category"), value: text("category") },
            { key: "details", label: t("Details"), value: text("details") },
            { key: "amount", label: t("Amount"), num: true, value: amount("amount") }
          ],
          footer: [total, "", "", "", money(sum(d.expenses || [], "amount"))]
        },
        {
          key: "payments",
          title: t("Payments"),
          rows: d.payments || [],
          amount: null,
          hasItems: false,
          columns: [
            { key: "time", label: t("Time"), value: text("time") },
            { key: "ref", label: t("Reference"), value: text("Ref") },
            { key: "kind", label: t("Payment_For"), value: row => row.kind + (row.doc_ref ? " · " + row.doc_ref : "") },
            { key: "party", label: t("Name"), value: text("party") },
            { key: "method", label: t("Paid_By"), value: text("method") },
            { key: "in", label: t("Money_In"), num: true, value: row => (row.direction === "in" ? money(row.amount) : "") },
            { key: "out", label: t("Money_Out"), num: true, value: row => (row.direction === "out" ? money(row.amount) : "") }
          ],
          footer: [
            total, "", "", "", "",
            money(sum((d.payments || []).filter(row => row.direction === "in"), "amount")),
            money(sum((d.payments || []).filter(row => row.direction === "out"), "amount"))
          ]
        },
        {
          key: "ledger",
          title: t("Ledger"),
          rows: d.ledger || [],
          amount: null,
          hasItems: true,
          columns: [
            { key: "time", label: t("Time"), value: text("time") },
            { key: "ref", label: t("Reference"), value: text("Ref") },
            { key: "party", label: t("Ledger_Party"), value: text("party"), link: row => ({ name: "ledger_party", params: { id: row.party_id } }) },
            { key: "type", label: t("Entry"), value: row => ledgerType(row.type) },
            { key: "notes", label: t("Note"), value: row => [row.method, row.notes].filter(Boolean).join(" · ") },
            { key: "amount", label: t("Amount"), num: true, value: amount("amount") }
          ],
          footer: null
        },
        {
          key: "products_sold",
          title: t("Products_Sold"),
          rows: (d.products_sold || []).map((row, index) => Object.assign({ id: index }, row)),
          amount: null,
          hasItems: false,
          columns: [
            { key: "name", label: t("Item"), value: row => row.name + (row.custom ? " (" + t("Custom_Item") + ")" : "") },
            { key: "code", label: t("Code"), value: text("code") },
            { key: "quantity", label: t("Qty"), num: true, value: row => quantity(row.quantity) },
            { key: "total", label: t("Amount"), num: true, value: amount("total") }
          ],
          footer: [
            total, "",
            quantity(sum(d.products_sold || [], "quantity")),
            money(sum(d.products_sold || [], "total"))
          ]
        }
      ];
    }
  },

  watch: {
    // prev / next day and the date picker only change the route
    "$route.params.date"() {
      this.load();
    }
  },

  methods: {
    money,
    quantity,
    prettyDate,

    isOpen(section, id) {
      const key = section + "-" + id;
      return key in this.opened ? this.opened[key] : this.showItems;
    },
    toggle(section, id) {
      this.$set(this.opened, section + "-" + id, !this.isOpen(section, id));
    },

    query() {
      const query = {};
      if (this.warehouse_id) query.warehouse_id = String(this.warehouse_id);
      return query;
    },

    go(days) {
      this.jump(addDays(this.day.date, days));
    },
    jump(date) {
      if (!isYmd(date) || date === this.day.date || date > this.today) return;
      this.$router.push({ name: "daily_report_day", params: { date }, query: this.query() }).catch(() => {});
    },
    warehouseChanged() {
      if (this.warehouse_id === null) this.warehouse_id = "";
      this.$router
        .replace({ name: "daily_report_day", params: { date: this.day.date }, query: this.query() })
        .catch(() => {});
      this.load();
    },
    backToRange() {
      // the last 30 days when this day is recent, otherwise two weeks either side of it
      const recent = this.day.date >= addDays(this.today, -29);
      const range = recent
        ? { from: addDays(this.today, -29), to: this.today }
        : { from: addDays(this.day.date, -14), to: addDays(this.day.date, 14) };
      this.$router.push({ name: "daily_report", query: Object.assign(range, this.query()) });
    },

    scrollTo(key) {
      const element = document.getElementById("day-section-" + key);
      if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
    },

    load() {
      const date = this.$route.params.date;
      if (!isYmd(date)) {
        this.$router.replace({ name: "daily_report" });
        return;
      }

      NProgress.start();
      NProgress.set(0.1);

      axios
        .get("daily_report/" + date, { params: { warehouse_id: this.warehouse_id || undefined } })
        .then(response => {
          this.day = response.data;
          this.warehouses = response.data.warehouses || [];
          this.opened = {};

          if (this.pendingSection) {
            const key = this.pendingSection;
            this.pendingSection = "";
            this.$nextTick(() => this.scrollTo(key));
          }
        })
        .catch(() => {})
        .then(() => {
          NProgress.done();
          this.isLoading = false;
        });
    },

    print() {
      this.$refs.sheet.print({ paper: "A4" });
    }
  },

  created() {
    const query = this.$route.query;
    if (query.warehouse_id) this.warehouse_id = Number(query.warehouse_id) || "";
    this.pendingSection = SECTION_OF_MODULE[query.section] || "";
    this.load();
  }
};
</script>

<style>
.pwg-day__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.pwg-day__switch,
.pwg-day__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.pwg-day__date {
  min-width: 150px;
  text-align: center;
}
.pwg-day__picker {
  width: 160px;
}
.pwg-day__warehouse {
  min-width: 190px;
}
.pwg-day__cash td {
  border-top: 0;
  padding: 4px 0;
  font-variant-numeric: tabular-nums;
}
.pwg-day__cash-total td {
  font-weight: 700;
  border-top: 1px solid #dfe2ea;
  padding-bottom: 10px;
}
.pwg-day__jump {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.pwg-day__chip {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 128px;
  padding: 8px 12px;
  border: 1px solid #d9cfe8;
  border-radius: 10px;
  background: #faf7fd;
  color: #3d2a5c;
  text-align: left;
  cursor: pointer;
}
.pwg-day__chip:hover:not(:disabled) {
  border-color: #663399;
  background: #f1e9fa;
}
.pwg-day__chip b {
  font-size: 18px;
  line-height: 1.1;
}
.pwg-day__chip small {
  color: #6b6f7c;
}
.pwg-day__chip--empty {
  background: #f7f7f9;
  border-color: #e7e8ed;
  color: #a3a7b3;
  cursor: default;
}
.pwg-day__toggle {
  width: 28px;
  text-align: center;
  font-weight: 700;
  color: #663399;
}
.pwg-day__items > td {
  background: #fbfafd;
  white-space: normal;
}
.pwg-day__items table th {
  background: transparent;
}
.pwg-day__section {
  scroll-margin-top: 90px;
}
</style>
