<template>
  <!-- ============ Body content start ============= -->
  <div class="main-content dashboard-page">
    <div v-if="loading" class="dashboard-loading">
      <div class="loading_page spinner spinner-primary mr-3"></div>
    </div>
    <div v-else-if="!loading && currentUserPermissions && currentUserPermissions.includes('dashboard')" class="dashboard-content">
      <!-- warehouse -->
      <b-row class="dashboard-toolbar">
        <b-col lg="4" md="6" sm="12" class="dashboard-filter-col">
          <b-form-group :label="$t('Filter_by_warehouse')" class="dashboard-filter">
            <v-select
              @input="Selected_Warehouse"
              v-model="warehouse_id"
              :reduce="label => label.value"
              :placeholder="$t('Choose_Warehouse')"
              :options="warehouses.map(warehouses => ({label: warehouses.name, value: warehouses.id}))"
            />
          </b-form-group>
        </b-col>
      </b-row>

      <b-row class="dashboard-stat-grid">
        <!-- ICON BG -->

        <b-col lg="3" md="6" sm="12" class="dashboard-stat-col">
          <router-link tag="a" class to="/app/sales/list">
            <b-card class="card-icon-bg card-icon-bg-primary o-hidden mb-30 text-center dashboard-stat-card">
              <i class="i-Full-Cart"></i>
              <div class="content">
                <p class="text-muted mt-2 mb-0">{{$t('Sales')}}</p>
                <p
                  class="text-primary text-24 line-height-1 mb-2"
                >{{currentUser.currency}} {{report_today.today_sales?report_today.today_sales:0}}</p>
              </div>
            </b-card>
          </router-link>
        </b-col>

        <b-col lg="3" md="6" sm="12" class="dashboard-stat-col">
          <router-link tag="a" class to="/app/purchases/list">
            <b-card class="card-icon-bg card-icon-bg-primary o-hidden mb-30 text-center dashboard-stat-card">
              <i class="i-Add-Cart"></i>
              <div class="content">
                <p class="text-muted mt-2 mb-0">{{$t('Purchases')}}</p>
                <p
                  class="text-primary text-24 line-height-1 mb-2"
                >{{currentUser.currency}} {{report_today.today_purchases?report_today.today_purchases:0}}</p>
              </div>
            </b-card>
          </router-link>
        </b-col>

        <b-col lg="3" md="6" sm="12" class="dashboard-stat-col">
          <router-link tag="a" class to="/app/sale_return/list">
            <b-card class="card-icon-bg card-icon-bg-primary o-hidden mb-30 text-center dashboard-stat-card">
              <i class="i-Right-4"></i>
              <div class="content">
                <p class="text-muted mt-2 mb-0">{{$t('SalesReturn')}}</p>
                <p
                  class="text-primary text-24 line-height-1 mb-2"
                >{{currentUser.currency}} {{report_today.return_sales?report_today.return_sales:0}}</p>
              </div>
            </b-card>
          </router-link>
        </b-col>

        <b-col lg="3" md="6" sm="12" class="dashboard-stat-col">
          <router-link tag="a" class to="/app/purchase_return/list">
            <b-card class="card-icon-bg card-icon-bg-primary o-hidden mb-30 text-center dashboard-stat-card">
              <i class="i-Left-4"></i>
              <div class="content">
                <p class="text-muted mt-2 mb-0">{{$t('PurchasesReturn')}}</p>
                <p
                  class="text-primary text-24 line-height-1 mb-2"
                >{{currentUser.currency}} {{report_today.return_purchases?report_today.return_purchases:0}}</p>
              </div>
            </b-card>
          </router-link>
        </b-col>

      </b-row>

      <b-row
        v-if="isFeatureEnabled('record_book') && record_book && record_book.can_view"
        class="dashboard-record-book-row"
      >
        <b-col lg="8" md="12" sm="12">
          <div class="card mb-30 dashboard-card dashboard-record-book-card">
            <div class="card-body">
              <div class="dashboard-record-book-header">
                <div>
                  <h5 class="card-title mb-1 dashboard-card-title">Digital Record Book</h5>
                  <p class="text-muted mb-0">Warehouse customer ledger summary</p>
                </div>
                <router-link class="btn btn-sm btn-outline-primary" to="/app/digital-record-book">
                  Open
                </router-link>
              </div>
              <div class="dashboard-record-book-stats">
                <div>
                  <span>Total You Get</span>
                  <strong class="text-danger">{{ formatDashboardMoney(record_book.you_get_total) }}</strong>
                </div>
                <div>
                  <span>Total You Gave</span>
                  <strong class="text-success">{{ formatDashboardMoney(record_book.you_gave_total) }}</strong>
                </div>
                <div>
                  <span>Net Balance</span>
                  <strong :class="record_book.net_balance > 0 ? 'text-danger' : record_book.net_balance < 0 ? 'text-success' : 'text-muted'">
                    {{ formatDashboardMoney(Math.abs(record_book.net_balance)) }}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </b-col>
        <b-col lg="4" md="12" sm="12">
          <div class="card mb-30 dashboard-card dashboard-record-book-card">
            <div class="card-body">
              <h5 class="card-title mb-3 dashboard-card-title">Recent Record Entries</h5>
              <div v-if="record_book.recent_entries && record_book.recent_entries.length" class="dashboard-record-book-list">
                <router-link
                  v-for="entry in record_book.recent_entries"
                  :key="'record-book-dashboard-' + entry.id"
                  :to="'/app/digital-record-book/customers/' + entry.customer_id"
                  class="dashboard-record-book-entry"
                >
                  <span>
                    <strong>{{ entry.customer }}</strong>
                    <small>{{ entry.entry_date }} · {{ entry.entry_type_label }}</small>
                  </span>
                  <em :class="entry.entry_type === 'you_get' ? 'text-danger' : 'text-success'">
                    {{ formatDashboardMoney(entry.amount) }}
                  </em>
                </router-link>
              </div>
              <div v-else class="text-muted">No recent record-book entries.</div>
            </div>
          </div>
        </b-col>
      </b-row>

      <b-row
        v-if="isFeatureEnabled('manual_order_dispatch') && manual_orders && manual_orders.can_view"
        class="dashboard-record-book-row"
      >
        <b-col lg="8" md="12" sm="12">
          <div class="card mb-30 dashboard-card dashboard-record-book-card">
            <div class="card-body">
              <div class="dashboard-record-book-header">
                <div>
                  <h5 class="card-title mb-1 dashboard-card-title">Manual Orders &amp; Dispatch</h5>
                  <p class="text-muted mb-0">Today&#39;s manual order and dispatch activity</p>
                </div>
                <router-link class="btn btn-sm btn-outline-primary" to="/app/manual-orders">
                  Open
                </router-link>
              </div>
              <div class="dashboard-record-book-stats dashboard-manual-orders-stats">
                <div>
                  <span>Orders Today</span>
                  <strong>{{ manual_orders.orders_today }}</strong>
                </div>
                <div>
                  <span>Ready to Dispatch</span>
                  <strong>{{ manual_orders.ready_to_dispatch }}</strong>
                </div>
                <div>
                  <span>Dispatched Today</span>
                  <strong>{{ manual_orders.dispatched_today }}</strong>
                </div>
                <div>
                  <span>Pending Deliveries</span>
                  <strong>{{ manual_orders.pending_deliveries }}</strong>
                </div>
                <div>
                  <span>Pending COD</span>
                  <strong class="text-warning">{{ formatDashboardMoney(manual_orders.pending_cod_amount) }}</strong>
                </div>
              </div>
            </div>
          </div>
        </b-col>
        <b-col lg="4" md="12" sm="12">
          <div class="card mb-30 dashboard-card dashboard-record-book-card">
            <div class="card-body">
              <h5 class="card-title mb-3 dashboard-card-title">Recent Manual Orders</h5>
              <div v-if="manual_orders.recent_orders && manual_orders.recent_orders.length" class="dashboard-record-book-list">
                <router-link
                  v-for="order in manual_orders.recent_orders"
                  :key="'manual-order-dashboard-' + order.id"
                  :to="'/app/manual-orders/' + order.id"
                  class="dashboard-record-book-entry"
                >
                  <span>
                    <strong>{{ order.order_number }}</strong>
                    <small>{{ order.customer_name }}</small>
                  </span>
                  <em>{{ formatDashboardMoney(order.grand_total) }}</em>
                </router-link>
              </div>
              <div v-else class="text-muted">No recent manual orders.</div>
            </div>
          </div>
        </b-col>
      </b-row>

      <b-row class="dashboard-chart-grid">
        <b-col lg="8" md="12" sm="12">
          <b-card class="mb-30 dashboard-card dashboard-chart-card">
            <h4 class="card-title m-0 dashboard-card-title">{{$t('This_Week_Sales_Purchases')}}</h4>
            <div class="chart-wrapper">
              <div v-once class="typo__p text-right" v-if="loading">
                <div class="spinner sm spinner-primary mt-3"></div>
              </div>
              <v-chart v-if="!loading" :options="echartSales" :autoresize="true"></v-chart>
            </div>
          </b-card>
        </b-col>
        <b-col col lg="4" md="12" sm="12">
          <b-card class="mb-30 dashboard-card dashboard-chart-card">
            <h4 class="card-title m-0 dashboard-card-title">{{$t('Top_Selling_Products')}} ({{new Date().getFullYear()}})</h4>
            <div class="chart-wrapper">
              <div v-once class="typo__p text-right" v-if="loading">
                <div class="spinner sm spinner-primary mt-3"></div>
              </div>
              <v-chart v-if="!loading" :options="echartProduct" :autoresize="true"></v-chart>
            </div>
          </b-card>
        </b-col>
      </b-row>

      <b-row class="dashboard-table-grid">
        <!-- Stock Alert -->
        <div class="col-md-8">
          <div class="card mb-30 dashboard-card dashboard-table-card">
            <div class="card-body p-2">
              <h5 class="card-title border-bottom p-3 mb-2 dashboard-card-title">{{$t('StockAlert')}}</h5>

              <vue-good-table
                :columns="columns_stock"
                styleClass="order-table vgt-table mb-3"
                row-style-class="text-left"
                :rows="stock_alerts"
              >
                <template slot="table-row" slot-scope="props">
                  <div v-if="props.column.field == 'stock_alert'">
                    <span class="badge badge-outline-danger">{{props.row.stock_alert}}</span>
                  </div>
                </template>
              </vue-good-table>
            </div>
          </div>
        </div>

        <div class="col-md-4">
          <div class="card mb-30 dashboard-card dashboard-table-card">
            <div class="card-body p-3">
              <h5
                class="card-title border-bottom p-3 mb-2 dashboard-card-title"
              >{{$t('Top_Selling_Products')}} ({{CurrentMonth}})</h5>

              <vue-good-table
                :columns="columns_products"
                styleClass="order-table vgt-table"
                row-style-class="text-left"
                :rows="products"
              >
                <template slot="table-row" slot-scope="props">
                  <div v-if="props.column.field == 'total'">
                    <span>{{currentUser.currency}} {{formatNumber(props.row.total ,2)}}</span>
                  </div>
                </template>
              </vue-good-table>
            </div>
          </div>
        </div>
      </b-row>

      <b-row class="dashboard-chart-grid">
        <b-col lg="8" md="12" sm="12">
          <b-card class="mb-30 dashboard-card dashboard-chart-card">
            <h4 class="card-title m-0 dashboard-card-title">{{$t('Payment_Sent_Received')}}</h4>
            <div class="chart-wrapper">
              <v-chart :options="echartPayment" :autoresize="true"></v-chart>
            </div>
          </b-card>
        </b-col>
        <b-col col lg="4" md="12" sm="12">
          <b-card class="mb-30 dashboard-card dashboard-chart-card">
            <h4 class="card-title m-0 dashboard-card-title">{{$t('TopCustomers')}} ({{CurrentMonth}})</h4>
            <div class="chart-wrapper">
              <v-chart :options="echartCustomer" :autoresize="true"></v-chart>
            </div>
          </b-card>
        </b-col>
      </b-row>

      <!-- Last Sales -->
      <b-row class="dashboard-table-grid">
        <div class="col-md-12">
          <div class="card mb-30 dashboard-card dashboard-table-card">
            <div class="card-body p-0">
              <h5 class="card-title border-bottom p-3 mb-2 dashboard-card-title">{{$t('Recent_Sales')}}</h5>

              <vue-good-table
                v-if="!loading"
                :columns="columns_sales"
                styleClass="order-table vgt-table"
                row-style-class="text-left"
                :rows="sales"
              >
                <template slot="table-row" slot-scope="props">
                  <div v-if="props.column.field == 'statut'">
                    <span
                      v-if="props.row.statut == 'completed'"
                      class="badge badge-outline-success"
                    >{{$t('complete')}}</span>
                    <span
                      v-else-if="props.row.statut == 'pending'"
                      class="badge badge-outline-info"
                    >{{$t('Pending')}}</span>
                    <span v-else class="badge badge-outline-warning">{{$t('Ordered')}}</span>
                  </div>

                  <div v-else-if="props.column.field == 'payment_status'">
                    <span
                      v-if="props.row.payment_status == 'paid'"
                      class="badge badge-outline-success"
                    >{{$t('Paid')}}</span>
                    <span
                      v-else-if="props.row.payment_status == 'partial'"
                      class="badge badge-outline-primary"
                    >{{$t('partial')}}</span>
                    <span v-else class="badge badge-outline-warning">{{$t('Unpaid')}}</span>
                  </div>
                </template>
              </vue-good-table>
            </div>
          </div>
        </div>
      </b-row>
    </div>

    <div v-else>
      <h4>{{$t('Welcome_to_your_Dashboard')}}</h4>
    </div>

  </div>
  
  <!-- ============ Body content End ============= -->
