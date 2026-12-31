<template>
  <div class="main-content mo-page">
    <breadcumb page="Order Details" folder="Manual Orders" />

    <div v-if="isLoading" class="mo-loading">
      <div class="spinner spinner-primary"></div>
    </div>

    <div v-else-if="!order" class="mo-empty">
      <i class="i-Box-Full"></i>
      <p>Order not found or you do not have access to it.</p>
    </div>

    <div v-else class="mo-detail-shell">
      <div class="mo-card mo-detail-header mb-30">
        <div>
          <p class="mo-kicker">Order</p>
          <h2>{{ order.order_number }}</h2>
          <p class="mo-support">Placed on {{ formatDate(order.order_date) }} by {{ order.created_by }}</p>
        </div>
        <div class="mo-detail-actions">
          <b-button v-if="can('update') && ['draft','confirmed'].includes(order.order_status)" variant="outline-primary" :to="'/app/manual-orders/' + order.id + '/edit'">
            <i class="i-Edit"></i> Edit
          </b-button>
          <b-button v-if="can('confirm') && order.order_status === 'draft'" variant="primary" @click="confirmOrder">
            <i class="i-Check"></i> Confirm
          </b-button>
          <b-button v-if="can('update') && order.order_status === 'confirmed'" variant="outline-primary" @click="markReady">
            Mark Ready
          </b-button>
          <b-button v-if="can('dispatch') && ['confirmed','ready_to_dispatch'].includes(order.order_status)" variant="primary" :to="'/app/manual-orders/' + order.id + '/dispatch'">
            <i class="i-Truck"></i> Dispatch Order
          </b-button>
          <b-button v-if="can('mark_delivered') && order.order_status === 'dispatched'" variant="outline-primary" @click="markDelivered">
            Mark Delivered
          </b-button>
          <b-dropdown text="More" variant="light" right>
            <b-dropdown-item @click="downloadOrderSlip"><i class="i-File-ClipboardFileText mr-2"></i>Print Order Slip</b-dropdown-item>
            <b-dropdown-item @click="downloadPackingSlip"><i class="i-Box-Full mr-2"></i>Print Packing Slip</b-dropdown-item>
            <b-dropdown-item v-if="can('create')" @click="duplicateOrder"><i class="i-Files mr-2"></i>Duplicate Order</b-dropdown-item>
            <b-dropdown-item v-if="can('cancel') && !['cancelled','delivered','returned'].includes(order.order_status)" @click="cancelOrder"><i class="i-Close-Window mr-2"></i>Cancel Order</b-dropdown-item>
            <b-dropdown-item v-if="can('cancel') && ['dispatched','delivered'].includes(order.order_status)" @click="markReturned"><i class="i-Repeat mr-2"></i>Mark Returned</b-dropdown-item>
            <b-dropdown-item v-if="can('delete') && order.order_status === 'draft'" @click="deleteOrder"><i class="i-Close-Window mr-2"></i>Delete Draft</b-dropdown-item>
          </b-dropdown>
        </div>
      </div>

      <div v-if="!['cancelled','returned'].includes(order.order_status)" class="mo-card mb-30">
        <div class="mo-timeline">
          <div v-for="step in timelineSteps" :key="step.key" :class="['mo-timeline-step', { active: isStepActive(step.key), current: order.order_status === step.key }]">
            <span class="mo-timeline-dot"></span>
            <span class="mo-timeline-label">{{ step.label }}</span>
          </div>
        </div>
      </div>
      <div v-else class="mo-card mb-30 text-center">
        <span :class="['mo-badge', 'status-' + order.order_status]" style="font-size:14px;padding:8px 16px;">{{ label(order.order_status) }}</span>
      </div>

      <b-row>
        <b-col lg="8" md="12">
          <div class="mo-card mb-30">
            <h3 class="mo-card-title">Customer &amp; Shipping</h3>
            <b-row>
              <b-col md="6" sm="12">
                <p><strong>{{ order.customer_name }}</strong><br>{{ order.customer_phone }}<br><span v-if="order.client_email">{{ order.client_email }}</span></p>
              </b-col>
              <b-col md="6" sm="12">
                <p>{{ order.shipping_address }}<br>
                  <span v-if="order.city">{{ order.city }}</span><span v-if="order.area">, {{ order.area }}</span> <span v-if="order.postal_code">{{ order.postal_code }}</span>
                </p>
              </b-col>
            </b-row>
          </div>

          <div class="mo-card mb-30">
            <h3 class="mo-card-title">Items</h3>
            <div class="table-responsive">
              <table class="table mo-items-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th class="text-center">Qty</th>
                    <th class="text-right">Unit Price</th>
                    <th class="text-right">Discount</th>
                    <th class="text-right">Tax</th>
                    <th class="text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in order.items" :key="item.id">
                    <td>{{ item.name }}</td>
                    <td>{{ item.sku }}</td>
                    <td class="text-center">{{ formatNumber(item.quantity) }}</td>
                    <td class="text-right">{{ formatMoney(item.unit_price) }}</td>
                    <td class="text-right">{{ formatMoney(item.discount_amount) }}</td>
                    <td class="text-right">{{ formatMoney(item.tax_amount) }}</td>
                    <td class="text-right mo-line-total">{{ formatMoney(item.line_total) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="mo-card mb-30">
            <h3 class="mo-card-title">Dispatch Details</h3>
            <div v-if="!order.dispatches.length" class="mo-empty-inline">No dispatch has been created for this order yet.</div>
            <div v-for="dispatch in order.dispatches" :key="dispatch.id" class="mo-dispatch-block">
              <div class="mo-dispatch-head">
                <div>
                  <strong>{{ dispatch.dispatch_number }}</strong>
                  <span :class="['mo-badge', 'dispatch-' + dispatch.dispatch_status]">{{ label(dispatch.dispatch_status) }}</span>
                </div>
                <div class="mo-dispatch-actions">
                  <b-button v-if="can('update_dispatch')" size="sm" variant="light" @click="openDispatchUpdate(dispatch)"><i class="i-Edit"></i></b-button>
                  <b-button size="sm" variant="light" @click="downloadDispatchProof(dispatch)"><i class="i-File-ClipboardFileText"></i> Proof PDF</b-button>
                </div>
              </div>
              <b-row class="mo-dispatch-meta">
                <b-col md="3" sm="6"><small>Courier</small><div>{{ dispatch.courier_name || '-' }}</div></b-col>
                <b-col md="3" sm="6"><small>Tracking #</small><div>{{ dispatch.tracking_number || '-' }}</div></b-col>
                <b-col md="3" sm="6"><small>Parcels</small><div>{{ dispatch.parcel_count }}</div></b-col>
                <b-col md="3" sm="6"><small>COD Amount</small><div>{{ formatMoney(dispatch.cod_amount) }}</div></b-col>
              </b-row>

              <div class="mo-proofs">
                <h4>Dispatch Proofs</h4>
                <div v-if="!dispatch.proofs.length" class="text-muted">No proof uploaded yet.</div>
                <div class="mo-proof-list">
                  <div v-for="proof in dispatch.proofs" :key="proof.id" class="mo-proof-item">
                    <a :href="proof.proof_file" target="_blank" rel="noopener">
                      <i class="i-File-ClipboardFileText"></i> {{ label(proof.proof_type) }}
                    </a>
                    <button v-if="can('delete_proof')" type="button" class="mo-proof-remove" @click="deleteProof(proof)"><i class="i-Close-Window"></i></button>
                  </div>
                </div>
                <b-button v-if="can('upload_proof')" size="sm" variant="outline-primary" class="mt-2" @click="openProofModal(dispatch)">
                  <i class="i-Upload"></i> Upload Proof
                </b-button>
              </div>
            </div>
          </div>

          <div class="mo-card mb-30" v-if="order.order_notes || order.internal_notes">
            <h3 class="mo-card-title">Notes</h3>
            <p v-if="order.order_notes"><strong>Order Notes:</strong> {{ order.order_notes }}</p>
            <p v-if="order.internal_notes"><strong>Internal Notes:</strong> {{ order.internal_notes }}</p>
          </div>

          <div class="mo-card mb-30">
            <h3 class="mo-card-title">Activity History</h3>
            <ul class="mo-activity-list">
              <li v-for="activity in order.activities" :key="activity.id">
                <span class="mo-activity-dot"></span>
                <div>
                  <div>{{ activity.description }}</div>
                  <small>{{ activity.causer }} &middot; {{ formatDateTime(activity.created_at) }}</small>
                </div>
              </li>
            </ul>
          </div>
        </b-col>

        <b-col lg="4" md="12">
          <div class="mo-card mb-30">
            <h3 class="mo-card-title">Amount Summary</h3>
            <div class="mo-totals">
              <div class="mo-totals-row"><span>Subtotal</span><strong>{{ formatMoney(order.subtotal) }}</strong></div>
              <div class="mo-totals-row"><span>Discount</span><strong>-{{ formatMoney(order.discount_amount) }}</strong></div>
              <div class="mo-totals-row"><span>Tax</span><strong>{{ formatMoney(order.tax_amount) }}</strong></div>
              <div class="mo-totals-row"><span>Shipping</span><strong>{{ formatMoney(order.shipping_charges) }}</strong></div>
              <div class="mo-totals-row mo-grand-total"><span>Grand Total</span><strong>{{ formatMoney(order.grand_total) }}</strong></div>
              <div class="mo-totals-row"><span>Paid</span><strong>{{ formatMoney(order.paid_amount) }}</strong></div>
              <div class="mo-totals-row"><span>Due</span><strong>{{ formatMoney(order.due_amount) }}</strong></div>
            </div>
            <div class="mo-payment-status">
              <span :class="['mo-badge', 'payment-' + order.payment_status]">{{ label(order.payment_status) }}</span>
              <span v-if="order.payment_method" class="text-muted ml-2">via {{ label(order.payment_method) }}</span>
            </div>
            <b-button v-if="can('manage_payment')" variant="outline-primary" size="sm" block class="mt-3" @click="openPaymentModal">
              Update Payment
            </b-button>
          </div>

          <div class="mo-card mb-30">
            <h3 class="mo-card-title">Meta</h3>
            <p class="mo-meta-row"><span>Warehouse</span><strong>{{ order.warehouse_name }}</strong></p>
            <p class="mo-meta-row"><span>Created By</span><strong>{{ order.created_by }}</strong></p>
            <p class="mo-meta-row" v-if="order.updated_by"><span>Updated By</span><strong>{{ order.updated_by }}</strong></p>
            <p class="mo-meta-row" v-if="order.updated_at"><span>Last Updated</span><strong>{{ formatDateTime(order.updated_at) }}</strong></p>
          </div>
        </b-col>
      </b-row>
    </div>

    <!-- Payment modal -->
    <b-modal hide-footer id="mo-payment-modal" title="Update Payment">
      <b-form @submit.prevent="submitPayment">
        <b-form-group label="Paid amount">
          <b-form-input type="number" min="0" step="0.01" v-model.number="paymentForm.paid_amount" />
        </b-form-group>
        <b-form-group label="Payment method">
          <b-form-select v-model="paymentForm.payment_method" :options="paymentMethodOptions" />
        </b-form-group>
        <div class="modal-footer px-0 pb-0">
          <b-button variant="light" @click="$bvModal.hide('mo-payment-modal')">Cancel</b-button>
          <b-button type="submit" variant="primary" :disabled="savingPayment">Save</b-button>
        </div>
      </b-form>
    </b-modal>

    <!-- Dispatch update modal -->
    <b-modal hide-footer id="mo-dispatch-update-modal" title="Update Dispatch">
      <b-form @submit.prevent="submitDispatchUpdate" v-if="dispatchForm">
        <b-form-group label="Tracking number">
          <b-form-input v-model="dispatchForm.tracking_number" />
        </b-form-group>
        <b-form-group label="Dispatch status">
          <b-form-select v-model="dispatchForm.dispatch_status" :options="dispatchStatusOptions" />
        </b-form-group>
        <b-form-group label="Expected delivery date">
          <b-form-input type="date" v-model="dispatchForm.expected_delivery_date" />
        </b-form-group>
        <b-form-group label="Notes">
          <b-form-textarea v-model="dispatchForm.dispatch_notes" rows="2" />
        </b-form-group>
        <div class="modal-footer px-0 pb-0">
          <b-button variant="light" @click="$bvModal.hide('mo-dispatch-update-modal')">Cancel</b-button>
          <b-button type="submit" variant="primary" :disabled="savingDispatch">Save</b-button>
        </div>
      </b-form>
    </b-modal>

    <!-- Proof upload modal -->
    <b-modal hide-footer id="mo-proof-modal" title="Upload Dispatch Proof">
      <b-form @submit.prevent="submitProof" v-if="proofForm">
        <b-form-group label="Proof type">
          <b-form-select v-model="proofForm.proof_type" :options="proofTypeOptions" />
        </b-form-group>
        <b-form-group label="File (JPG, PNG, or PDF, max 5MB)">
          <b-form-file accept=".jpg,.jpeg,.png,.pdf" @change="onProofFileChange" />
        </b-form-group>
        <b-form-group label="Received by">
          <b-form-input v-model="proofForm.received_by" />
        </b-form-group>
        <b-form-group label="Notes">
          <b-form-textarea v-model="proofForm.proof_notes" rows="2" />
        </b-form-group>
        <div class="modal-footer px-0 pb-0">
          <b-button variant="light" @click="$bvModal.hide('mo-proof-modal')">Cancel</b-button>
          <b-button type="submit" variant="primary" :disabled="uploadingProof">Upload</b-button>
        </div>
      </b-form>
    </b-modal>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import NProgress from "nprogress";

export default {
  metaInfo: { title: "Order Details" },
  data() {
    return {
      isLoading: true,
      order: null,
      timelineSteps: [
        { key: "draft", label: "Draft" },
        { key: "confirmed", label: "Confirmed" },
        { key: "ready_to_dispatch", label: "Ready to Dispatch" },
        { key: "dispatched", label: "Dispatched" },
        { key: "delivered", label: "Delivered" }
      ],
      paymentForm: { paid_amount: 0, payment_method: "" },
      savingPayment: false,
      paymentMethodOptions: [
        { value: "", text: "Select method" },
        { value: "cash", text: "Cash" },
        { value: "card", text: "Card" },
        { value: "bank_transfer", text: "Bank transfer" },
        { value: "cod", text: "Cash on Delivery" },
        { value: "other", text: "Other" }
      ],
      dispatchForm: null,
      savingDispatch: false,
      dispatchStatusOptions: [
        { value: "pending", text: "Pending" },
        { value: "packed", text: "Packed" },
        { value: "handed_to_courier", text: "Handed to Courier" },
        { value: "in_transit", text: "In Transit" },
        { value: "delivered", text: "Delivered" },
        { value: "failed", text: "Failed" },
        { value: "returned", text: "Returned" }
      ],
      proofForm: null,
      proofFile: null,
      uploadingProof: false,
      proofTypeOptions: [
        { value: "courier_receipt", text: "Courier Receipt" },
        { value: "booking_slip", text: "Booking Slip" },
        { value: "parcel_image", text: "Parcel Image" },
        { value: "delivery_proof", text: "Delivery Proof" },
        { value: "customer_signature", text: "Customer Signature" },
        { value: "other", text: "Other" }
      ]
    };
  },
  computed: {
    ...mapGetters(["currentUserPermissions", "currentUser"])
  },
  watch: {
    // "Duplicate Order" opens the copy on this same page: load the order of the new address
    "$route.params.id"() {
      this.fetchOrder();
    }
  },
  created() {
    this.fetchOrder();
  },
  methods: {
    can(action) {
      return this.currentUserPermissions && this.currentUserPermissions.includes("manual_orders_" + this.permissionSuffix(action));
    },
    permissionSuffix(action) {
      const map = {
        create: "add",
        update: "edit",
        delete: "delete_draft",
        confirm: "confirm",
        dispatch: "dispatch",
        update_dispatch: "update_dispatch",
        mark_delivered: "mark_delivered",
        cancel: "cancel",
        manage_payment: "manage_payment",
        upload_proof: "upload_proof",
        delete_proof: "delete_proof"
      };
      return map[action] || action;
    },
    fetchOrder() {
      NProgress.start();
      axios
        .get("manual_orders/" + this.$route.params.id)
        .then(response => {
          this.order = response.data.order;
        })
        .catch(() => {
          this.order = null;
        })
        .finally(() => {
          this.isLoading = false;
          NProgress.done();
        });
    },
    isStepActive(stepKey) {
      const order = ["draft", "confirmed", "ready_to_dispatch", "dispatched", "delivered"];
      return order.indexOf(stepKey) <= order.indexOf(this.order.order_status);
    },
    confirmOrder() {
      this.$swal({
        title: "Confirm this order?",
        text: "Stock will be deducted from " + this.order.warehouse_name + ".",
        type: "warning",
        showCancelButton: true,
        confirmButtonText: "Confirm"
      }).then(result => {
        if (!result.value) return;
        axios.post("manual_orders/" + this.order.id + "/confirm")
          .then(() => { this.makeToast("success", "Order confirmed.", "Success"); this.fetchOrder(); })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
    },
    markReady() {
      axios.post("manual_orders/" + this.order.id + "/mark_ready")
        .then(() => { this.makeToast("success", "Order marked ready to dispatch.", "Success"); this.fetchOrder(); })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
    },
    markDelivered() {
      axios.post("manual_orders/" + this.order.id + "/mark_delivered")
        .then(() => { this.makeToast("success", "Order marked delivered.", "Success"); this.fetchOrder(); })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
    },
    duplicateOrder() {
      axios.post("manual_orders/" + this.order.id + "/duplicate")
        .then(response => {
          this.makeToast("success", "Duplicated as " + response.data.order_number + ".", "Success");
          this.$router.push("/app/manual-orders/" + response.data.id);
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
    },
    cancelOrder() {
      this.$swal({
        title: "Cancel this order?",
        text: "Stock will be restored if applicable.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Cancel Order"
      }).then(result => {
        if (!result.value) return;
        axios.post("manual_orders/" + this.order.id + "/cancel")
          .then(() => { this.makeToast("success", "Order cancelled.", "Success"); this.fetchOrder(); })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
    },
    markReturned() {
      this.$swal({
        title: "Mark this order as returned?",
        text: "Stock will be restored.",
        type: "warning",
        showCancelButton: true,
        confirmButtonText: "Mark Returned"
      }).then(result => {
        if (!result.value) return;
        axios.post("manual_orders/" + this.order.id + "/mark_returned")
          .then(() => { this.makeToast("success", "Order marked as returned.", "Success"); this.fetchOrder(); })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
    },
    deleteOrder() {
      this.$swal({
        title: "Delete this draft order?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Delete"
      }).then(result => {
        if (!result.value) return;
        axios.delete("manual_orders/" + this.order.id)
          .then(() => {
            this.makeToast("success", "Draft order deleted.", "Success");
            this.$router.push("/app/manual-orders");
          })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
    },
    openPaymentModal() {
      this.paymentForm = { paid_amount: this.order.paid_amount, payment_method: this.order.payment_method || "" };
      this.$bvModal.show("mo-payment-modal");
    },
    submitPayment() {
      this.savingPayment = true;
      axios.put("manual_orders/" + this.order.id + "/payment", this.paymentForm)
        .then(() => {
          this.makeToast("success", "Payment updated.", "Success");
          this.$bvModal.hide("mo-payment-modal");
          this.fetchOrder();
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"))
        .finally(() => { this.savingPayment = false; });
    },
    openDispatchUpdate(dispatch) {
      this.dispatchForm = Object.assign({}, dispatch);
      this.$bvModal.show("mo-dispatch-update-modal");
    },
    submitDispatchUpdate() {
      this.savingDispatch = true;
      axios.put("dispatches/" + this.dispatchForm.id, this.dispatchForm)
        .then(() => {
          this.makeToast("success", "Dispatch updated.", "Success");
          this.$bvModal.hide("mo-dispatch-update-modal");
          this.fetchOrder();
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"))
        .finally(() => { this.savingDispatch = false; });
    },
    openProofModal(dispatch) {
      this.proofForm = { dispatch_id: dispatch.id, proof_type: "courier_receipt", received_by: "", proof_notes: "" };
      this.proofFile = null;
      this.$bvModal.show("mo-proof-modal");
    },
    onProofFileChange(event) {
      this.proofFile = event.target.files && event.target.files.length ? event.target.files[0] : null;
    },
    submitProof() {
      if (!this.proofFile) {
        this.makeToast("danger", "Please choose a file to upload.", "Failed");
        return;
      }
      this.uploadingProof = true;
      const data = new FormData();
      data.append("proof_type", this.proofForm.proof_type);
      data.append("received_by", this.proofForm.received_by || "");
      data.append("proof_notes", this.proofForm.proof_notes || "");
      data.append("proof_file", this.proofFile);

      axios.post("dispatches/" + this.proofForm.dispatch_id + "/proofs", data)
        .then(() => {
          this.makeToast("success", "Proof uploaded.", "Success");
          this.$bvModal.hide("mo-proof-modal");
          this.fetchOrder();
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"))
        .finally(() => { this.uploadingProof = false; });
    },
    deleteProof(proof) {
      this.$swal({
        title: "Delete this proof attachment?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Delete"
      }).then(result => {
        if (!result.value) return;
        axios.delete("dispatch_proofs/" + proof.id)
          .then(() => { this.makeToast("success", "Proof deleted.", "Success"); this.fetchOrder(); })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
    },
    downloadOrderSlip() {
      this.downloadPdf("manual_orders/" + this.order.id + "/order_slip_pdf", "Order-" + this.order.order_number + ".pdf");
    },
    downloadPackingSlip() {
      this.downloadPdf("manual_orders/" + this.order.id + "/packing_slip_pdf", "Packing-Slip-" + this.order.order_number + ".pdf");
    },
    downloadDispatchProof(dispatch) {
      this.downloadPdf("dispatches/" + dispatch.id + "/proof_pdf", "Dispatch-Proof-" + dispatch.dispatch_number + ".pdf");
    },
    downloadPdf(url, filename) {
      NProgress.start();
      axios.get(url, { responseType: "blob" })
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
      return ("" + value).split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    },
    formatDate(value) {
      return value ? ("" + value).slice(0, 10) : "-";
    },
    formatDateTime(value) {
      return value ? ("" + value).slice(0, 16).replace("T", " ") : "-";
    },
    formatNumber(value) {
      return Number(value || 0).toFixed(2);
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

.mo-kicker { margin: 0; color: #6b7280; font-size: 13px; }
.mo-support { margin: 0; color: #6b7280; font-size: 13px; }

.mo-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.mo-detail-header h2 { margin: 0; }

.mo-detail-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.mo-empty, .mo-empty-inline {
  text-align: center;
  padding: 30px;
  color: #6b7280;
}

.mo-empty i {
  display: block;
  font-size: 30px;
  margin-bottom: 8px;
  color: #111827;
}

.mo-timeline {
  display: flex;
  justify-content: space-between;
  position: relative;
}

.mo-timeline-step {
  flex: 1;
  text-align: center;
  position: relative;
  color: #9ca3af;
}

.mo-timeline-step:not(:last-child)::after {
  content: "";
  position: absolute;
  top: 6px;
  left: 55%;
  right: -45%;
  height: 2px;
  background: #e5e7eb;
}

.mo-timeline-step.active:not(:last-child)::after {
  background: #6366f1;
}

.mo-timeline-dot {
  display: block;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #e5e7eb;
  margin: 0 auto 8px;
  position: relative;
  z-index: 2;
}

.mo-timeline-step.active .mo-timeline-dot {
  background: #6366f1;
}

.mo-timeline-step.current {
  color: #111827;
  font-weight: 700;
}

.mo-timeline-label {
  font-size: 12px;
}

.mo-items-table { min-width: 640px; }
.mo-items-table th { font-size: 11px; text-transform: uppercase; color: #6b7280; }
.mo-line-total { font-weight: 700; }

.mo-dispatch-block {
  border: 1px solid #ece9f4;
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 14px;
}

.mo-dispatch-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  gap: 8px;
  flex-wrap: wrap;
}

.mo-dispatch-actions { display: flex; gap: 6px; }
.mo-dispatch-meta small { display: block; color: #6b7280; font-size: 11px; text-transform: uppercase; }
.mo-dispatch-meta { margin-bottom: 10px; }

.mo-proofs h4 { font-size: 13px; font-weight: 700; margin-bottom: 8px; }

.mo-proof-list { display: flex; flex-wrap: wrap; gap: 8px; }

.mo-proof-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #f3f4f6;
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 12px;
}

.mo-proof-remove {
  border: 0;
  background: transparent;
  color: #b91c1c;
  cursor: pointer;
}

.mo-activity-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.mo-activity-list li {
  display: flex;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px dashed #eee;
  font-size: 13px;
}

.mo-activity-list li:last-child { border-bottom: 0; }

.mo-activity-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #6366f1;
  margin-top: 6px;
  flex-shrink: 0;
}

.mo-totals-row {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  font-size: 13px;
  color: #4b5563;
}

.mo-grand-total {
  font-size: 16px;
  color: #111827;
  border-top: 1px solid #e5e7eb;
  margin-top: 4px;
  padding-top: 8px;
}

.mo-payment-status { margin-top: 10px; }

.mo-meta-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 6px;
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

@media (max-width: 575.98px) {
  .mo-detail-header {
    flex-direction: column;
    align-items: stretch;
  }

  .mo-timeline {
    flex-direction: column;
    gap: 12px;
  }

  .mo-timeline-step:not(:last-child)::after {
    display: none;
  }
}
</style>
