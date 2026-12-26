<template>
  <div class="main-content mo-page mo-print-page">
    <breadcumb page="Dispatch Proof" folder="Manual Orders" />

    <div v-if="isLoading" class="mo-loading"><div class="spinner spinner-primary"></div></div>

    <div v-else-if="!order || !dispatch" class="mo-empty"><i class="i-Truck"></i><p>Dispatch not found.</p></div>

    <div v-else>
      <div class="mo-print-actions no-print">
        <b-button variant="light" :to="'/app/manual-orders/' + order.id"><i class="i-Arrow-Left"></i> Back</b-button>
        <b-button variant="outline-primary" @click="printPage"><i class="i-Printer"></i> Print</b-button>
        <b-button variant="outline-primary" @click="downloadPdf"><i class="i-File-ClipboardFileText"></i> Download PDF</b-button>
        <b-button variant="outline-primary" @click="downloadImage"><i class="i-Picture"></i> Download Image</b-button>
      </div>

      <div id="mo-print-sheet" class="mo-print-sheet">
        <div class="mo-print-header">
          <img v-if="settings.logo" :src="'/images/' + settings.logo" class="mo-print-logo">
          <div class="mo-print-company">
            <strong>{{ settings.CompanyName }}</strong>
            <div>{{ settings.CompanyAdress }}</div>
          </div>
          <div class="mo-print-title">
            <h2>Dispatch Proof</h2>
            <div>{{ dispatch.dispatch_number }}</div>
            <div>Order: {{ order.order_number }}</div>
          </div>
        </div>

        <div class="mo-print-parties">
          <div>
            <h4>Deliver To</h4>
            <div>{{ order.customer_name }}</div>
            <div>{{ order.customer_phone }}</div>
            <div>{{ order.shipping_address }}</div>
          </div>
          <div>
            <h4>Courier Info</h4>
            <div>Courier: {{ dispatch.courier_name || '-' }}</div>
            <div>Service: {{ dispatch.courier_service || '-' }}</div>
            <div>Tracking #: {{ dispatch.tracking_number || '-' }}</div>
            <div v-if="dispatch.expected_delivery_date">Expected: {{ formatDate(dispatch.expected_delivery_date) }}</div>
          </div>
        </div>

        <div class="mo-print-chips">
          <span class="mo-chip">Parcels: {{ dispatch.parcel_count }}</span>
          <span v-if="dispatch.package_weight" class="mo-chip">Weight: {{ dispatch.package_weight }} kg</span>
          <span v-if="dispatch.cod_amount > 0" class="mo-chip">COD: {{ formatNumber(dispatch.cod_amount) }}</span>
        </div>

        <table class="mo-print-table">
          <thead>
            <tr><th>Product</th><th class="text-center">Qty</th></tr>
          </thead>
          <tbody>
            <tr v-for="item in order.items" :key="item.id">
              <td>{{ item.name }}</td>
              <td class="text-center">{{ formatNumber(item.quantity) }}</td>
            </tr>
            <tr class="mo-print-total-row">
              <td><strong>Total Quantity</strong></td>
              <td class="text-center"><strong>{{ formatNumber(totalQuantity) }}</strong></td>
            </tr>
          </tbody>
        </table>

        <div v-if="dispatch.dispatch_notes" class="mo-print-notes"><strong>Dispatch Notes:</strong> {{ dispatch.dispatch_notes }}</div>

        <div class="mo-print-certify">
          This slip certifies that the parcel(s) listed above were handed over for delivery.
        </div>

        <div class="mo-barcode-wrap" v-if="dispatch.tracking_number || order.order_number">
          <barcode :value="dispatch.tracking_number || order.order_number" format="CODE128" width="1" height="40" fontSize="12"></barcode>
        </div>

        <div class="mo-signature-row">
          <div class="mo-signature-box">Dispatched By<br>{{ currentUser.username }}</div>
          <div class="mo-signature-box">Courier Representative &amp; Signature</div>
          <div class="mo-stamp-box">Company Stamp</div>
        </div>
        <div class="mo-signature-row">
          <div class="mo-signature-box mo-signature-full">Customer / Receiver Signature</div>
        </div>

        <div class="mo-print-footer">Generated on {{ generatedAt }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import NProgress from "nprogress";
import VueBarcode from "vue-barcode";

export default {
  metaInfo: { title: "Dispatch Proof" },
  components: { barcode: VueBarcode },
  data() {
    return {
      isLoading: true,
      order: null,
      dispatch: null,
      settings: {},
      generatedAt: new Date().toISOString().slice(0, 16).replace("T", " ")
    };
  },
  computed: {
    ...mapGetters(["currentUser"]),
    totalQuantity() {
      if (!this.order) return 0;
      return this.order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    }
  },
  created() {
    this.fetchData();
  },
  methods: {
    fetchData() {
      NProgress.start();
      Promise.all([
        axios.get("manual_orders/" + this.$route.params.id),
        axios.get("manual_orders_print_bootstrap")
      ])
        .then(([orderRes, printRes]) => {
          this.order = orderRes.data.order;
          this.settings = printRes.data.settings || {};
          this.dispatch = (this.order.dispatches || []).find(d => "" + d.id === "" + this.$route.params.dispatchId) || null;
        })
        .catch(() => { this.order = null; })
        .finally(() => {
          this.isLoading = false;
          NProgress.done();
        });
    },
    printPage() {
      window.print();
    },
    downloadPdf() {
      NProgress.start();
      axios.get("dispatches/" + this.dispatch.id + "/proof_pdf", { responseType: "blob" })
        .then(response => {
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", "Dispatch-Proof-" + this.dispatch.dispatch_number + ".pdf");
          document.body.appendChild(link);
          link.click();
          link.remove();
        })
        .finally(() => NProgress.done());
    },
    downloadImage() {
      NProgress.start();
      import("html2canvas").then(({ default: html2canvas }) => {
        html2canvas(document.getElementById("mo-print-sheet"), { scale: 2, backgroundColor: "#ffffff" }).then(canvas => {
          const link = document.createElement("a");
          link.href = canvas.toDataURL("image/png");
          link.setAttribute("download", "Dispatch-Proof-" + this.dispatch.dispatch_number + ".png");
          document.body.appendChild(link);
          link.click();
          link.remove();
          NProgress.done();
        });
      });
    },
    formatDate(value) {
      return value ? ("" + value).slice(0, 10) : "-";
    },
    formatNumber(value) {
      return Number(value || 0).toFixed(2);
    }
  }
};
</script>

<style lang="scss">
.mo-print-page { background: #f1f0f5; }

.mo-print-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.mo-print-sheet {
  max-width: 820px;
  margin: 0 auto;
  background: #fff;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.08);
  font-size: 13px;
  color: #111827;
}

.mo-print-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid #eee;
  padding-bottom: 16px;
  margin-bottom: 16px;
  gap: 16px;
}

.mo-print-logo {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
}

.mo-print-company {
  flex: 1;
  font-size: 12px;
  color: #4b5563;
}

.mo-print-title {
  text-align: right;
}

.mo-print-title h2 {
  margin: 0;
  font-size: 18px;
  color: #6366f1;
}

.mo-print-parties {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 16px;
}

.mo-print-parties h4 {
  font-size: 12px;
  text-transform: uppercase;
  color: #6b7280;
  margin-bottom: 6px;
}

.mo-print-chips {
  margin-bottom: 16px;
}

.mo-chip {
  display: inline-block;
  background: #f3f4f6;
  border-radius: 4px;
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 700;
  margin-right: 8px;
}

.mo-print-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 16px;
}

