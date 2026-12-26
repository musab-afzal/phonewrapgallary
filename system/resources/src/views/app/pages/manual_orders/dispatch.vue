<template>
  <div class="main-content mo-page">
    <breadcumb page="Dispatch Order" folder="Manual Orders" />

    <div v-if="isLoading" class="mo-loading">
      <div class="spinner spinner-primary"></div>
    </div>

    <div v-else-if="!order" class="mo-empty">
      <i class="i-Truck"></i>
      <p>Order not found, or it is not eligible for dispatch.</p>
    </div>

    <b-row v-else class="mo-form-shell">
      <b-col lg="8" md="12">
        <div class="mo-card mb-30">
          <h3 class="mo-card-title">Dispatch Order {{ order.order_number }}</h3>
          <b-form @submit.prevent="submitDispatch">
            <b-row>
              <b-col md="6" sm="12">
                <b-form-group label="Dispatch date">
                  <b-form-input type="date" v-model="form.dispatch_date" />
                </b-form-group>
              </b-col>
              <b-col md="6" sm="12">
                <b-form-group label="Expected delivery date">
                  <b-form-input type="date" v-model="form.expected_delivery_date" />
                </b-form-group>
              </b-col>
              <b-col md="6" sm="12">
                <b-form-group label="Courier name">
                  <b-form-input v-model="form.courier_name" placeholder="e.g. TCS, Leopards, DHL" />
                </b-form-group>
              </b-col>
              <b-col md="6" sm="12">
                <b-form-group label="Courier service">
                  <b-form-input v-model="form.courier_service" placeholder="e.g. Overnight, Standard" />
                </b-form-group>
              </b-col>
              <b-col md="6" sm="12">
                <b-form-group label="Tracking number">
                  <b-form-input v-model="form.tracking_number" />
                </b-form-group>
              </b-col>
              <b-col md="3" sm="6">
                <b-form-group label="Parcel count">
                  <b-form-input type="number" min="1" v-model.number="form.parcel_count" />
                </b-form-group>
              </b-col>
              <b-col md="3" sm="6">
                <b-form-group label="Package weight (kg)">
                  <b-form-input type="number" min="0" step="0.01" v-model.number="form.package_weight" />
                </b-form-group>
              </b-col>
              <b-col md="6" sm="12">
                <b-form-group label="Shipping charges">
                  <b-form-input type="number" min="0" step="0.01" v-model.number="form.shipping_charges" />
                </b-form-group>
              </b-col>
              <b-col md="6" sm="12">
                <b-form-group label="COD amount">
                  <b-form-input type="number" min="0" step="0.01" v-model.number="form.cod_amount" />
                </b-form-group>
              </b-col>
              <b-col md="6" sm="12">
                <b-form-group label="Receiver name">
                  <b-form-input v-model="form.receiver_name" placeholder="Defaults to customer name" />
                </b-form-group>
              </b-col>
              <b-col md="6" sm="12">
                <b-form-group label="Receiver phone">
                  <b-form-input v-model="form.receiver_phone" placeholder="Defaults to customer phone" />
                </b-form-group>
              </b-col>
              <b-col md="12">
                <b-form-group label="Dispatch notes">
                  <b-form-textarea v-model="form.dispatch_notes" rows="3" />
                </b-form-group>
              </b-col>
            </b-row>
            <div class="mo-summary-actions">
              <b-button variant="light" :to="'/app/manual-orders/' + order.id">Cancel</b-button>
              <b-button type="submit" variant="primary" :disabled="submitting">
                <span v-if="submitting" class="spinner-border spinner-border-sm mr-2"></span>
                <i class="i-Truck"></i> Dispatch Order
              </b-button>
            </div>
          </b-form>
        </div>
      </b-col>

      <b-col lg="4" md="12">
        <div class="mo-card mo-summary-panel mb-30">
          <h3 class="mo-card-title">Order Summary</h3>
          <p class="mo-meta-row"><span>Customer</span><strong>{{ order.customer_name }}</strong></p>
          <p class="mo-meta-row"><span>Phone</span><strong>{{ order.customer_phone }}</strong></p>
          <p class="mo-meta-row"><span>Shipping Address</span></p>
          <p>{{ order.shipping_address }}</p>
          <p class="mo-meta-row"><span>Items</span><strong>{{ order.items.length }}</strong></p>
          <p class="mo-meta-row"><span>Grand Total</span><strong>{{ formatMoney(order.grand_total) }}</strong></p>
          <p class="mo-meta-row"><span>Due Amount</span><strong>{{ formatMoney(order.due_amount) }}</strong></p>
          <p class="mo-meta-row"><span>Warehouse</span><strong>{{ order.warehouse_name }}</strong></p>
        </div>
      </b-col>
    </b-row>

    <b-modal
      hide-footer
      id="mo-dispatch-success-modal"
      title="Order Dispatched"
      no-close-on-backdrop
      @hide="onSuccessModalHide"
    >
      <div class="text-center">
        <i class="i-Yes" style="font-size:40px;color:#15803d;"></i>
        <p class="mt-2">Dispatch <strong>{{ createdDispatch.dispatch_number }}</strong> created and the order status updated.</p>
      </div>
      <div class="mo-summary-actions">
        <b-button variant="outline-primary" block @click="downloadDispatchProof">
          <i class="i-File-ClipboardFileText"></i> Download Dispatch Proof PDF
        </b-button>
        <b-button variant="primary" block @click="goToOrder">
          View Order
        </b-button>
      </div>
    </b-modal>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import NProgress from "nprogress";

