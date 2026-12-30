<template>
  <div class="page-stats mb-3">
    <div v-if="loading && !cards.length" class="text-center py-3">
      <div class="spinner sm spinner-primary"></div>
    </div>

    <template v-else-if="cards.length">
      <b-row>
        <b-col
          v-for="card in cards"
          :key="card.key"
          :lg="cardCols.lg"
          :md="cardCols.md"
          sm="6"
          cols="12"
        >
          <b-card
            :class="['card-icon-bg', 'card-icon-bg-' + card.variant, 'o-hidden', 'mb-3', 'text-center', 'page-stats__card']"
          >
            <i :class="card.icon"></i>
            <div class="content">
              <p class="text-muted mt-2 mb-0 page-stats__label">{{ card.label }}</p>
              <p :class="['text-' + card.variant, 'text-20', 'line-height-1', 'mb-2', 'page-stats__value']">
                {{ display(card) }}
              </p>
            </div>
          </b-card>
        </b-col>
      </b-row>

      <b-card v-if="chart && showChart" class="mb-3 page-stats__chart-card">
        <div class="d-flex align-items-center justify-content-between flex-wrap mb-2">
          <div>
            <h5 class="card-title m-0">{{ chart.title }}</h5>
            <small v-if="canDrill" class="text-muted">{{ $t('Click_Day_For_Details') }}</small>
          </div>
          <b-button
            v-if="canDrill"
            size="sm"
            variant="outline-secondary"
            class="ml-auto mr-2"
            @click="openRangeReport"
          >
            <i class="i-Calendar-4 mr-1"></i>{{ $t('Daily_Report') }}
          </b-button>
          <b-button-group v-if="chart.days" size="sm">
            <b-button
              v-for="d in [7, 30, 90]"
              :key="d"
              :variant="days === d ? 'primary' : 'outline-primary'"
              @click="setDays(d)"
            >{{ d }}d</b-button>
          </b-button-group>
        </div>
        <div class="page-stats__chart" :class="{ 'page-stats__chart--drill': canDrill }" @click="onChartAreaClick">
          <v-chart ref="chart" :options="chartOptions" :autoresize="true"></v-chart>
        </div>
      </b-card>
    </template>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import ECharts from "vue-echarts/components/ECharts.vue";
import "echarts/lib/chart/bar";
import "echarts/lib/chart/line";
import "echarts/lib/component/tooltip";
import "echarts/lib/component/legend";