</template>
<script>
import { mapGetters } from "vuex";
import { defaultWarehouse } from "../../../utils/shopDefaults";

import ECharts from "vue-echarts/components/ECharts.vue";

// import ECharts modules manually to reduce bundle size
import "echarts/lib/chart/pie";
import "echarts/lib/chart/bar";
import "echarts/lib/chart/line";
import "echarts/lib/component/tooltip";
import "echarts/lib/component/legend";

export default {
  components: {
    "v-chart": ECharts
  },
  metaInfo: {
    // if no subcomponents specify a metaInfo.title, this title will be used
    title: "Dashboard"
  },
  data() {
    return {
      sales: [],
      warehouses: [],
       warehouse_id: "",
      stock_alerts: [],
      report_today: {
        revenue: 0,
        today_purchases: 0,
        today_sales: 0,
        return_sales: 0,
        return_purchases: 0
      },
      products: [],
      record_book: {
        can_view: false,
        you_get_total: 0,
        you_gave_total: 0,
        net_balance: 0,
        recent_entries: []
      },
      manual_orders: {
        can_view: false,
        orders_today: 0,
        ready_to_dispatch: 0,
        dispatched_today: 0,
        pending_deliveries: 0,
        pending_cod_amount: 0,
        recent_orders: []
      },
      CurrentMonth: "",
      loading: true,
      dashboardLoading: false,
      dashboardRequestId: 0,
      dashboardRequestKey: "",
      echartSales: {},
      echartProduct: {},
      echartCustomer: {},
      echartPayment: {}
    };
  },
  computed: {
    ...mapGetters(["currentUserPermissions", "currentUser", "appFeatures"]),
    columns_sales() {
      return [
        {
          label: this.$t("Reference"),
          field: "Ref",
          tdClass: "gull-border-none text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("Customer"),
          field: "client_name",
          tdClass: "gull-border-none text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("warehouse"),
          field: "warehouse_name",
          tdClass: "text-left",
          thClass: "text-left"
        },
        {
          label: this.$t("Status"),
          field: "statut",
          html: true,
          tdClass: "gull-border-none text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("Total"),
          field: "GrandTotal",
          type: "decimal",
          tdClass: "gull-border-none text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("Paid"),
          field: "paid_amount",
          type: "decimal",
          tdClass: "gull-border-none text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("Due"),
          field: "due",
          type: "decimal",
          tdClass: "gull-border-none text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("PaymentStatus"),
          field: "payment_status",
          html: true,
          sortable: false,
          tdClass: "text-left gull-border-none",
          thClass: "text-left"
        }
      ];
    },
    columns_stock() {
      return [
        {
          label: this.$t("ProductCode"),
          field: "code",
          tdClass: "text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("ProductName"),
          field: "name",
          tdClass: "text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("warehouse"),
          field: "warehouse",
          tdClass: "text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("Quantity"),
          field: "quantity",
          tdClass: "text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("AlertQuantity"),
          field: "stock_alert",
          tdClass: "text-left",
          thClass: "text-left",
          sortable: false
        }
      ];
    },
    columns_products() {
      return [
        {
          label: this.$t("ProductName"),
          field: "name",
          tdClass: "text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("TotalSales"),
          field: "total_sales",
          tdClass: "text-left",
          thClass: "text-left",
          sortable: false
        },
        {
          label: this.$t("TotalAmount"),
          field: "total",
          tdClass: "text-left",
          thClass: "text-left",
          sortable: false
        }
      ];
    }
  },
  methods: {

     //---------------------- Event Select Warehouse ------------------------------\\
    Selected_Warehouse(value) {
      if (value === null) {
        this.warehouse_id = "";
      }
      this.all_dashboard_data();
    },

    //---------------------------------- Report Dashboard With Echart
    all_dashboard_data() {
      const requestKey = this.warehouse_id || "all";
      if (this.dashboardLoading && this.dashboardRequestKey === requestKey) {
        return Promise.resolve();
      }

      const requestId = this.dashboardRequestId + 1;
      this.dashboardRequestId = requestId;
      this.dashboardRequestKey = requestKey;
      this.dashboardLoading = true;

      return axios
        .get(
          "/dashboard_data?warehouse_id=" + this.warehouse_id)
        .then(response => {
          if (requestId !== this.dashboardRequestId) {
            return;
          }

          const responseData = response.data;

          this.report_today = response.data.report_dashboard.original.report;
          this.warehouses = response.data.warehouses;
          this.stock_alerts =
            response.data.report_dashboard.original.stock_alert;
          this.products = response.data.report_dashboard.original.products;
          this.sales = response.data.report_dashboard.original.last_sales;
          this.record_book = response.data.record_book || this.record_book;
          this.manual_orders = response.data.manual_orders || this.manual_orders;
          var dark_heading = "#c2c6dc";

          this.echartCustomer = {
            color: ["#6D28D9", "#8B5CF6", "#A78BFA", "#C4B5FD", "#7C3AED"],
            tooltip: {
              show: true,
              backgroundColor: "rgba(0, 0, 0, .8)"
            },

            formatter: function(params) {
              return `${params.name}: (${params.data.value} sales) (${
                params.percent
              }%)`;
            },

            series: [
              {
                name: "Top Customers",
                type: "pie",
                radius: "50%",
                center: "50%",

                data: responseData.customers.original,
                itemStyle: {
                  emphasis: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: "rgba(0, 0, 0, 0.5)"
                  }
                }
              }
            ]
          };
          this.echartPayment = {
            tooltip: {
              trigger: "axis"
            },
            legend: {
              data: ["Payment sent", "Payment received"]
            },
            grid: {
              left: "3%",
              right: "4%",
              bottom: "3%",
              containLabel: true
            },
            toolbox: {
              feature: {
                saveAsImage: {}
              }
            },
            xAxis: {
              type: "category",
              boundaryGap: false,
              data: responseData.payments.original.days
            },
            yAxis: {
              type: "value"
            },
            series: [
              {
                name: "Payment sent",
                type: "line",
                data: responseData.payments.original.payment_sent
              },
              {
                name: "Payment received",
                type: "line",
                data: responseData.payments.original.payment_received
              }
            ]
          };
          this.echartProduct = {
            color: ["#6D28D9", "#8B5CF6", "#A78BFA", "#C4B5FD", "#7C3AED"],
            tooltip: {
              show: true,
              backgroundColor: "rgba(0, 0, 0, .8)"
            },
            formatter: function(params) {
              return `${params.name}: (${params.value}sales)`;
            },
            series: [
              {
                name: "Top Selling Products",
                type: "pie",
                radius: "50%",
                center: "50%",

                data: responseData.product_report.original,
                itemStyle: {
                  emphasis: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: "rgba(0, 0, 0, 0.5)"
                  }
                }
              }
            ]
          };
          this.echartSales = {
            legend: {
              borderRadius: 0,
              orient: "horizontal",
              x: "right",
              data: ["Sales", "Purchases"]
            },
            grid: {
              left: "8px",
              right: "8px",
              bottom: "0",
              containLabel: true
            },
            tooltip: {
              show: true,

              backgroundColor: "rgba(0, 0, 0, .8)"
            },

            xAxis: [
              {
                type: "category",
                data: responseData.sales.original.days,
                axisTick: {
                  alignWithLabel: true
                },
                splitLine: {
                  show: false
                },
                axisLabel: {
                  color: dark_heading,
                  interval: 0,
                  rotate: 30
                },
                axisLine: {
                  show: true,
                  color: dark_heading,

                  lineStyle: {
                    color: dark_heading
                  }
                }
              }
            ],
            yAxis: [
              {
                type: "value",

                axisLabel: {
                  color: dark_heading
                  // formatter: "${value}"
                },
                axisLine: {
                  show: false,
                  color: dark_heading,

                  lineStyle: {
                    color: dark_heading
                  }
                },
                min: 0,
                splitLine: {
                  show: true,
                  interval: "auto"
                }
              }
            ],

            series: [
              {
                name: "Sales",
                data: responseData.sales.original.data,
                label: { show: false, color: "#8B5CF6" },
                type: "bar",
                color: "#A78BFA",
                smooth: true,
                itemStyle: {
                  emphasis: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowOffsetY: -2,
                    shadowColor: "rgba(0, 0, 0, 0.3)"
                  }
                }
              },
              {
                name: "Purchases",
                data: responseData.purchases.original.data,

                label: { show: false, color: "#0168c1" },
                type: "bar",
                barGap: 0,
                color: "#DDD6FE",
                smooth: true,
                itemStyle: {
                  emphasis: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowOffsetY: -2,
                    shadowColor: "rgba(0, 0, 0, 0.3)"
                  }
                }
              }
            ]
          };
          this.loading = false;
          this.dashboardLoading = false;
        })
        .catch(response => {
          if (requestId === this.dashboardRequestId) {
            this.loading = false;
            this.dashboardLoading = false;
          }
        });
    },

    //------------------------------Get Month -------------------------\\
    GetMonth() {
      var months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December"
      ];
      var now = new Date();
      this.CurrentMonth = months[now.getMonth()];
    },

    //------------------------------Formetted Numbers -------------------------\\
    formatNumber(number, dec) {
      const value = (typeof number === "string"
        ? number
        : number.toString()
      ).split(".");
      if (dec <= 0) return value[0];
      let formated = value[1] || "";
      if (formated.length > dec)
        return `${value[0]}.${formated.substr(0, dec)}`;
      while (formated.length < dec) formated += "0";
      return `${value[0]}.${formated}`;
    },

    formatDashboardMoney(number) {
      const amount = Number(number || 0);
      return `${this.currentUser.currency} ${this.formatNumber(amount, 2)}`;
    },

    isFeatureEnabled(feature) {
      const value = feature.split(".").reduce((features, key) => {
        if (features && Object.prototype.hasOwnProperty.call(features, key)) {
          return features[key];
        }

        return false;
      }, this.appFeatures || {});

      return value === true;
    }
  },
  async mounted() {
    this.GetMonth();
    this.warehouse_id = await defaultWarehouse();
    await this.all_dashboard_data();
  }
};
</script>