export default {
  metaInfo: { title: "Dispatch Order" },
  computed: {
    ...mapGetters(["currentUser"])
  },
  data() {
    return {
      isLoading: true,
      order: null,
      submitting: false,
      createdDispatch: {},
      form: {
        dispatch_date: this.today(),
        expected_delivery_date: "",
        courier_name: "",
        courier_service: "",
        tracking_number: "",
        parcel_count: 1,
        package_weight: "",
        shipping_charges: 0,
        cod_amount: 0,
        receiver_name: "",
        receiver_phone: "",
        dispatch_notes: ""
      }
    };
  },
  created() {
    this.fetchOrder();
  },
  methods: {
    today() {
      return new Date().toISOString().slice(0, 10);
    },
    fetchOrder() {
      NProgress.start();
      axios
        .get("manual_orders/" + this.$route.params.id)
        .then(response => {
          this.order = response.data.order;
          this.form.receiver_name = this.order.customer_name;
          this.form.receiver_phone = this.order.customer_phone;
          this.form.cod_amount = this.order.payment_status === "cod" ? this.order.due_amount : 0;
          if (!["confirmed", "ready_to_dispatch"].includes(this.order.order_status)) {
            this.order = null;
          }
        })
        .catch(() => {
          this.order = null;
        })
        .finally(() => {
          this.isLoading = false;
          NProgress.done();
        });
    },
    submitDispatch() {
      this.submitting = true;
      axios
        .post("manual_orders/" + this.order.id + "/dispatch", this.form)
        .then(response => {
          this.createdDispatch = response.data;
          this.$bvModal.show("mo-dispatch-success-modal");
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"))
        .finally(() => {
          this.submitting = false;
        });
    },
    downloadDispatchProof() {
      NProgress.start();
      axios
        .get("dispatches/" + this.createdDispatch.id + "/proof_pdf", { responseType: "blob" })
        .then(response => {
          const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement("a");
          link.href = blobUrl;
          link.setAttribute("download", "Dispatch-Proof-" + this.createdDispatch.dispatch_number + ".pdf");
          document.body.appendChild(link);
          link.click();
          link.remove();
        })
        .catch(() => this.makeToast("danger", "Unable to generate the dispatch proof PDF.", "Failed"))
        .finally(() => NProgress.done());
    },
    goToOrder() {
      this.$router.push("/app/manual-orders/" + this.order.id);
    },
    onSuccessModalHide() {
      this.goToOrder();
    },
    formatMoney(value) {
      return (this.currentUser && this.currentUser.currency ? this.currentUser.currency + " " : "") + Number(value || 0).toFixed(2);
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
.mo-page { background: #f8f7fb; }

.mo-card {
  background: #ffffff;
  border: 1px solid rgba(17, 24, 39, 0.08);
  border-radius: 8px;
  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.06);
  padding: 20px;
}

.mo-card-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 16px;
  color: #1f2937;
}

.mo-empty {
  text-align: center;
  padding: 40px;
  color: #6b7280;
}

.mo-empty i {
  display: block;
  font-size: 30px;
  margin-bottom: 8px;
}

.mo-summary-panel {
  position: sticky;
  top: 80px;
}

.mo-meta-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 6px;
}

.mo-summary-actions {
  display: grid;
  gap: 10px;
  margin-top: 16px;
}

@media (max-width: 991.98px) {
  .mo-summary-panel {
    position: static;
  }
}
</style>