export default {
  name: "page-stats",
  components: { "v-chart": ECharts },
  props: {
    // One of the modules served by /api/page_stats/{module}
    module: { type: String, required: true },
    showChart: { type: Boolean, default: true }
  },
  data() {
    return {
      loading: true,
      cards: [],
      chart: null,
      days: 30,
      interceptor: null,
      refreshTimer: null
    };
  },
  computed: {
    ...mapGetters(["currentUser", "currentUserPermissions"]),
    // day charts can be opened day by day when the user may see the daily report
    canDrill() {
      return !!(
        this.chart &&
        this.chart.days &&
        this.currentUserPermissions &&
        this.currentUserPermissions.includes("daily_report")
      );
    },
    cardCols() {
      // 6 cards -> 2 per row on lg; 4 cards -> 3 per row; fewer -> 4 per row
      const n = this.cards.length;
      if (n >= 5) return { lg: 2, md: 4 };
      if (n === 4) return { lg: 3, md: 6 };
      return { lg: 4, md: 6 };
    },
    currency() {
      return (this.currentUser && this.currentUser.currency) || "";
    },
    chartOptions() {
      if (!this.chart) return {};
      const cur = this.currency;
      const fmt = v => this.formatNumber(v, 2);
      const hasSecondAxis = this.chart.series.some(s => s.axis === 1);
      const colors = ["#6366f1", "#f59e0b", "#10b981"];

      return {
        color: colors,
        tooltip: {
          trigger: "axis",
          formatter: params =>
            params[0].axisValueLabel +
            params
              .map(p => {
                const s = this.chart.series[p.seriesIndex];
                const val = s.currency ? `${cur} ${fmt(p.value)}` : this.formatNumber(p.value, 0);
                return `<br/>${p.marker}${p.seriesName}: <b>${val}</b>`;
              })
              .join("")
        },
        legend: { show: this.chart.series.length > 1, top: 0 },
        grid: { left: 10, right: 10, bottom: 10, top: this.chart.series.length > 1 ? 34 : 14, containLabel: true },
        xAxis: {
          type: "category",
          data: this.chart.labels.map(l => this.shortLabel(l)),
          axisTick: { show: false },
          axisLabel: { color: "#8a93a6" }
        },
        yAxis: [
          {
            type: "value",
            splitLine: { lineStyle: { color: "#eef0f4" } },
            axisLabel: { color: "#8a93a6", formatter: v => this.compact(v) }
          },
          ...(hasSecondAxis
            ? [{ type: "value", minInterval: 1, splitLine: { show: false }, axisLabel: { color: "#8a93a6" } }]
            : [])
        ],
        series: this.chart.series.map(s => ({
          name: s.name,
          type: s.type,
          data: s.data,
          yAxisIndex: s.axis || 0,
          smooth: s.type === "line",
          symbolSize: 5,
          barMaxWidth: 26,
          itemStyle: s.type === "bar" ? { barBorderRadius: [4, 4, 0, 0] } : undefined
        }))
      };
    }
  },
  methods: {
    fetch() {
      this.loading = true;
      axios
        .get(`page_stats/${this.module}`, { params: { days: this.days } })
        .then(({ data }) => {
          this.cards = data.cards || [];
          this.chart = data.chart || null;
        })
        .catch(() => {
          // No permission or network error: simply show nothing.
          this.cards = [];
          this.chart = null;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    // A click anywhere above a day (not only exactly on its bar) opens that day.
    onChartAreaClick(event) {
      if (!this.canDrill || !this.$refs.chart || !this.$refs.chart.chart) return;
      const chart = this.$refs.chart.chart;
      const rect = this.$refs.chart.$el.getBoundingClientRect();
      const point = [event.clientX - rect.left, event.clientY - rect.top];
      if (!chart.containPixel("grid", point)) return;

      const index = chart.convertFromPixel({ xAxisIndex: 0 }, point)[0];
      const date = this.chart.labels[index];
      if (/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
        this.$router.push({ name: "daily_report_day", params: { date }, query: { section: this.module } });
      }
    },
    openRangeReport() {
      const labels = (this.chart && this.chart.labels) || [];
      this.$router.push({
        name: "daily_report",
        query: labels.length ? { from: labels[0], to: labels[labels.length - 1] } : {}
      });
    },
    setDays(d) {
      if (this.days === d) return;
      this.days = d;
      this.fetch();
    },
    display(card) {
      if (card.format === "currency") return `${this.currency} ${this.formatNumber(card.value, 2)}`;
      return this.formatNumber(card.value, Number.isInteger(Number(card.value)) ? 0 : 2);
    },
    formatNumber(value, dec) {
      const n = Number(value) || 0;
      return n.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec });
    },
    compact(v) {
      const a = Math.abs(v);
      if (a >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
      if (a >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, "") + "k";
      return v;
    },
    shortLabel(label) {
      // "2026-12-26" -> "26 Dec"; other labels (e.g. category names) unchanged
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(label);
      if (!m) return label;
      const d = new Date(+m[1], +m[2] - 1, +m[3]);
      return d.toLocaleDateString(undefined, { day: "2-digit", month: "short" });
    },
    scheduleRefresh() {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = setTimeout(() => this.fetch(), 700);
    }
  },
  created() {
    this.fetch();
    // Refresh after any successful create / update / delete made while this page is open.
    this.interceptor = axios.interceptors.response.use(response => {
      const method = ((response.config && response.config.method) || "").toLowerCase();
      const url = (response.config && response.config.url) || "";
      if (["post", "put", "patch", "delete"].includes(method) && !url.includes("page_stats")) {
        this.scheduleRefresh();
      }
      return response;
    });
  },
  beforeDestroy() {
    clearTimeout(this.refreshTimer);
    if (this.interceptor !== null) axios.interceptors.response.eject(this.interceptor);
  }
};
</script>

<style scoped>
.page-stats__card {
  min-height: 100px;
}
.page-stats__card .content {
  max-width: none !important;
}
.page-stats__label {
  font-size: 0.8rem;
  white-space: nowrap;
}
.page-stats__value {
  font-weight: 600;
  white-space: nowrap;
}
.page-stats__chart {
  height: 260px;
}
.page-stats__chart--drill {
  cursor: pointer;
}
.page-stats__chart .echarts {
  width: 100%;
  height: 100%;
}
</style>