.mo-print-table th {
  background: #f3f4f6;
  font-size: 11px;
  text-transform: uppercase;
  padding: 8px;
  text-align: left;
}

.mo-print-table td {
  padding: 8px;
  border-bottom: 1px solid #f1f1f1;
}

.mo-print-total-row td {
  border-top: 1px solid #ddd;
  border-bottom: 0;
}

.mo-print-notes {
  margin-bottom: 10px;
}

.mo-print-certify {
  font-style: italic;
  color: #4b5563;
  margin-bottom: 10px;
}

.mo-barcode-wrap {
  text-align: center;
  margin: 14px 0;
}

.mo-signature-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: 50px;
}

.mo-signature-box {
  flex: 1;
  border-top: 1px solid #333;
  padding-top: 6px;
  text-align: center;
  font-size: 11px;
  color: #555;
}

.mo-signature-full {
  flex: 1 1 100%;
}

.mo-stamp-box {
  flex: 1;
  min-height: 60px;
  border: 1.5px dashed #999;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 11px;
}

.mo-print-footer {
  margin-top: 24px;
  text-align: center;
  font-size: 11px;
  color: #9ca3af;
}

.mo-loading, .mo-empty {
  text-align: center;
  padding: 40px;
  color: #6b7280;
}

@media print {
  .no-print,
  #app .app-sidebar,
  #app .navbar,
  .breadcrumb-wrapper {
    display: none !important;
  }

  body * {
    visibility: hidden;
  }

  #mo-print-sheet,
  #mo-print-sheet * {
    visibility: visible;
  }

  #mo-print-sheet {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    box-shadow: none;
    margin: 0;
  }
}
</style>