<style lang="scss">
.dashboard-page {
  background: #f8f7fb;
  color: #1f2937;
}

.dashboard-page .dashboard-content {
  max-width: 1680px;
  margin: 0 auto;
}

.dashboard-page .dashboard-loading {
  min-height: 55vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dashboard-page .dashboard-toolbar {
  margin-bottom: 8px;
}

.dashboard-page .dashboard-filter .form-group,
.dashboard-page .dashboard-filter {
  margin-bottom: 0;
}

.dashboard-page .dashboard-filter label {
  color: #4b5563;
  font-weight: 800;
}

.dashboard-page .vs__dropdown-toggle {
  min-height: 44px;
  border-color: #ded8eb;
  border-radius: 8px;
  background: #fff;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.dashboard-page .vs__dropdown-toggle:focus-within {
  border-color: rgba(102, 51, 153, 0.65);
  box-shadow: 0 0 0 3px rgba(102, 51, 153, 0.12);
}

.dashboard-page .dashboard-stat-grid,
.dashboard-page .dashboard-chart-grid,
.dashboard-page .dashboard-table-grid {
  margin-top: 10px;
}

.dashboard-page .dashboard-stat-col > a {
  display: block;
}

.dashboard-page .dashboard-card,
.dashboard-page .dashboard-stat-card {
  border: 1px solid rgba(102, 51, 153, 0.09);
  border-radius: 8px;
  box-shadow: 0 16px 40px rgba(31, 41, 55, 0.08);
  background: #fff;
}

.dashboard-page .dashboard-stat-card {
  min-height: 132px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.dashboard-page .dashboard-stat-card:hover,
.dashboard-page .dashboard-stat-card:focus-within {
  border-color: rgba(102, 51, 153, 0.34);
  box-shadow: 0 18px 38px rgba(102, 51, 153, 0.12);
  transform: translateY(-2px);
}

.dashboard-page .dashboard-stat-card .card-body {
  min-height: 132px;
  padding: 20px;
  align-items: center;
}

.dashboard-page .dashboard-stat-card [class^="i-"] {
  flex: 0 0 58px;
  width: 58px;
  height: 58px;
  margin-right: 14px;
  border-radius: 8px;
  background: rgba(102, 51, 153, 0.08);
  color: #663399;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
}

.dashboard-page .dashboard-stat-card .content {
  min-width: 0;
  margin: 0;
}

.dashboard-page .dashboard-stat-card .content p:first-child {
  color: #6b7280 !important;
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
}

.dashboard-page .dashboard-stat-card .text-24 {
  max-width: 100%;
  color: #111827 !important;
  font-size: 22px;
  font-weight: 900;
  line-height: 1.2;
  white-space: normal;
  overflow-wrap: anywhere;
}

.dashboard-page .dashboard-card > .card-body,
.dashboard-page .dashboard-table-card .card-body {
  padding: 18px;
}

.dashboard-page .dashboard-card-title {
  color: #111827;
  font-size: 16px;
  font-weight: 900;
  line-height: 1.35;
}

.dashboard-page .dashboard-card-title.border-bottom,
.dashboard-page .border-bottom {
  border-bottom-color: #ece9f4 !important;
}

.dashboard-page .chart-wrapper {
  min-height: 320px;
  width: 100%;
  padding-top: 14px;
}

.dashboard-page .chart-wrapper .echarts {
  width: 100% !important;
  min-height: 320px;
}

.dashboard-page .dashboard-table-card {
  overflow: hidden;
}

.dashboard-page .dashboard-table-card .vgt-responsive {
  overflow-x: auto;
}

.dashboard-page .dashboard-table-card .vgt-table {
  border-collapse: separate;
  border-spacing: 0;
}

.dashboard-page .dashboard-table-card .vgt-table thead th {
  background: #f5f3fa !important;
  color: #4b5563 !important;
  font-size: 12px !important;
  font-weight: 900 !important;
  text-transform: uppercase;
  border-bottom: 1px solid #ece9f4 !important;
}

.dashboard-page .dashboard-table-card .vgt-table td {
  border-bottom: 1px solid #f0edf6 !important;
  color: #374151 !important;
}

.dashboard-page .dashboard-table-card .vgt-table tbody tr {
  transition: background-color 0.16s ease;
}

.dashboard-page .dashboard-table-card .vgt-table tbody tr:hover {
  background: #fbfaff !important;
}

.dashboard-page .badge {
  border-radius: 999px;
  padding: 0.35rem 0.6rem;
  font-weight: 800;
}

.dashboard-page .dashboard-record-book-card {
  min-height: 100%;
}

.dashboard-page .dashboard-record-book-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 16px;
}

.dashboard-page .dashboard-record-book-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.dashboard-page .dashboard-manual-orders-stats {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.dashboard-page .dashboard-record-book-stats div {
  border: 1px solid #ece9f4;
  border-radius: 8px;
  padding: 12px;
  background: #fbfaff;
}

.dashboard-page .dashboard-record-book-stats span,
.dashboard-page .dashboard-record-book-entry small {
  display: block;
  color: #6b7280;
  font-size: 12px;
  margin-bottom: 4px;
}

.dashboard-page .dashboard-record-book-stats strong {
  display: block;
  font-size: 18px;
  line-height: 1.25;
}

.dashboard-page .dashboard-record-book-list {
  display: grid;
  gap: 10px;
}

.dashboard-page .dashboard-record-book-entry {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  border: 1px solid #ece9f4;
  border-radius: 8px;
  padding: 10px 12px;
  color: #1f2937;
  background: #fff;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.dashboard-page .dashboard-record-book-entry:hover,
.dashboard-page .dashboard-record-book-entry:focus {
  background: #fbfaff;
  border-color: rgba(102, 51, 153, 0.25);
}

.dashboard-page .dashboard-record-book-entry strong {
  display: block;
  color: #1f2937;
}

.dashboard-page .dashboard-record-book-entry em {
  font-style: normal;
  font-weight: 800;
  white-space: nowrap;
}

@media (max-width: 1199px) {
  .dashboard-page .dashboard-stat-card .text-24 {
    font-size: 20px;
  }
}

@media (max-width: 991px) {
  .dashboard-page {
    padding: 0;
  }

  .dashboard-page .dashboard-stat-card,
  .dashboard-page .dashboard-card {
    margin-bottom: 18px !important;
  }

  .dashboard-page .chart-wrapper,
  .dashboard-page .chart-wrapper .echarts {
    min-height: 280px;
  }
}

@media (max-width: 575px) {
  .dashboard-page .dashboard-card > .card-body,
  .dashboard-page .dashboard-table-card .card-body,
  .dashboard-page .dashboard-stat-card .card-body {
    padding: 14px;
  }

  .dashboard-page .dashboard-stat-card {
    min-height: 116px;
  }

  .dashboard-page .dashboard-stat-card .card-body {
    min-height: 116px;
  }

  .dashboard-page .dashboard-stat-card [class^="i-"] {
    width: 48px;
    height: 48px;
    flex-basis: 48px;
    margin-right: 10px;
    font-size: 1.7rem;
  }

  .dashboard-page .dashboard-stat-card .text-24 {
    font-size: 18px;
  }

  .dashboard-page .chart-wrapper,
  .dashboard-page .chart-wrapper .echarts {
    min-height: 250px;
  }

  .dashboard-page .dashboard-record-book-header,
  .dashboard-page .dashboard-record-book-entry {
    align-items: stretch;
    flex-direction: column;
  }

  .dashboard-page .dashboard-record-book-stats {
    grid-template-columns: 1fr;
  }
}
</style>
