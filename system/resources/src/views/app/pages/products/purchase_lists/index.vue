<template>
  <div class="main-content ppl-page">
    <breadcumb page="New Product Purchase List" folder="Products" />

    <div v-if="currentUserPermissions && currentUserPermissions.includes('product_purchase_lists_view')" class="ppl-shell">
      <div class="ppl-toolbar">
        <div>
          <p class="ppl-kicker">Products</p>
          <h2>New Product Purchase List</h2>
          <p class="ppl-support">Prepare daily supplier requirement lists without changing stock or purchases.</p>
        </div>
        <b-button v-if="can('create')" variant="primary" to="/app/products/purchase-lists/create">
          <i class="i-Add"></i>
          Create List
        </b-button>
      </div>

      <div class="ppl-card">
        <div class="ppl-filter-row">
          <div class="ppl-search-wrap">
            <i class="i-Magnifi-Glass1"></i>
            <b-form-input
              v-model="search"
              placeholder="Search list number, supplier, product or notes"
              @input="debouncedFetch"
            />
            <button v-if="search" type="button" class="ppl-clear-search" @click="clearSearch">
              <i class="i-Close-Window"></i>
            </button>
          </div>
        </div>

        <div v-if="loading" class="ppl-loading">
          <div class="spinner spinner-primary"></div>
        </div>

        <div v-else-if="lists.length === 0" class="ppl-empty">
          <i class="i-Box-Full"></i>
          <p>No product purchase lists found.</p>
        </div>

        <div v-else class="table-responsive">
          <table class="table ppl-table">
            <thead>
              <tr>
                <th>List Number</th>
                <th>Date</th>
                <th>Supplier</th>
                <th class="text-center">Products</th>
                <th class="text-right">Quantity</th>
                <th>Created By</th>
                <th>Notes</th>
                <th class="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="list in lists" :key="list.id">
                <td>
                  <router-link :to="'/app/products/purchase-lists/' + list.id" class="ppl-link">
                    {{ list.list_number }}
                  </router-link>
                </td>
                <td>{{ formatDate(list.list_date) }}</td>
                <td>{{ list.supplier || '-' }}</td>
                <td class="text-center">{{ list.total_products }}</td>
                <td class="text-right">{{ formatNumber(list.total_quantity) }}</td>
                <td>{{ list.created_by }}</td>
                <td class="ppl-notes-cell">{{ list.notes }}</td>
                <td class="text-center">
                  <b-dropdown size="sm" variant="link" class="ppl-action-menu" no-caret right>
                    <template v-slot:button-content>
                      <i class="i-Gear"></i>
                    </template>
                    <b-dropdown-item :to="'/app/products/purchase-lists/' + list.id">
                      <i class="i-Eye mr-2"></i> View
                    </b-dropdown-item>
                    <b-dropdown-item v-if="can('update')" :to="'/app/products/purchase-lists/' + list.id + '/edit'">
                      <i class="i-Edit mr-2"></i> Edit
                    </b-dropdown-item>
                    <b-dropdown-item v-if="can('create')" @click="duplicateList(list)">
                      <i class="i-Files mr-2"></i> Duplicate
                    </b-dropdown-item>
                    <b-dropdown-item @click="printList(list)">
                      <i class="i-File-ClipboardFileText mr-2"></i> Print
                    </b-dropdown-item>
                    <b-dropdown-item v-if="can('print_download')" @click="downloadList(list)">
                      <i class="i-Download mr-2"></i> Download PDF
                    </b-dropdown-item>
                    <b-dropdown-item v-if="can('delete')" @click="deleteList(list)">
                      <i class="i-Close-Window mr-2"></i> Delete
                    </b-dropdown-item>
                  </b-dropdown>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="!loading && totalRows > 0" class="ppl-pagination-wrap">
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
import NotAuthorize from "../../NotAuthorize";

