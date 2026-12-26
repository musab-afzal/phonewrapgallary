<template>
  <div class="main-content mo-page mo-print-page">
    <breadcumb page="Packing Slip" folder="Manual Orders" />

    <div v-if="isLoading" class="mo-loading"><div class="spinner spinner-primary"></div></div>

    <div v-else-if="!order" class="mo-empty"><i class="i-Box-Full"></i><p>Order not found.</p></div>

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
            <div>{{ order.warehouse_name }} Warehouse</div>
          </div>
          <div class="mo-print-title">
            <h2>Packing Slip</h2>
            <div>Order: {{ order.order_number }}</div>
            <div>PS-{{ order.order_number }}</div>
          </div>
        </div>

        <div class="mo-print-parties">
          <div>
            <h4>Ship To</h4>
            <div>{{ order.customer_name }}</div>
            <div>{{ order.customer_phone }}</div>
            <div>{{ order.shipping_address }}</div>
          </div>
          <div>
            <h4>Packing Info</h4>
            <div>Parcel Count: ____________</div>
            <div>Packed By: ____________</div>
            <div>Packed Date: ____________</div>
          </div>
        </div>

        <table class="mo-print-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th class="text-center">Qty Ordered</th>
              <th class="text-center">Qty Packed</th>
              <th class="text-center">Packed</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in order.items" :key="item.id">
              <td>{{ item.name }}</td>
              <td>{{ item.sku }}</td>
              <td class="text-center">{{ formatNumber(item.quantity) }}</td>
              <td class="text-center">_______</td>
              <td class="text-center"><span class="mo-print-checkbox"></span></td>
            </tr>
          </tbody>
        </table>

        <div class="mo-print-notes"><strong>Packing Notes:</strong>
          <div class="mo-print-notes-box"></div>
        </div>

        <div class="mo-signature-row">
          <div class="mo-signature-box">Packed By / Date</div>
          <div class="mo-signature-box">Checked By / Date</div>
          <div class="mo-signature-box">Customer Signature</div>
        </div>

        <div class="mo-print-footer">
          Generated on {{ generatedAt }} &middot; Prices are intentionally hidden on the packing slip.
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import NProgress from "nprogress";

export default {
  metaInfo: { title: "Packing Slip" },
  data() {
    return {
      isLoading: true,
      order: null,
      settings: {},
      generatedAt: new Date().toISOString().slice(0, 16).replace("T", " ")
    };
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
      axios.get("manual_orders/" + this.order.id + "/packing_slip_pdf", { responseType: "blob" })
        .then(response => {
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", "Packing-Slip-" + this.order.order_number + ".pdf");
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
          link.setAttribute("download", "Packing-Slip-" + this.order.order_number + ".png");
          document.body.appendChild(link);
          link.click();
          link.remove();
          NProgress.done();
        });
      });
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
  margin-bottom: 20px;
}

.mo-print-parties h4 {
  font-size: 12px;
  text-transform: uppercase;
  color: #6b7280;
  margin-bottom: 6px;
}

.mo-print-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 20px;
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

.mo-print-checkbox {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 1.5px solid #333;
}

.mo-print-notes {
  margin-top: 16px;
}

.mo-print-notes-box {
  min-height: 60px;
  border: 1px solid #eee;
  border-radius: 6px;
  margin-top: 6px;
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
