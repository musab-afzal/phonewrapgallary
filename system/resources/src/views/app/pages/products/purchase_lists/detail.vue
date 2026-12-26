<template>
  <div class="main-content ppl-page ppl-detail-page">
    <breadcumb page="Product Purchase List Details" folder="Products" />

    <div v-if="!currentUserPermissions || !currentUserPermissions.includes('product_purchase_lists_view')">
      <not-authorize />
    </div>

    <div v-else-if="isLoading" class="ppl-loading">
      <div class="spinner spinner-primary"></div>
    </div>

    <div v-else-if="!list" class="ppl-empty">
      <i class="i-Box-Full"></i>
      <p>Product purchase list not found.</p>
    </div>

    <div v-else class="ppl-print-surface">
      <div class="ppl-detail-header ppl-card mb-30">
        <div>
          <p class="ppl-kicker">New Product Purchase List</p>
          <h2>{{ list.list_number }}</h2>
          <p class="ppl-support">{{ formatDate(list.list_date) }} <span v-if="list.title">- {{ list.title }}</span></p>
        </div>
        <div class="ppl-detail-actions ppl-no-print">
          <b-button v-if="can('update')" variant="outline-primary" :to="'/app/products/purchase-lists/' + list.id + '/edit'">
            <i class="i-Edit"></i> Edit
          </b-button>
          <b-button v-if="can('create')" variant="light" @click="duplicateList">
            <i class="i-Files"></i> Duplicate
          </b-button>
          <b-button variant="light" @click="printList">
            <i class="i-File-ClipboardFileText"></i> Print List
          </b-button>
          <b-button v-if="can('print_download')" variant="primary" @click="downloadList">
            <i class="i-Download"></i> Download PDF
          </b-button>
          <b-button v-if="can('delete')" variant="outline-danger" @click="deleteList">
            <i class="i-Close-Window"></i> Delete
          </b-button>
        </div>
      </div>

      <b-row>
        <b-col lg="8" md="12">
          <div class="ppl-card mb-30">
            <h3 class="ppl-card-title">Product Items</h3>
            <div class="table-responsive">
              <table class="table ppl-items-table">
                <thead>
                  <tr>
                    <th>Sr</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Colour</th>
                    <th class="text-right">Quantity</th>
                    <th>Item Notes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in list.items" :key="item.id || item.serial">
                    <td>{{ item.serial }}</td>
                    <td>{{ item.product_name }}</td>
                    <td>{{ item.category_name || '-' }}</td>
                    <td>{{ item.color_name || '-' }}</td>
                    <td class="text-right">{{ formatNumber(item.quantity) }}</td>
                    <td>{{ item.notes || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="ppl-card mb-30">
            <h3 class="ppl-card-title">Additional Note</h3>
            <p class="mb-0">{{ list.notes }}</p>
          </div>

          <div class="ppl-card ppl-signature-card mb-30">
            <div>
              <span>Prepared By</span>
              <strong>{{ list.created_by }}</strong>
            </div>
            <div>
              <span>Supplier Signature</span>
              <strong>&nbsp;</strong>
            </div>
          </div>
        </b-col>

        <b-col lg="4" md="12">
          <div class="ppl-card mb-30">
            <h3 class="ppl-card-title">List Details</h3>
            <p class="ppl-meta-row"><span>List Number</span><strong>{{ list.list_number }}</strong></p>
            <p class="ppl-meta-row"><span>Date</span><strong>{{ formatDate(list.list_date) }}</strong></p>
            <p class="ppl-meta-row"><span>Supplier</span><strong>{{ list.supplier ? list.supplier.name : '-' }}</strong></p>
            <p class="ppl-meta-row"><span>Total Products</span><strong>{{ list.total_products }}</strong></p>
            <p class="ppl-meta-row"><span>Total Quantity</span><strong>{{ formatNumber(list.total_quantity) }}</strong></p>
            <p class="ppl-meta-row"><span>Created By</span><strong>{{ list.created_by }}</strong></p>
          </div>

          <div class="ppl-card mb-30" v-if="list.supplier">
            <h3 class="ppl-card-title">Supplier Contact</h3>
            <p class="mb-1"><strong>{{ list.supplier.name }}</strong></p>
            <p class="mb-1" v-if="list.supplier.phone">{{ list.supplier.phone }}</p>
            <p class="mb-1" v-if="list.supplier.email">{{ list.supplier.email }}</p>
            <p class="mb-0" v-if="list.supplier.adresse">{{ list.supplier.adresse }}</p>
          </div>
        </b-col>
      </b-row>
    </div>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import NProgress from "nprogress";
import NotAuthorize from "../../NotAuthorize";

export default {
  metaInfo: {
    title: "Product Purchase List Details"
  },
  components: { NotAuthorize },
  data() {
    return {
      isLoading: true,
      list: null,
      permissions: {}
    };
  },
  computed: {
    ...mapGetters(["currentUserPermissions"]),
  },
  created() {
    if (this.currentUserPermissions && this.currentUserPermissions.includes("product_purchase_lists_view")) {
      this.fetchList();
    } else {
      this.isLoading = false;
    }
  },
  methods: {
    can(action) {
      return !!this.permissions[action];
    },
    fetchList() {
      NProgress.start();
      axios
        .get("product_purchase_lists/" + this.$route.params.id)
        .then(response => {
          this.list = response.data.list;
          this.permissions = response.data.permissions || {};
          if (this.$route.query.print === "1") {
            this.$nextTick(() => setTimeout(() => window.print(), 300));
          }
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"))
        .finally(() => {
          this.isLoading = false;
          NProgress.done();
        });
    },
    duplicateList() {
      axios
        .post("product_purchase_lists/" + this.list.id + "/duplicate")
        .then(response => {
          const duplicated = response.data.list;
          this.makeToast("success", "Duplicated as " + duplicated.list_number + ".", "Success");
          this.$router.push("/app/products/purchase-lists/" + duplicated.id + "/edit");
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
    },
    deleteList() {
      this.$swal({
        title: "Delete this list?",
        text: "This action cannot be undone.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Delete"
      }).then(result => {
        if (!result.value) {
          return;
        }

        axios
          .delete("product_purchase_lists/" + this.list.id)
          .then(() => {
            this.makeToast("success", "Product purchase list deleted.", "Success");
            this.$router.push("/app/products/purchase-lists");
          })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
    },
    printList() {
      window.open("/product_purchase_lists/" + this.list.id + "/print", "_blank", "noopener");
    },
    downloadList() {
      this.downloadPdf("product_purchase_lists/" + this.list.id + "/pdf", "Product-Purchase-List-" + this.list.list_number + ".pdf");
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
          window.URL.revokeObjectURL(blobUrl);
        })
        .catch(() => this.makeToast("danger", "Unable to generate the PDF.", "Failed"))
        .finally(() => NProgress.done());
    },
    formatDate(value) {
      return value || "-";
    },
    formatNumber(value) {
      return Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    },
    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, { title: title, variant: variant, solid: true });
    },
    errorMessage(error) {
      if (error.response && error.response.data && error.response.data.message) {
        return error.response.data.message;
      }
      return "Unable to complete the request.";
    }
  }
};
</script>

<style>
.ppl-page .ppl-loading,
.ppl-page .ppl-empty {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #6b7280;
}

.ppl-card {
  background: #fff;
  border: 1px solid #e8e8ef;
  border-radius: 8px;
  padding: 18px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.ppl-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.ppl-kicker {
  margin: 0 0 4px;
  color: #663399;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 11px;
}

.ppl-detail-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
}

.ppl-support {
  margin: 4px 0 0;
  color: #6b7280;
}

.ppl-detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.ppl-card-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 700;
  color: #2f243d;
}

.ppl-items-table th {
  white-space: nowrap;
  color: #4b5563;
  border-top: 0;
}

.ppl-items-table td {
  vertical-align: middle;
}

.ppl-meta-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #eeeaf4;
}

.ppl-meta-row span {
  color: #6b7280;
}

.ppl-signature-card {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  padding-top: 62px;
}

.ppl-signature-card span {
  display: block;
  border-top: 1px solid #4b5563;
  padding-top: 8px;
  color: #6b7280;
}

@media (max-width: 767px) {
  .ppl-detail-header,
  .ppl-detail-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .ppl-detail-actions .btn {
    width: 100%;
  }

  .ppl-signature-card {
    grid-template-columns: 1fr;
  }
}

@media print {
  body {
    background: #fff !important;
  }

  .side-content-wrap,
  .main-header,
  .breadcrumb,
  .ppl-no-print,
  .footer_wrap,
  footer {
    display: none !important;
  }

  .main-content {
    margin: 0 !important;
    padding: 0 !important;
  }

  .ppl-card {
    border: 0;
    box-shadow: none;
    padding: 10px 0;
  }

  .ppl-print-surface {
    color: #111827;
    font-size: 12px;
  }

  .ppl-detail-header h2 {
    font-size: 22px;
  }

  .ppl-items-table th,
  .ppl-items-table td {
    border: 1px solid #d1d5db !important;
  }
}
</style>