export default {
  metaInfo: {
    title: "New Product Purchase List"
  },
  components: { NotAuthorize },
  data() {
    return {
      lists: [],
      permissions: {},
      totalRows: 0,
      currentPage: 1,
      perPage: 10,
      search: "",
      loading: false,
      searchTimer: null
    };
  },
  computed: {
    ...mapGetters(["currentUserPermissions"])
  },
  created() {
    if (this.currentUserPermissions && this.currentUserPermissions.includes("product_purchase_lists_view")) {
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
        .get("product_purchase_lists_bootstrap")
        .then(response => {
          this.permissions = response.data.permissions || {};
          this.fetchLists(1);
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"))
        .finally(() => NProgress.done());
    },
    debouncedFetch() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.fetchLists(1), 350);
    },
    clearSearch() {
      this.search = "";
      this.fetchLists(1);
    },
    fetchLists(page) {
      this.currentPage = page || this.currentPage;
      this.loading = true;
      axios
        .get("product_purchase_lists", {
          params: {
            page: this.currentPage,
            limit: this.perPage,
            SortField: "id",
            SortType: "desc",
            search: this.search
          }
        })
        .then(response => {
          this.lists = response.data.lists || [];
          this.totalRows = response.data.totalRows || 0;
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"))
        .finally(() => {
          this.loading = false;
        });
    },
    onPageChange(page) {
      this.fetchLists(page);
    },
    duplicateList(list) {
      axios
        .post("product_purchase_lists/" + list.id + "/duplicate")
        .then(response => {
          const duplicated = response.data.list;
          this.makeToast("success", "Duplicated as " + duplicated.list_number + ".", "Success");
          this.$router.push("/app/products/purchase-lists/" + duplicated.id + "/edit");
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
    },
    printList(list) {
      window.open("/product_purchase_lists/" + list.id + "/print", "_blank", "noopener");
    },
    downloadList(list) {
      this.downloadPdf("product_purchase_lists/" + list.id + "/pdf", "Product-Purchase-List-" + list.list_number + ".pdf");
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
    deleteList(list) {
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
          .delete("product_purchase_lists/" + list.id)
          .then(() => {
            this.makeToast("success", "Product purchase list deleted.", "Success");
            this.fetchLists(this.currentPage);
          })
          .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"));
      });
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
.ppl-page .ppl-shell {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.ppl-toolbar {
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

.ppl-toolbar h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
}

.ppl-support {
  margin: 4px 0 0;
  color: #6b7280;
}

.ppl-card {
  background: #fff;
  border: 1px solid #e8e8ef;
  border-radius: 8px;
  padding: 18px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.ppl-filter-row {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 14px;
}

.ppl-search-wrap {
  position: relative;
  width: min(100%, 420px);
}

.ppl-search-wrap > i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #8a8297;
  z-index: 2;
}

.ppl-search-wrap input {
  padding-left: 38px;
  padding-right: 38px;
  border-radius: 8px;
  border-color: #ddd7e8;
}

.ppl-search-wrap input:focus {
  border-color: #663399;
  box-shadow: 0 0 0 3px rgba(102, 51, 153, 0.12);
}

.ppl-clear-search {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  border: 0;
  background: transparent;
  color: #8a8297;
}

.ppl-loading,
.ppl-empty {
  min-height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #6b7280;
}

.ppl-empty i {
  font-size: 34px;
  margin-bottom: 10px;
  color: #b5aec4;
}

.ppl-table th {
  white-space: nowrap;
  color: #4b5563;
  font-weight: 700;
  border-top: 0;
}

.ppl-table td {
  vertical-align: middle;
}

.ppl-link {
  font-weight: 700;
  color: #663399;
}

.ppl-notes-cell {
  max-width: 280px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ppl-action-menu .btn {
  color: #663399;
}

.ppl-pagination-wrap {
  padding-top: 12px;
}

@media (max-width: 767px) {
  .ppl-toolbar {
    flex-direction: column;
  }

  .ppl-toolbar .btn {
    width: 100%;
  }

  .ppl-filter-row {
    justify-content: stretch;
  }

  .ppl-search-wrap {
    width: 100%;
  }
}
</style>
