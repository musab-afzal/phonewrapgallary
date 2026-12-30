<template>
  <div class="main-content pwg-daily">
    <breadcumb :page="$t('Daily_Report')" :folder="$t('Reports')"/>
    <div v-if="isLoading" class="loading_page spinner spinner-primary mr-3"></div>

    <div v-else>
      <!-- Filters -->
      <b-card class="mb-3">
        <b-row class="align-items-end">
          <b-col lg="2" md="3" sm="6">
            <b-form-group :label="$t('From_Date')" class="mb-2">
              <b-form-input type="date" v-model="from" :max="to" @change="load"/>
            </b-form-group>
          </b-col>
          <b-col lg="2" md="3" sm="6">
            <b-form-group :label="$t('To_Date')" class="mb-2">
              <b-form-input type="date" v-model="to" :min="from" @change="load"/>
            </b-form-group>
          </b-col>
          <b-col lg="3" md="6" sm="12">
            <b-form-group :label="$t('warehouse')" class="mb-2">
              <v-select
                v-model="warehouse_id"
                @input="load"
                :reduce="option => option.value"
                :placeholder="$t('All_Warehouses')"
                :options="warehouses.map(w => ({ label: w.name, value: w.id }))"
              />
            </b-form-group>
          </b-col>
          <b-col lg="5" md="12" class="text-lg-right">
            <div class="mb-2">
              <b-button
                v-for="range in quickRanges"
                :key="range.key"
                size="sm"
                class="mr-1 mb-1"
                :variant="activeRange === range.key ? 'primary' : 'outline-primary'"
                @click="setRange(range.key)"
              >{{ range.label }}</b-button>
              <b-button size="sm" variant="success" class="mb-1 ml-1" @click="print">
                <i class="i-Printer mr-1"></i>{{ $t('print') }}
              </b-button>
            </div>
          </b-col>
        </b-row>
      </b-card>

      <!-- Totals of the period -->
      <b-row>
        <b-col v-for="box in boxes" :key="box.key" xl="3" lg="3" md="6" sm="6" cols="12">
          <div class="pwg-daily__box mb-3" :class="'pwg-daily__box--' + box.tone">
            <span>{{ box.label }}</span>
            <b>{{ currentUser.currency }} {{ money(box.value) }}</b>
            <small v-if="box.hint">{{ box.hint }}</small>
          </div>
        </b-col>
      </b-row>

      <!-- One line per day -->
      <b-card no-body class="mb-4">
        <div class="pwg-daily__bar">
          <div>
            <h5 class="m-0">{{ prettyDate(report.from) }} &ndash; {{ prettyDate(report.to) }}</h5>
            <small class="text-muted">{{ $t('Daily_Report_Hint') }}</small>
          </div>
          <b-form-checkbox v-model="hideEmpty" switch>{{ $t('Hide_Days_Without_Activity') }}</b-form-checkbox>
        </div>

        <div class="table-responsive">
          <table class="table table-hover pwg-daily__table mb-0">
            <thead>
              <tr>
                <th>{{ $t('date') }}</th>
                <th class="text-right">{{ $t('Bills') }}</th>
                <th class="text-right">{{ $t('Sales') }}</th>
                <th class="text-right">{{ $t('SalesReturn') }}</th>
                <th class="text-right">{{ $t('Net_Sales') }}</th>
                <th class="text-right">{{ $t('Purchases') }}</th>
                <th class="text-right">{{ $t('Expenses') }}</th>
                <th class="text-right">{{ $t('Ledger_Goods') }}</th>
                <th class="text-right">{{ $t('Money_In') }}</th>
                <th class="text-right">{{ $t('Money_Out') }}</th>
                <th class="text-right">{{ $t('Cash_Balance') }}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="day in visibleDays"
                :key="day.date"
                class="pwg-daily__row"
                :class="{ 'pwg-daily__row--quiet': !day.has_activity }"
                tabindex="0"
                @click="openDay(day.date)"
                @keyup.enter="openDay(day.date)"
              >
                <td>
                  <span class="font-weight-bold">{{ prettyDate(day.date) }}</span>
                  <small class="text-muted ml-1">{{ day.weekday }}</small>
                </td>
                <td class="text-right">{{ day.sales_count || '' }}</td>
                <td class="text-right">{{ cell(day.sales) }}</td>
                <td class="text-right text-danger">{{ cell(day.sale_returns) }}</td>
                <td class="text-right font-weight-bold">{{ cell(day.net_sales) }}</td>
                <td class="text-right">{{ cell(day.purchases) }}</td>
                <td class="text-right">{{ cell(day.expenses) }}</td>
                <td class="text-right">{{ cell(day.ledger_given - day.ledger_returned) }}</td>
                <td class="text-right text-success">{{ cell(day.money_in) }}</td>
                <td class="text-right text-danger">{{ cell(day.money_out) }}</td>
                <td class="text-right font-weight-bold" :class="day.cash_balance < 0 ? 'text-danger' : ''">
                  {{ cell(day.cash_balance) }}
                </td>
                <td class="text-right text-primary text-nowrap">
                  {{ $t('Details') }} <i class="i-Right"></i>
                </td>
              </tr>
              <tr v-if="!visibleDays.length">
                <td colspan="12" class="text-center text-muted py-4">{{ $t('No_Activity_In_Period') }}</td>
              </tr>
            </tbody>
            <tfoot v-if="visibleDays.length">
              <tr>
                <td>{{ $t('Total_Row') }}</td>
                <td class="text-right">{{ totals.sales_count }}</td>
                <td class="text-right">{{ money(totals.sales) }}</td>
                <td class="text-right">{{ money(totals.sale_returns) }}</td>
                <td class="text-right">{{ money(totals.net_sales) }}</td>
                <td class="text-right">{{ money(totals.purchases) }}</td>
                <td class="text-right">{{ money(totals.expenses) }}</td>
                <td class="text-right">{{ money(totals.ledger_given - totals.ledger_returned) }}</td>
                <td class="text-right">{{ money(totals.money_in) }}</td>
                <td class="text-right">{{ money(totals.money_out) }}</td>
                <td class="text-right">{{ money(totals.cash_balance) }}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </b-card>
    </div>

    <!-- Printed version -->
    <div class="d-none">
      <print-sheet
        ref="sheet"
        :title="$t('Daily_Report')"
        :subtitle="printSubtitle"
        :company="report.company || {}"
      >
        <div class="pwg-report__boxes">
          <div class="pwg-report__box" v-for="box in boxes" :key="box.key">
            <span>{{ box.label }}</span>
            <b>{{ currentUser.currency }} {{ money(box.value) }}</b>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>{{ $t('date') }}</th>
              <th class="num">{{ $t('Bills') }}</th>
              <th class="num">{{ $t('Sales') }}</th>
              <th class="num">{{ $t('SalesReturn') }}</th>
              <th class="num">{{ $t('Net_Sales') }}</th>
              <th class="num">{{ $t('Purchases') }}</th>
              <th class="num">{{ $t('PurchasesReturn') }}</th>
              <th class="num">{{ $t('Expenses') }}</th>
              <th class="num">{{ $t('Ledger_Given') }}</th>
              <th class="num">{{ $t('Ledger_Returned') }}</th>
              <th class="num">{{ $t('Money_In') }}</th>
              <th class="num">{{ $t('Money_Out') }}</th>
              <th class="num">{{ $t('Cash_Balance') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="day in visibleDays" :key="day.date">
              <td>{{ prettyDate(day.date) }} <span class="muted small">{{ day.weekday }}</span></td>
              <td class="num">{{ day.sales_count || '' }}</td>
              <td class="num">{{ cell(day.sales) }}</td>
              <td class="num">{{ cell(day.sale_returns) }}</td>
              <td class="num strong">{{ cell(day.net_sales) }}</td>
              <td class="num">{{ cell(day.purchases) }}</td>
              <td class="num">{{ cell(day.purchase_returns) }}</td>
              <td class="num">{{ cell(day.expenses) }}</td>
              <td class="num">{{ cell(day.ledger_given) }}</td>
              <td class="num">{{ cell(day.ledger_returned) }}</td>
              <td class="num">{{ cell(day.money_in) }}</td>
              <td class="num">{{ cell(day.money_out) }}</td>
              <td class="num strong">{{ cell(day.cash_balance) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td>{{ $t('Total_Row') }}</td>
              <td class="num">{{ totals.sales_count }}</td>
              <td class="num">{{ money(totals.sales) }}</td>
              <td class="num">{{ money(totals.sale_returns) }}</td>
              <td class="num">{{ money(totals.net_sales) }}</td>
              <td class="num">{{ money(totals.purchases) }}</td>
              <td class="num">{{ money(totals.purchase_returns) }}</td>
              <td class="num">{{ money(totals.expenses) }}</td>
              <td class="num">{{ money(totals.ledger_given) }}</td>
              <td class="num">{{ money(totals.ledger_returned) }}</td>
              <td class="num">{{ money(totals.money_in) }}</td>
              <td class="num">{{ money(totals.money_out) }}</td>
              <td class="num">{{ money(totals.cash_balance) }}</td>
            </tr>
          </tfoot>
        </table>
        <div class="muted small">{{ $t('Money_In_Out_Note') }}</div>
      </print-sheet>
    </div>
  </div>
</template>

<script>
import NProgress from "nprogress";
import { mapGetters } from "vuex";
import PrintSheet from "./../../../../components/PrintSheet";
import "./../../../../assets/styles/css/pwg-pages.css";
import { money, ymd, addDays, isYmd, prettyDate, parseYmd } from "./../../../../utils/format";

export default {
  metaInfo: {
    title: "Daily Report"
  },
  components: { PrintSheet },
  data() {
    return {
      isLoading: true,
      from: "",
      to: "",
      warehouse_id: "",
      warehouses: [],
      hideEmpty: true,
      report: { from: "", to: "", days: [], totals: {}, company: {} }
    };
  },

  computed: {
    ...mapGetters(["currentUser"]),

    totals() {
      return this.report.totals || {};
    },
    visibleDays() {
      const days = this.report.days || [];
      return this.hideEmpty ? days.filter(day => day.has_activity) : days;
    },
    quickRanges() {
      return [
        { key: "today", label: this.$t("Today") },
        { key: "yesterday", label: this.$t("Yesterday") },
        { key: "7", label: this.$t("Last_7_Days") },
        { key: "30", label: this.$t("Last_30_Days") },
        { key: "month", label: this.$t("This_Month") },
        { key: "last_month", label: this.$t("Last_Month") }
      ];
    },
    activeRange() {
      const match = this.quickRanges.find(range => {
        const dates = this.rangeDates(range.key);
        return dates.from === this.from && dates.to === this.to;
      });
      return match ? match.key : "";
    },
    boxes() {
      const t = this.totals;
      return [
        {
          key: "net_sales",
          tone: "primary",
          label: this.$t("Net_Sales"),
          value: t.net_sales,
          hint: this.$t("Sales") + " " + money(t.sales) + " − " + this.$t("Returned") + " " + money(t.sale_returns)
        },
        { key: "purchases", tone: "plain", label: this.$t("Purchases"), value: t.purchases, hint: "" },
        { key: "expenses", tone: "plain", label: this.$t("Expenses"), value: t.expenses, hint: "" },
        {
          key: "ledger",
          tone: "plain",
          label: this.$t("Ledger_Goods"),
          value: (t.ledger_given || 0) - (t.ledger_returned || 0),
          hint: this.$t("Ledger_Given") + " " + money(t.ledger_given) + " − " + this.$t("Ledger_Returned") + " " + money(t.ledger_returned)
        },
        { key: "money_in", tone: "good", label: this.$t("Money_In"), value: t.money_in, hint: "" },
        { key: "money_out", tone: "bad", label: this.$t("Money_Out"), value: t.money_out, hint: "" },
        {
          key: "cash_balance",
          tone: t.cash_balance < 0 ? "bad" : "good",
          label: this.$t("Cash_Balance"),
          value: t.cash_balance,
          hint: this.$t("Money_In") + " − " + this.$t("Money_Out")
        },
        { key: "bills", tone: "plain", label: this.$t("Sales") + " (" + (t.sales_count || 0) + " " + this.$t("Bills") + ")", value: t.sales, hint: "" }
      ];
    },
    printSubtitle() {
      let text = prettyDate(this.report.from) + " - " + prettyDate(this.report.to);
      const warehouse = this.warehouses.find(w => w.id === this.warehouse_id);
      if (warehouse) text += " | " + warehouse.name;
      return text;
    }
  },

  methods: {
    money,
    prettyDate,

    /** Empty cell instead of 0.00, so busy columns are easy to scan. */
    cell(value) {
      return Number(value) ? money(value) : "";
    },

    rangeDates(key) {
      const today = ymd();
      if (key === "today") return { from: today, to: today };
      if (key === "yesterday") return { from: addDays(today, -1), to: addDays(today, -1) };
      if (key === "7") return { from: addDays(today, -6), to: today };
      if (key === "30") return { from: addDays(today, -29), to: today };

      const now = parseYmd(today);
      if (key === "month") {
        return { from: ymd(new Date(now.getFullYear(), now.getMonth(), 1)), to: today };
      }
      // last month
      return {
        from: ymd(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        to: ymd(new Date(now.getFullYear(), now.getMonth(), 0))
      };
    },

    setRange(key) {
      const dates = this.rangeDates(key);
      this.from = dates.from;
      this.to = dates.to;
      this.load();
    },

    load() {
      if (!isYmd(this.from) || !isYmd(this.to)) return;
      if (this.warehouse_id === null) this.warehouse_id = "";

      NProgress.start();
      NProgress.set(0.1);

      axios
        .get("daily_report", {
          params: { from: this.from, to: this.to, warehouse_id: this.warehouse_id || undefined }
        })
        .then(response => {
          this.report = response.data;
          this.warehouses = response.data.warehouses || [];
          this.from = response.data.from;
          this.to = response.data.to;
          this.rememberFilters();
        })
        .catch(() => {})
        .then(() => {
          NProgress.done();
          this.isLoading = false;
        });
    },

    /** Keeps the range in the address bar, so coming back from a day shows the same period. */
    rememberFilters() {
      const query = { from: this.from, to: this.to };
      if (this.warehouse_id) query.warehouse_id = String(this.warehouse_id);

      const current = this.$route.query;
      if (
        current.from === query.from &&
        current.to === query.to &&
        (current.warehouse_id || "") === (query.warehouse_id || "")
      ) {
        return;
      }
      this.$router.replace({ name: "daily_report", query }).catch(() => {});
    },

    openDay(date) {
      const query = {};
      if (this.warehouse_id) query.warehouse_id = String(this.warehouse_id);
      this.$router.push({ name: "daily_report_day", params: { date }, query });
    },

    print() {
      this.$refs.sheet.print({ paper: "A4", landscape: true });
    }
  },

  created() {
    const query = this.$route.query;
    const today = ymd();

    this.to = isYmd(query.to) ? query.to : today;
    this.from = isYmd(query.from) ? query.from : addDays(this.to, -29);
    if (query.warehouse_id) this.warehouse_id = Number(query.warehouse_id) || "";

    this.load();
  }
};
</script>

