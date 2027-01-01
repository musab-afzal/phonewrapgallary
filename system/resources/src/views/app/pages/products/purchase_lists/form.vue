<template>
  <div class="main-content ppl-page">
    <breadcumb :page="pageTitle" folder="Products" />

    <div v-if="!isAuthorized">
      <not-authorize />
    </div>

    <div v-else-if="isLoading" class="ppl-loading">
      <div class="spinner spinner-primary"></div>
    </div>

    <b-row v-else class="ppl-form-shell">
      <b-col lg="8" md="12">
        <div class="ppl-card mb-30">
          <h3 class="ppl-card-title">List Details</h3>
          <b-row>
            <b-col md="4" sm="12">
              <b-form-group label="List date *">
                <b-form-input v-model="list.list_date" type="date" :state="fieldState('list_date')" />
              </b-form-group>
            </b-col>
            <b-col md="4" sm="12">
              <b-form-group label="Supplier">
                <v-select
                  v-model="list.provider_id"
                  :reduce="supplier => supplier.value"
                  :options="supplierOptions"
                  placeholder="Optional supplier"
                />
              </b-form-group>
            </b-col>
            <b-col md="4" sm="12">
              <b-form-group label="Title / reference">
                <b-form-input v-model="list.title" placeholder="Optional reference" />
              </b-form-group>
            </b-col>
            <b-col cols="12">
              <b-form-group label="Additional note *">
                <b-form-textarea v-model="list.notes" rows="3" :state="fieldState('notes')" />
              </b-form-group>
            </b-col>
          </b-row>
        </div>

        <div class="ppl-card mb-30">
          <div class="ppl-card-head">
            <h3 class="ppl-card-title">Products</h3>
            <span class="ppl-count-chip">{{ items.length }} products</span>
          </div>

          <b-row class="ppl-entry-row">
            <b-col lg="3" md="6" sm="12">
              <b-form-group label="Product name *">
                <div class="ppl-autocomplete">
                  <b-form-input
                    ref="productNameInput"
                    v-model="productForm.product_name"
                    placeholder="Type product name, SKU or code"
                    autocomplete="off"
                    :state="productNameState"
                    @input="onProductNameInput"
                    @focus="suggestionsFocused = true"
                    @blur="handleSuggestionBlur"
                  />
                  <span v-if="suggestionsLoading" class="ppl-mini-spinner"></span>
                  <ul v-if="suggestionsFocused && suggestions.length" class="ppl-suggestions">
                    <li v-for="suggestion in suggestions" :key="suggestion.id + '-' + (suggestion.product_variant_id || 0)" @mousedown.prevent="selectSuggestion(suggestion)">
                      <strong>{{ suggestion.name }}</strong>
                      <small>{{ suggestion.code }}<template v-if="suggestion.category"> - {{ suggestion.category }}</template></small>
                    </li>
                  </ul>
                </div>
              </b-form-group>
            </b-col>
            <b-col lg="2" md="3" sm="6">
              <b-form-group label="Category">
                <b-form-input v-model="productForm.category_name" placeholder="Optional" />
              </b-form-group>
            </b-col>
            <b-col lg="2" md="3" sm="6">
              <b-form-group label="Quantity *">
                <b-form-input v-model.number="productForm.quantity" type="number" min="0.01" step="0.01" :state="quantityState" />
              </b-form-group>
            </b-col>
            <b-col lg="2" md="3" sm="6">
              <b-form-group label="Colour">
                <b-form-input v-model="productForm.color_name" placeholder="Optional" />
              </b-form-group>
            </b-col>
            <b-col lg="2" md="9" sm="12">
              <b-form-group label="Item note">
                <b-form-input v-model="productForm.notes" placeholder="Optional" />
              </b-form-group>
            </b-col>
            <b-col lg="1" md="3" sm="12" class="ppl-add-col">
              <b-button variant="primary" block @click="addOrUpdateItem">
                {{ editingIndex === null ? "Add" : "Update" }}
              </b-button>
            </b-col>
          </b-row>

          <div class="table-responsive">
            <table class="table ppl-items-table">
              <thead>
                <tr>
                  <th>Sr</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Colour</th>
                  <th class="text-center">Quantity</th>
                  <th>Item Note</th>
                  <th class="text-center">Order</th>
                  <th class="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="items.length === 0">
                  <td colspan="8" class="ppl-empty-row">No products added yet.</td>
                </tr>
                <tr v-for="(item, index) in items" :key="'item-' + index">
                  <td>{{ index + 1 }}</td>
                  <td>
                    <b-form-input v-model="item.product_name" />
                  </td>
                  <td>
                    <b-form-input v-model="item.category_name" />
                  </td>
                  <td>
                    <b-form-input v-model="item.color_name" />
                  </td>
                  <td>
                    <b-form-input v-model.number="item.quantity" type="number" min="0.01" step="0.01" class="ppl-qty-input" />
                  </td>
                  <td>
                    <b-form-input v-model="item.notes" />
                  </td>
                  <td class="text-center">
                    <b-button-group size="sm">
                      <b-button variant="light" :disabled="index === 0" @click="moveItem(index, -1)"><i class="i-Up"></i></b-button>
                      <b-button variant="light" :disabled="index === items.length - 1" @click="moveItem(index, 1)"><i class="i-Down"></i></b-button>
                    </b-button-group>
                  </td>
                  <td class="text-center">
                    <b-button size="sm" variant="outline-primary" class="mr-1" @click="editItem(index)"><i class="i-Edit"></i></b-button>
                    <b-button size="sm" variant="outline-danger" @click="removeItem(index)"><i class="i-Close-Window"></i></b-button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </b-col>

      <b-col lg="4" md="12">
        <div class="ppl-card ppl-summary-panel">
          <h3 class="ppl-card-title">Summary</h3>
          <div class="ppl-summary-row">
            <span>List number</span>
            <strong>{{ list.list_number || listNumberPreview }}</strong>
          </div>
          <div class="ppl-summary-row">
            <span>Total products</span>
            <strong>{{ items.length }}</strong>
          </div>
          <div class="ppl-summary-row">
            <span>Total quantity</span>
            <strong>{{ formatNumber(totalQuantity) }}</strong>
          </div>

          <b-alert v-if="validationMessages.length" show variant="danger" class="mt-3">
            <div v-for="(message, index) in validationMessages" :key="'validation-' + index">{{ message }}</div>
          </b-alert>

          <div class="ppl-summary-actions">
            <b-button variant="light" block :disabled="submitting || items.length === 0" @click="clearList">
              <i class="i-Reload"></i> Clear Current List
            </b-button>
            <b-button variant="primary" block :disabled="submitting" @click="submitList">
              <span v-if="submitting" class="spinner-border spinner-border-sm mr-2"></span>
              {{ isEdit ? "Update List" : "Save List" }}
            </b-button>
            <b-button variant="outline-secondary" block :disabled="submitting" to="/app/products/purchase-lists">
              Cancel
            </b-button>
          </div>
        </div>
      </b-col>
    </b-row>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import NProgress from "nprogress";
