<template>
  <div class="main-content mo-page">
    <breadcumb page="Manual Orders & Dispatch" folder="Apps" />

    <div v-if="currentUserPermissions && currentUserPermissions.includes('manual_orders_view')" class="mo-shell">
      <div class="mo-toolbar">
        <div class="mo-header-copy">
          <p class="mo-kicker">Manual Orders</p>
          <h2>Orders &amp; Dispatch</h2>
          <p class="mo-support">Create manual orders, dispatch parcels, and track delivery status.</p>
        </div>
        <div class="mo-toolbar-actions">
          <b-form-group label="Warehouse" label-for="mo-warehouse" class="mb-0">
            <v-select
              id="mo-warehouse"
              v-model="warehouse_id"
              :reduce="warehouse => warehouse.value"
              :options="warehouses.map(w => ({ label: w.name, value: w.id }))"
              placeholder="All Warehouses"
              @input="reload"
            />
          </b-form-group>
          <b-button
            v-if="can('create')"
            variant="primary"
            class="mo-primary-action"
            :to="'/app/manual-orders/create'"
          >
            <i class="i-Add"></i>
            New Order
          </b-button>
        </div>
      </div>

      <div class="mo-summary-grid">
        <button class="mo-summary-card" type="button" @click="filterByStatus('')">
          <span class="mo-summary-label">Total Orders</span>
          <strong>{{ summary.total_orders }}</strong>
        </button>
        <button class="mo-summary-card" type="button" @click="filterByStatus('draft')">
          <span class="mo-summary-label">Draft</span>
          <strong>{{ summary.draft_orders }}</strong>
        </button>
        <button class="mo-summary-card" type="button" @click="filterByStatus('ready_to_dispatch')">
          <span class="mo-summary-label">Ready to Dispatch</span>
          <strong>{{ summary.ready_to_dispatch }}</strong>
        </button>
        <button class="mo-summary-card" type="button" @click="filterByStatus('dispatched')">
          <span class="mo-summary-label">Dispatched</span>
          <strong>{{ summary.dispatched }}</strong>
        </button>
        <button class="mo-summary-card" type="button" @click="filterByStatus('delivered')">
          <span class="mo-summary-label">Delivered</span>
          <strong>{{ summary.delivered }}</strong>
        </button>
        <div class="mo-summary-card mo-summary-cod">
          <span class="mo-summary-label">Pending COD Amount</span>
          <strong>{{ formatMoney(summary.pending_cod_amount) }}</strong>
        </div>
      </div>

      <div class="mo-card">
        <b-row class="mo-filter-grid">
          <b-col md="3" sm="12">
            <b-form-input v-model="search" placeholder="Search order #, customer, phone, product, tracking#" @input="debouncedFetch" />
          </b-col>
          <b-col md="2" sm="6">
            <b-form-select v-model="filters.order_status" :options="orderStatusOptions" @change="fetchOrders(1)" />
          </b-col>
          <b-col md="2" sm="6">
            <b-form-select v-model="filters.payment_status" :options="paymentStatusOptions" @change="fetchOrders(1)" />
          </b-col>
          <b-col md="2" sm="6">
            <b-form-input v-model="filters.date_from" type="date" @change="fetchOrders(1)" />
          </b-col>
          <b-col md="2" sm="6">
            <b-form-input v-model="filters.date_to" type="date" @change="fetchOrders(1)" />
          </b-col>
          <b-col md="1" sm="12">
            <b-button variant="light" class="mo-neutral-action" block @click="resetFilters">
              <i class="i-Reload"></i>
            </b-button>
          </b-col>
        </b-row>

        <div v-if="loading" class="mo-skeleton-list">
          <div v-for="index in 5" :key="'order-skeleton-' + index" class="mo-skeleton"></div>
        </div>

        <div v-else-if="orders.length === 0" class="mo-empty">
          <i class="i-Box-Full"></i>
          <p>No manual orders found. Create your first order to get started.</p>
        </div>

        <div v-else class="table-responsive mo-table-wrap">
          <table class="table mo-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Warehouse</th>
                <th class="text-center">Items</th>
                <th class="text-right">Total</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Dispatch</th>
                <th>Tracking #</th>
                <th>Created By</th>
                <th class="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in orders" :key="order.id">
                <td>
                  <router-link :to="'/app/manual-orders/' + order.id" class="mo-link">{{ order.order_number }}</router-link>
                </td>
                <td>{{ formatDate(order.order_date) }}</td>
                <td>{{ order.customer_name }}</td>
                <td>{{ order.customer_phone }}</td>
                <td>{{ order.warehouse_name }}</td>
                <td class="text-center">{{ order.items_count }}</td>
                <td class="text-right">{{ formatMoney(order.grand_total) }}</td>
                <td><span :class="['mo-badge', 'payment-' + order.payment_status]">{{ label(order.payment_status) }}</span></td>
                <td><span :class="['mo-badge', 'status-' + order.order_status]">{{ label(order.order_status) }}</span></td>
                <td>
                  <span v-if="order.dispatch_status" :class="['mo-badge', 'dispatch-' + order.dispatch_status]">{{ label(order.dispatch_status) }}</span>
                  <span v-else class="text-muted">-</span>
                </td>
                <td>{{ order.tracking_number || '-' }}</td>
                <td>{{ order.created_by }}</td>
                <td class="text-center">
                  <b-dropdown size="sm" variant="link" class="mo-action-menu" no-caret right>
                    <template v-slot:button-content>
                      <i class="i-Gear"></i>
                    </template>
                    <b-dropdown-item :to="'/app/manual-orders/' + order.id"><i class="i-Eye mr-2"></i> View</b-dropdown-item>
                    <b-dropdown-item v-if="can('update') && ['draft','confirmed'].includes(order.order_status)" :to="'/app/manual-orders/' + order.id + '/edit'"><i class="i-Edit mr-2"></i> Edit</b-dropdown-item>
                    <b-dropdown-item v-if="can('confirm') && order.order_status === 'draft'" @click="confirmOrder(order)"><i class="i-Check mr-2"></i> Confirm</b-dropdown-item>
                    <b-dropdown-item v-if="can('update') && order.order_status === 'confirmed'" @click="markReady(order)"><i class="i-Box-Full mr-2"></i> Mark Ready to Dispatch</b-dropdown-item>
                    <b-dropdown-item v-if="can('dispatch') && ['confirmed','ready_to_dispatch'].includes(order.order_status)" :to="'/app/manual-orders/' + order.id + '/dispatch'"><i class="i-Truck mr-2"></i> Dispatch</b-dropdown-item>
                    <b-dropdown-item v-if="can('create')" @click="duplicateOrder(order)"><i class="i-Files mr-2"></i> Duplicate</b-dropdown-item>
                    <b-dropdown-item @click="downloadOrderSlip(order)"><i class="i-File-ClipboardFileText mr-2"></i> Print Order Slip</b-dropdown-item>
                    <b-dropdown-item @click="downloadPackingSlip(order)"><i class="i-Box-Full mr-2"></i> Print Packing Slip</b-dropdown-item>
                    <b-dropdown-item v-if="can('cancel') && !['cancelled','delivered','returned'].includes(order.order_status)" @click="cancelOrder(order)"><i class="i-Close-Window mr-2"></i> Cancel</b-dropdown-item>
                    <b-dropdown-item v-if="can('delete') && order.order_status === 'draft'" @click="deleteOrder(order)"><i class="i-Close-Window mr-2"></i> Delete Draft</b-dropdown-item>
                  </b-dropdown>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="!loading && totalRows > 0" class="mo-pagination-wrap">
          <b-pagination
            v-model="currentPage"
            :total-rows="totalRows"
            :per-page="perPage"
            align="center"
            @change="onPageChange"
          />
        </div>
      </div>
    </div>

    <div v-else>
      <not-authorize />
    </div>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import NProgress from "nprogress";