import NotAuthorize from "../../NotAuthorize";

export default {
  metaInfo() {
    return { title: this.pageTitle };
  },
  components: { NotAuthorize },
  data() {
    return {
      isLoading: true,
      suppliers: [],
      listNumberPreview: "",
      list: {
        id: null,
        list_number: "",
        list_date: this.today(),
        provider_id: null,
        title: "",
        notes: ""
      },
      productForm: {
        product_name: "",
        category_name: "",
        quantity: 1,
        color_name: "",
        notes: ""
      },
      items: [],
      editingIndex: null,
      suggestions: [],
      suggestionsFocused: false,
      suggestionsLoading: false,
      suggestionTimer: null,
      suggestionRequestId: 0,
      suggestionCancelSource: null,
      submitting: false,
      validationMessages: [],
      touchedProduct: false,
      touchedQuantity: false
    };
  },
  computed: {
    ...mapGetters(["currentUserPermissions"]),
    isEdit() {
      return !!this.$route.params.id;
    },
    pageTitle() {
      return this.isEdit ? "Edit Product Purchase List" : "Create Product Purchase List";
    },
    isAuthorized() {
      const permission = this.isEdit ? "product_purchase_lists_edit" : "product_purchase_lists_add";
      return this.currentUserPermissions && this.currentUserPermissions.includes(permission);
    },
    supplierOptions() {
      return this.suppliers.map(supplier => ({
        label: supplier.name + (supplier.phone ? " - " + supplier.phone : ""),
        value: supplier.id
      }));
    },
    totalQuantity() {
      return this.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    },
    productNameState() {
      if (!this.touchedProduct) {
        return null;
      }
      return this.productForm.product_name.trim() !== "";
    },
    quantityState() {
      if (!this.touchedQuantity) {
        return null;
      }
      return Number(this.productForm.quantity) > 0;
    }
  },
  created() {
    if (!this.isAuthorized) {
      this.isLoading = false;
      return;
    }
    this.fetchFormData();
  },
  beforeDestroy() {
    clearTimeout(this.suggestionTimer);
    if (this.suggestionCancelSource) {
      this.suggestionCancelSource.cancel("Component destroyed");
    }
  },
  methods: {
    today() {
      return new Date().toISOString().slice(0, 10);
    },
    fetchFormData() {
      NProgress.start();
      const url = this.isEdit ? "product_purchase_lists/" + this.$route.params.id + "/edit" : "product_purchase_lists/create";

      axios
        .get(url)
        .then(response => {
          this.suppliers = response.data.suppliers || [];
          this.listNumberPreview = response.data.list_number_preview || "";
          if (this.isEdit && response.data.list) {
            this.hydrateList(response.data.list);
          }
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"))
        .finally(() => {
          this.isLoading = false;
          NProgress.done();
        });
    },
    hydrateList(list) {
      this.list = {
        id: list.id,
        list_number: list.list_number,
        list_date: list.list_date,
        provider_id: list.provider_id,
        title: list.title || "",
        notes: list.notes || ""
      };
      this.items = (list.items || []).map(item => ({
        product_name: item.product_name,
        category_name: item.category_name || "",
        quantity: item.quantity,
        color_name: item.color_name || "",
        notes: item.notes || "",
        sort_order: item.sort_order
      }));
      this.reindexItems();
    },
    onProductNameInput() {
      this.touchedProduct = true;
      clearTimeout(this.suggestionTimer);

      const search = this.productForm.product_name.trim();
      if (search === "") {
        this.suggestions = [];
        return;
      }

      this.suggestionTimer = setTimeout(() => this.fetchSuggestions(search), 300);
    },
    fetchSuggestions(search) {
      if (this.suggestionCancelSource) {
        this.suggestionCancelSource.cancel("New product suggestion search");
      }

      const requestId = ++this.suggestionRequestId;
      this.suggestionCancelSource = axios.CancelToken.source();
      this.suggestionsLoading = true;

      axios
        .get("product_purchase_lists/product_search", {
          params: { search: search, limit: 10 },
          cancelToken: this.suggestionCancelSource.token
        })
        .then(response => {
          if (requestId !== this.suggestionRequestId) {
            return;
          }
          this.suggestions = response.data.products || [];
        })
        .catch(error => {
          if (!axios.isCancel(error)) {
            this.suggestions = [];
          }
        })
        .finally(() => {
          if (requestId === this.suggestionRequestId) {
            this.suggestionsLoading = false;
          }
        });
    },
    selectSuggestion(suggestion) {
      this.productForm.product_name = suggestion.name;
      this.productForm.category_name = suggestion.category || this.productForm.category_name;
      this.suggestions = [];
      this.suggestionsFocused = false;
    },
    handleSuggestionBlur() {
      setTimeout(() => {
        this.suggestionsFocused = false;
      }, 150);
    },
    addOrUpdateItem() {
      this.touchedProduct = true;
      this.touchedQuantity = true;

      if (!this.productForm.product_name.trim()) {
        this.makeToast("danger", "Product name is required.", "Failed");
        return;
      }
      if (Number(this.productForm.quantity) <= 0) {
        this.makeToast("danger", "Quantity must be greater than zero.", "Failed");
        return;
      }

      const item = {
        product_name: this.productForm.product_name.trim(),
        category_name: (this.productForm.category_name || "").trim(),
        quantity: Number(this.productForm.quantity),
        color_name: (this.productForm.color_name || "").trim(),
        notes: (this.productForm.notes || "").trim(),
        sort_order: this.editingIndex === null ? this.items.length + 1 : this.items[this.editingIndex].sort_order
      };

      if (this.editingIndex === null) {
        this.items.push(item);
      } else {
        this.$set(this.items, this.editingIndex, item);
      }

      this.reindexItems();
      this.resetProductForm();
      this.validationMessages = [];
    },
    resetProductForm() {
      this.productForm = { product_name: "", category_name: "", quantity: 1, color_name: "", notes: "" };
      this.editingIndex = null;
      this.touchedProduct = false;
      this.touchedQuantity = false;
      this.suggestions = [];
    },
    editItem(index) {
      this.editingIndex = index;
      this.productForm = Object.assign({}, this.items[index]);
      this.$nextTick(() => {
        if (this.$refs.productNameInput) {
          this.$refs.productNameInput.focus();
        }
      });
    },
    removeItem(index) {
      this.items.splice(index, 1);
      if (this.editingIndex === index) {
        this.resetProductForm();
      }
      this.reindexItems();
    },
    moveItem(index, direction) {
      const target = index + direction;
      if (target < 0 || target >= this.items.length) {
        return;
      }
      const current = this.items.splice(index, 1)[0];
      this.items.splice(target, 0, current);
      this.reindexItems();
    },
    reindexItems() {
      this.items = this.items.map((item, index) => Object.assign({}, item, { sort_order: index + 1 }));
    },
    clearList() {
      this.$swal({
        title: "Clear current list?",
        text: "All unsaved product rows will be removed.",
        type: "warning",
        showCancelButton: true,
        confirmButtonText: "Clear"
      }).then(result => {
        if (result.value) {
          this.items = [];
          this.resetProductForm();
        }
      });
    },
    validateBeforeSubmit() {
      const messages = [];
      if (!this.list.list_date) {
        messages.push("List date is required.");
      }
      if (!this.list.notes || !this.list.notes.trim()) {
        messages.push("Additional note is required.");
      }
      if (this.items.length === 0) {
        messages.push("Add at least one product before saving.");
      }
      this.items.forEach((item, index) => {
        if (!item.product_name || !item.product_name.trim()) {
          messages.push("Product name is required on row " + (index + 1) + ".");
        }
        if (Number(item.quantity) <= 0) {
          messages.push("Quantity must be greater than zero on row " + (index + 1) + ".");
        }
      });
      this.validationMessages = messages;
      return messages.length === 0;
    },
    submitList() {
      if (!this.validateBeforeSubmit()) {
        return;
      }

      this.submitting = true;
      const payload = {
        list_date: this.list.list_date,
        provider_id: this.list.provider_id || null,
        title: this.list.title,
        notes: this.list.notes,
        items: this.items
      };

      const request = this.isEdit
        ? axios.put("product_purchase_lists/" + this.$route.params.id, payload)
        : axios.post("product_purchase_lists", payload);

      request
        .then(response => {
          const list = response.data.list;
          this.makeToast("success", "Product purchase list " + list.list_number + " saved.", "Success");
          this.$router.push("/app/products/purchase-lists/" + list.id);
        })
        .catch(error => {
          this.validationMessages = this.validationErrors(error);
          this.makeToast("danger", this.errorMessage(error), "Failed");
        })
        .finally(() => {
          this.submitting = false;
        });
    },
    fieldState(field) {
      if (!this.validationMessages.length) {
        return null;
      }
      if (field === "list_date") {
        return !!this.list.list_date;
      }
      if (field === "notes") {
        return !!(this.list.notes && this.list.notes.trim());
      }
      return null;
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
    },
    validationErrors(error) {
      if (!error.response || !error.response.data || !error.response.data.errors) {
        return [this.errorMessage(error)];
      }

      return Object.keys(error.response.data.errors).reduce((messages, key) => {
        return messages.concat(error.response.data.errors[key]);
      }, []);
    }
  }
};
</script>

<style>
.ppl-page .ppl-loading {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ppl-card {
  background: #fff;
  border: 1px solid #e8e8ef;
  border-radius: 8px;
  padding: 18px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.ppl-card-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 700;
  color: #2f243d;
}

.ppl-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.ppl-count-chip {
  background: rgba(102, 51, 153, 0.1);
  color: #663399;
  border-radius: 999px;
  padding: 4px 10px;
  font-weight: 700;
  font-size: 12px;
}

.ppl-entry-row {
  align-items: flex-end;
}

.ppl-add-col {
  padding-bottom: 1rem;
}

.ppl-autocomplete {
  position: relative;
}

.ppl-mini-spinner {
  position: absolute;
  right: 10px;
  top: 10px;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(102, 51, 153, 0.2);
  border-top-color: #663399;
  border-radius: 50%;
  animation: ppl-spin 0.75s linear infinite;
}

.ppl-suggestions {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 4px);
  z-index: 20;
  list-style: none;
  margin: 0;
  padding: 6px;
  background: #fff;
  border: 1px solid #ddd7e8;
  border-radius: 8px;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.14);
  max-height: 260px;
  overflow-y: auto;
}

.ppl-suggestions li {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 9px 10px;
  border-radius: 6px;
  cursor: pointer;
}

.ppl-suggestions li:hover {
  background: #f5f0fa;
}

.ppl-suggestions small {
  color: #6b7280;
}

.ppl-items-table th {
  white-space: nowrap;
  color: #4b5563;
  border-top: 0;
}

.ppl-items-table td {
  vertical-align: middle;
}

.ppl-empty-row {
  text-align: center;
  color: #6b7280;
  padding: 26px !important;
}

.ppl-qty-input {
  min-width: 92px;
}

.ppl-summary-panel {
  position: sticky;
  top: 90px;
}

.ppl-summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #eeeaf4;
}

.ppl-summary-row span {
  color: #6b7280;
}

.ppl-summary-actions {
  margin-top: 18px;
}

.ppl-summary-actions .btn + .btn {
  margin-top: 10px;
}

@keyframes ppl-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 991px) {
  .ppl-summary-panel {
    position: static;
  }
}

@media (max-width: 767px) {
  .ppl-add-col {
    padding-bottom: 0;
  }

  .ppl-card {
    padding: 14px;
  }
}
</style>