import NotAuthorize from "../NotAuthorize";

export default {
  metaInfo: {
    title: "Manual Orders & Dispatch"
  },
  components: { NotAuthorize },
  data() {
    return {
      warehouses: [],
      warehouse_id: "",
      permissions: {},
      summary: {
        total_orders: 0,
        draft_orders: 0,
        ready_to_dispatch: 0,
        dispatched: 0,
        delivered: 0,
        pending_cod_amount: 0
      },
      orders: [],
      totalRows: 0,
      currentPage: 1,
      perPage: 10,
      search: "",
      filters: {
        order_status: "",
        payment_status: "",
        date_from: "",
        date_to: ""
      },
      loading: false,
      searchTimer: null,
      orderStatusOptions: [
        { value: "", text: "All Order Statuses" },
        { value: "draft", text: "Draft" },
        { value: "confirmed", text: "Confirmed" },
        { value: "ready_to_dispatch", text: "Ready to Dispatch" },
        { value: "dispatched", text: "Dispatched" },
        { value: "delivered", text: "Delivered" },
        { value: "cancelled", text: "Cancelled" },
        { value: "returned", text: "Returned" }
      ],
      paymentStatusOptions: [
        { value: "", text: "All Payment Statuses" },
        { value: "unpaid", text: "Unpaid" },
        { value: "partial", text: "Partially Paid" },
        { value: "paid", text: "Paid" },
        { value: "cod", text: "Cash on Delivery" },
        { value: "refunded", text: "Refunded" }
      ]
    };
  },
  computed: {
    ...mapGetters(["currentUserPermissions", "currentUser"])
  },
  created() {
    if (this.currentUserPermissions && this.currentUserPermissions.includes("manual_orders_view")) {
      this.fetchBootstrap();
    }
  },
  beforeDestroy() {
    clearTimeout(this.searchTimer);
  },
  methods: {
    can(action) {
      return !!this.permissions[action];
    },
    fetchBootstrap() {
      NProgress.start();
      axios
        .get("manual_orders_bootstrap")
        .then(response => {
          this.warehouses = response.data.warehouses || [];
          this.permissions = response.data.permissions || {};
          this.reload();
        })
        .catch(() => this.makeToast("danger", "Unable to load Manual Orders.", "Failed"))
        .finally(() => NProgress.done());
    },
    reload() {
      this.fetchSummary();
      this.fetchOrders(1);
    },
    fetchSummary() {
      axios
        .get("manual_orders_summary", { params: { warehouse_id: this.warehouse_id } })
        .then(response => {
          this.summary = response.data;
        });
    },
    fetchOrders(page) {
      this.currentPage = page || this.currentPage;
      this.loading = true;
      axios
        .get("manual_orders", {
          params: {
            warehouse_id: this.warehouse_id,
            page: this.currentPage,
            limit: this.perPage,
            SortField: "id",
            SortType: "desc",
            search: this.search,
            order_status: this.filters.order_status,
            payment_status: this.filters.payment_status,
            date_from: this.filters.date_from,
            date_to: this.filters.date_to
          }
        })
        .then(response => {
          this.orders = response.data.orders;
          this.totalRows = response.data.totalRows;
        })
        .catch(() => this.makeToast("danger", "Unable to load orders.", "Failed"))
        .finally(() => {
          this.loading = false;
        });
    },
    debouncedFetch() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.fetchOrders(1), 400);
    },
    filterByStatus(status) {
      this.filters.order_status = status;
      this.fetchOrders(1);
    },
    resetFilters() {
      this.search = "";
      this.filters = { order_status: "", payment_status: "", date_from: "", date_to: "" };
      this.fetchOrders(1);
    },
    onPageChange(page) {
      this.fetchOrders(page);
    },
    confirmOrder(order) {
      this.$swal({
        title: "Confirm this order?",
        text: "Stock will be deducted for warehouse " + order.warehouse_name + ".",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Confirm Order"
      }).then(result => {
        if (!result.value) return;
        axios
          .post("manual_orders/" + order.id + "/confirm")
          .then(() => {
            this.makeToast("success", "Order confirmed and stock updated.", "Success");
            this.reload();
          })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
    },
    markReady(order) {
      axios
        .post("manual_orders/" + order.id + "/mark_ready")
        .then(() => {
          this.makeToast("success", "Order marked ready to dispatch.", "Success");
          this.reload();
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
    },
    duplicateOrder(order) {
      axios
        .post("manual_orders/" + order.id + "/duplicate")
        .then(response => {
          this.makeToast("success", "Order duplicated as " + response.data.order_number + ".", "Success");
          this.reload();
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
    },
    cancelOrder(order) {
      this.$swal({
        title: "Cancel this order?",
        text: "Stock will be restored if it was already deducted.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Cancel Order"
      }).then(result => {
        if (!result.value) return;
        axios
          .post("manual_orders/" + order.id + "/cancel")
          .then(() => {
            this.makeToast("success", "Order cancelled.", "Success");
            this.reload();
          })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
    },
    deleteOrder(order) {
      this.$swal({
        title: "Delete this draft order?",
        text: "This action cannot be undone.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Delete"
      }).then(result => {
        if (!result.value) return;
        axios
          .delete("manual_orders/" + order.id)
          .then(() => {
            this.makeToast("success", "Draft order deleted.", "Success");
            this.reload();
          })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
    },
    downloadOrderSlip(order) {
      this.downloadPdf("manual_orders/" + order.id + "/order_slip_pdf", "Order-" + order.order_number + ".pdf");
    },
    downloadPackingSlip(order) {
      this.downloadPdf("manual_orders/" + order.id + "/packing_slip_pdf", "Packing-Slip-" + order.order_number + ".pdf");
    },
    downloadPdf(url, filename) {
      NProgress.start();
      axios
        .get(url, { responseType: "blob" })
        .then(response => {
          const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement("a");
          link.href = blobUrl;
          link.setAttribute("download", filename);
          document.body.appendChild(link);
          link.click();
          link.remove();
        })
        .catch(() => this.makeToast("danger", "Unable to generate the PDF.", "Failed"))
        .finally(() => NProgress.done());
    },
    label(value) {
      if (!value) return "-";
      if (value === "cod") return "COD";
      return value
        .split("_")
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    },
    formatDate(value) {
      if (!value) return "-";
      return ("" + value).slice(0, 10);
    },
    formatMoney(value) {
      const amount = Number(value || 0);
      return (this.currentUser && this.currentUser.currency ? this.currentUser.currency + " " : "") + amount.toFixed(2);
    },
    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, { title: title, variant: variant, solid: true });
    },
    errorMessage(error) {
      if (error && error.response && error.response.data && error.response.data.message) {
        return error.response.data.message;
      }
      return "Something went wrong.";
    }
  }
};
</script>

<style lang="scss">
.mo-page {
  background: #f8f7fb;
}

.mo-shell {
  color: #1f2937;
}

.mo-toolbar,
.mo-card,
.mo-summary-card {
  background: #ffffff;
  border: 1px solid rgba(17, 24, 39, 0.08);
  border-radius: 8px;
  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.06);
}

.mo-toolbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 20px 22px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.mo-toolbar h2 {
  margin: 0;
  color: #1f2937;
  font-weight: 700;
}

.mo-kicker,
.mo-support {
  margin: 0;
  color: #6b7280;
  font-size: 13px;
}

.mo-toolbar-actions {
  display: flex;
  gap: 12px;
  align-items: end;
}

.mo-toolbar-actions .v-select {
  min-width: 220px;
}

.mo-primary-action,
.mo-neutral-action {
  min-height: 38px;
}

.mo-summary-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.mo-summary-card {
  padding: 16px;
  text-align: left;
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}

button.mo-summary-card {
  cursor: pointer;
}

.mo-summary-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 16px 34px rgba(31, 41, 55, 0.09);
}

.mo-summary-label {
  display: block;
  color: #6b7280;
  font-size: 12px;
  margin-bottom: 8px;
}

.mo-summary-card strong {
  display: block;
  font-size: 20px;
  color: #1f2937;
}

.mo-summary-cod strong {
  color: #b45309;
}

.mo-card {
  padding: 18px;
}

.mo-filter-grid {
  margin-bottom: 14px;
}

.mo-table-wrap {
  overflow-x: auto;
}

.mo-table {
  min-width: 1100px;
  margin-bottom: 0;
}

.mo-table th {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #6b7280;
  border-top: 0;
  border-bottom-width: 1px;
  white-space: nowrap;
}

.mo-table td {
  vertical-align: middle;
  font-size: 13px;
}

.mo-link {
  font-weight: 700;
}

.mo-badge {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 4px 9px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  background: #f3f4f6;
  color: #4b5563;
}

.mo-badge.status-draft { background: #f3f4f6; color: #4b5563; }
.mo-badge.status-confirmed { background: #dbeafe; color: #1d4ed8; }
.mo-badge.status-ready_to_dispatch { background: #fef3c7; color: #92400e; }
.mo-badge.status-dispatched,
.mo-badge.dispatch-handed_to_courier,
.mo-badge.dispatch-in_transit { background: #ede9fe; color: #6d28d9; }
.mo-badge.status-delivered,
.mo-badge.dispatch-delivered,
.mo-badge.payment-paid { background: #dcfce7; color: #15803d; }
.mo-badge.status-cancelled,
.mo-badge.status-returned,
.mo-badge.dispatch-failed,
.mo-badge.dispatch-returned { background: #fee2e2; color: #b91c1c; }
.mo-badge.payment-unpaid { background: #fee2e2; color: #b91c1c; }
.mo-badge.payment-partial { background: #fef3c7; color: #92400e; }
.mo-badge.payment-cod { background: #e0e7ff; color: #3730a3; }
.mo-badge.dispatch-pending,
.mo-badge.dispatch-packed { background: #f3f4f6; color: #4b5563; }

.mo-empty {
  text-align: center;
  padding: 40px 12px;
  color: #6b7280;
}

.mo-empty i {
  display: block;
  font-size: 30px;
  color: #111827;
  margin-bottom: 8px;
}

.mo-skeleton-list {
  display: grid;
  gap: 10px;
}

.mo-skeleton {
  min-height: 44px;
  border-radius: 8px;
  background: linear-gradient(90deg, #f3f4f6 25%, #eceef2 37%, #f3f4f6 63%);
  background-size: 400% 100%;
  animation: moSkeleton 1.1s ease infinite;
}

@keyframes moSkeleton {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}

.mo-pagination-wrap {
  margin-top: 14px;
}

@media (max-width: 1200px) {
  .mo-summary-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 991.98px) {
  .mo-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .mo-toolbar-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .mo-toolbar-actions .v-select {
    min-width: 0;
  }
}

@media (max-width: 575.98px) {
  .mo-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .mo-card {
    padding: 14px;
  }
}
</style>
