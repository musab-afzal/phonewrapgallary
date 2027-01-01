<template>
  <div class="main-content mo-page">
    <breadcumb page="Create Manual Order" folder="Manual Orders" />

    <div v-if="isLoading" class="mo-loading">
      <div class="spinner spinner-primary"></div>
    </div>

    <b-row v-else class="mo-form-shell">
      <!-- Left / main area -->
      <b-col lg="8" md="12">
        <div class="mo-card mb-30">
          <h3 class="mo-card-title">Customer</h3>
          <b-row>
            <b-col md="8" sm="12">
              <b-form-group label="Search customer (name, phone, email)">
                <v-select
                  v-model="selectedClientOption"
                  :options="clientOptions"
                  :filterable="false"
                  :loading="clientSearchLoading"
                  placeholder="Type to search existing customers"
                  @search="onCustomerSearch"
                  @input="onClientSelected"
                >
                  <template slot="option" slot-scope="option">
                    <div class="mo-client-option">
                      <strong>{{ option.label }}</strong>
                      <small>{{ option.phone }} <span v-if="option.email">&middot; {{ option.email }}</span></small>
                    </div>
                  </template>
                  <template slot="no-options">Type at least 2 characters to search customers</template>
                </v-select>
              </b-form-group>
            </b-col>
            <b-col md="4" sm="12" class="mo-add-customer-col">
              <b-button variant="outline-primary" block @click="openNewCustomerModal">
                <i class="i-Add-User"></i> Add Customer
              </b-button>
            </b-col>
          </b-row>

          <b-row v-if="order.client_id">
            <b-col md="6" sm="12">
              <b-form-group label="Customer name">
                <b-form-input v-model="order.customer_name" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Customer phone">
                <b-form-input v-model="order.customer_phone" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Customer email">
                <b-form-input v-model="order.customer_email" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="City">
                <b-form-input v-model="order.city" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Area">
                <b-form-input v-model="order.area" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Postal code">
                <b-form-input v-model="order.postal_code" />
              </b-form-group>
            </b-col>
            <b-col md="12">
              <b-form-group label="Shipping address">
                <b-form-textarea v-model="order.shipping_address" rows="2" />
              </b-form-group>
            </b-col>
            <p class="text-muted mo-hint">
              Shipping details are editable for this order only and will not change the saved customer record.
            </p>
          </b-row>
          <div v-else class="mo-empty-inline">Search and select a customer to continue.</div>
        </div>

        <div class="mo-card mb-30">
          <h3 class="mo-card-title">Products</h3>

          <div v-if="!order.warehouse_id" class="mo-empty-inline">Choose a warehouse on the right to search products.</div>
          <div v-else id="mo-product-autocomplete" class="mo-autocomplete">
            <input
              class="mo-autocomplete-input"
              placeholder="Scan or search product by name, code, or barcode"
              @input="handleProductSearchInput"
              @focus="productFocused = true"
              @blur="handleProductBlur"
              ref="productInput"
            />
            <ul class="mo-autocomplete-results" v-show="productFocused && productFilter.length">
              <li
                v-for="product in productFilter"
                :key="product.id + '-' + (product.product_variant_id || 0)"
                @mousedown="addProduct(product)"
              >
                <img :src="'/images/products/' + product.image" alt="" width="32" height="32">
                <span class="mo-result-name">{{ product.name }} <small>({{ product.code }})<template v-if="product.category"> - {{ product.category }}</template></small></span>
                <span class="mo-result-price">{{ currentUser.currency }} {{ formatNumber(product.Net_price) }}</span>
                <span class="mo-result-stock">Stock: {{ formatNumber(product.qte_sale) }}</span>
              </li>
            </ul>
          </div>

          <div v-if="productsLoading" class="mo-loading-inline"><div class="spinner sm spinner-primary"></div></div>

          <div class="table-responsive mt-3">
            <table class="table mo-items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th class="text-center">Available</th>
                  <th class="text-center">Qty</th>
                  <th class="text-right">Unit Price</th>
                  <th class="text-right">Discount</th>
                  <th class="text-right">Tax</th>
                  <th class="text-right">Line Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="items.length === 0">
                  <td colspan="9" class="mo-empty-row">No products added yet.</td>
                </tr>
                <tr v-for="(item, index) in items" :key="index">
                  <td>{{ item.name }}</td>
                  <td>{{ item.sku }}</td>
                  <td class="text-center">
                    <span :class="{ 'text-danger font-weight-bold': item.manage_stock && item.quantity > item.available_qty }">
                      {{ formatNumber(item.available_qty) }}
                    </span>
                  </td>
                  <td class="text-center">
                    <b-form-input type="number" min="0.01" step="0.01" v-model.number="item.quantity" class="mo-qty-input" @input="recalcLine(item)" />
                  </td>
                  <td class="text-right">
                    <b-form-input type="number" min="0" step="0.01" v-model.number="item.unit_price" class="mo-price-input" @input="recalcLine(item)" />
                  </td>
                  <td class="text-right">
                    <b-form-input type="number" min="0" step="0.01" v-model.number="item.discount_amount" class="mo-price-input" @input="recalcLine(item)" />
                  </td>
                  <td class="text-right">
                    <b-form-input type="number" min="0" step="0.01" v-model.number="item.tax_amount" class="mo-price-input" @input="recalcLine(item)" />
                  </td>
                  <td class="text-right mo-line-total">{{ formatNumber(item.line_total) }}</td>
                  <td class="text-center">
                    <a href="#" class="text-danger" @click.prevent="removeItem(index)"><i class="i-Close-Window"></i></a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="mo-card mb-30">
          <h3 class="mo-card-title">Order Notes</h3>
          <b-row>
            <b-col md="6" sm="12">
              <b-form-group label="Order notes (visible on slips)">
                <b-form-textarea v-model="order.order_notes" rows="2" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Internal notes (staff only)">
                <b-form-textarea v-model="order.internal_notes" rows="2" />
              </b-form-group>
            </b-col>
          </b-row>
        </div>
      </b-col>

      <!-- Right summary area -->
      <b-col lg="4" md="12">
        <div class="mo-card mo-summary-panel mb-30">
          <h3 class="mo-card-title">Order Summary</h3>

          <b-form-group label="Warehouse">
            <v-select
              v-model="order.warehouse_id"
              :reduce="w => w.value"
              :options="warehouses.map(w => ({ label: w.name, value: w.id }))"
              placeholder="Choose warehouse"
              @input="onWarehouseChange"
            />
          </b-form-group>

          <b-form-group label="Order date">
            <b-form-input v-model="order.order_date" type="date" />
          </b-form-group>

          <b-form-group label="Order status">
            <b-form-select v-model="order.order_status" :options="orderStatusOptions" />
          </b-form-group>

          <b-form-group label="Payment status">
            <b-form-select v-model="order.payment_status" :options="paymentStatusOptions" />
          </b-form-group>

          <b-form-group label="Payment method">
            <b-form-select v-model="order.payment_method" :options="paymentMethodOptions" />
          </b-form-group>

          <b-row>
            <b-col cols="7">
              <b-form-group label="Discount type">
                <b-form-select v-model="order.discount_type" :options="discountTypeOptions" />
              </b-form-group>
            </b-col>
            <b-col cols="5">
              <b-form-group label="Value">
                <b-form-input type="number" min="0" step="0.01" v-model.number="order.discount_value" :disabled="!order.discount_type" />
              </b-form-group>
            </b-col>
          </b-row>

          <b-form-group label="Shipping charges">
            <b-form-input type="number" min="0" step="0.01" v-model.number="order.shipping_charges" />
          </b-form-group>

          <b-form-group label="Paid amount">
            <b-form-input type="number" min="0" step="0.01" v-model.number="order.paid_amount" />
          </b-form-group>

          <div class="mo-totals">
            <div class="mo-totals-row"><span>Subtotal</span><strong>{{ formatMoney(totals.subtotal) }}</strong></div>
            <div class="mo-totals-row"><span>Discount</span><strong>-{{ formatMoney(totals.discount_amount) }}</strong></div>
            <div class="mo-totals-row"><span>Tax</span><strong>{{ formatMoney(totals.tax_amount) }}</strong></div>
            <div class="mo-totals-row"><span>Shipping</span><strong>{{ formatMoney(order.shipping_charges || 0) }}</strong></div>
            <div class="mo-totals-row mo-grand-total"><span>Grand Total</span><strong>{{ formatMoney(totals.grand_total) }}</strong></div>
            <div class="mo-totals-row"><span>Paid</span><strong>{{ formatMoney(order.paid_amount || 0) }}</strong></div>
            <div class="mo-totals-row"><span>Due</span><strong>{{ formatMoney(totals.due_amount) }}</strong></div>
          </div>

          <div class="mo-summary-actions">
            <b-button variant="light" block :disabled="submitting" @click="clearOrder">
              <i class="i-Reload"></i> Clear
            </b-button>
            <b-button variant="outline-primary" block :disabled="submitting" @click="submitOrder('draft')">
              <span v-if="submitting" class="spinner-border spinner-border-sm mr-2"></span>
              Save Draft
            </b-button>
            <b-button variant="primary" block :disabled="submitting" @click="submitOrder('confirmed')">
              <span v-if="submitting" class="spinner-border spinner-border-sm mr-2"></span>
              Confirm Order
            </b-button>
          </div>
        </div>
      </b-col>
    </b-row>

    <validation-observer ref="customerFormObserver">
      <b-modal hide-footer size="lg" id="mo-new-customer-modal" title="Add Customer">
        <b-form @submit.prevent="submitNewCustomer">
          <b-row>
            <b-col md="6" sm="12">
              <validation-provider name="Name" rules="required" v-slot="{ valid, errors }">
                <b-form-group label="Customer name *">
                  <b-form-input v-model="newClient.name" :state="errors[0] ? false : valid ? true : null" />
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>
            <b-col md="6" sm="12">
              <validation-provider name="Phone" rules="required" v-slot="{ valid, errors }">
                <b-form-group label="Phone *">
                  <b-form-input v-model="newClient.phone" :state="errors[0] ? false : valid ? true : null" />
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Email">
                <b-form-input v-model="newClient.email" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="City">
                <b-form-input v-model="newClient.city" />
              </b-form-group>
            </b-col>
            <b-col md="12">
              <b-form-group label="Address">
                <b-form-textarea v-model="newClient.adresse" rows="2" />
              </b-form-group>
            </b-col>
          </b-row>
          <div class="modal-footer px-0 pb-0">
            <b-button variant="light" @click="$bvModal.hide('mo-new-customer-modal')">Cancel</b-button>
            <b-button type="submit" variant="primary" :disabled="submittingClient">Save Customer</b-button>
          </div>
        </b-form>
      </b-modal>
    </validation-observer>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import NProgress from "nprogress";

export default {
  metaInfo: { title: "Create Manual Order" },
  data() {
    return {
      isLoading: true,
      warehouses: [],
      products: [],
      productsLoading: false,
      productFilter: [],
      productFocused: false,
      productSearchTimer: null,
      productSearchInput: "",
      clientOptions: [],
      selectedClientOption: null,
      clientSearchLoading: false,
      clientSearchTimer: null,
      submitting: false,
      submittingClient: false,
      items: [],
      order: this.emptyOrder(),
      newClient: this.emptyClient(),
      orderStatusOptions: [
        { value: "draft", text: "Draft" },
        { value: "confirmed", text: "Confirmed" }
      ],
      paymentStatusOptions: [
        { value: "unpaid", text: "Unpaid" },
        { value: "partial", text: "Partially Paid" },
        { value: "paid", text: "Paid" },
        { value: "cod", text: "Cash on Delivery" }
      ],
      paymentMethodOptions: [
        { value: "", text: "Select method" },
        { value: "cash", text: "Cash" },
        { value: "card", text: "Card" },
        { value: "bank_transfer", text: "Bank transfer" },
        { value: "cod", text: "Cash on Delivery" },
        { value: "other", text: "Other" }
      ],
      discountTypeOptions: [
        { value: "", text: "No order-level discount" },
        { value: "percent", text: "Percent (%)" },
        { value: "fixed", text: "Fixed amount" }
      ]
    };
  },
  computed: {
    ...mapGetters(["currentUser"]),
    totals() {
      let subtotal = 0;
      let itemDiscount = 0;
      let tax = 0;
      this.items.forEach(item => {
        subtotal += (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
        itemDiscount += Number(item.discount_amount) || 0;
        tax += Number(item.tax_amount) || 0;
      });

      let orderDiscount = 0;
      const discountValue = Number(this.order.discount_value) || 0;
      if (this.order.discount_type === "percent") {
        orderDiscount = subtotal * (discountValue / 100);
      } else if (this.order.discount_type === "fixed") {
        orderDiscount = discountValue;
      }

      const discountAmount = itemDiscount + orderDiscount;
      const shipping = Number(this.order.shipping_charges) || 0;
      const grandTotal = Math.max(subtotal - discountAmount + tax + shipping, 0);
      const dueAmount = grandTotal - (Number(this.order.paid_amount) || 0);

      return {
        subtotal: subtotal,
        discount_amount: discountAmount,
        tax_amount: tax,
        grand_total: grandTotal,
        due_amount: dueAmount
      };
    }
  },
  created() {
    this.fetchBootstrap();
  },
  beforeDestroy() {
    clearTimeout(this.productSearchTimer);
    clearTimeout(this.clientSearchTimer);
  },
  methods: {
    emptyOrder() {
      return {
        client_id: "",
        warehouse_id: "",
        order_date: this.today(),
        order_status: "draft",
        payment_status: "unpaid",
        payment_method: "",
        customer_name: "",
        customer_phone: "",
        customer_email: "",
        shipping_address: "",
        city: "",
        area: "",
        postal_code: "",
        order_notes: "",
        internal_notes: "",
        discount_type: "",
        discount_value: 0,
        shipping_charges: 0,
        paid_amount: 0
      };
    },
    emptyClient() {
      return { name: "", email: "", phone: "", city: "", adresse: "" };
    },
    today() {
      return new Date().toISOString().slice(0, 10);
    },
    fetchBootstrap() {
      NProgress.start();
      axios
        .get("manual_orders/create")
        .then(response => {
          this.warehouses = response.data.warehouses || [];
          if (response.data.default_warehouse) {
            this.order.warehouse_id = response.data.default_warehouse;
            this.onWarehouseChange(this.order.warehouse_id);
          }
        })
        .catch(() => this.makeToast("danger", "Unable to load the create-order form.", "Failed"))
        .finally(() => {
          this.isLoading = false;
          NProgress.done();
        });
    },
    onWarehouseChange(id) {
      this.order.warehouse_id = id;
      this.products = [];
      if (!id) return;
      this.productsLoading = true;
      axios
        .get("get_Products_by_warehouse/" + id + "?stock=1&is_sale=1&product_service=1")
        .then(response => {
          this.products = response.data;
        })
        .catch(() => this.makeToast("danger", "Unable to load products for this warehouse.", "Failed"))
        .finally(() => {
          this.productsLoading = false;
        });
    },
    handleProductSearchInput(event) {
      this.productSearchInput = event.target.value;
      clearTimeout(this.productSearchTimer);
      this.productSearchTimer = setTimeout(() => this.searchProducts(), 350);
    },
    handleProductBlur() {
      setTimeout(() => { this.productFocused = false; }, 150);
    },
    searchProducts() {
      const term = this.productSearchInput.trim().toLowerCase();
      if (term.length < 2) {
        this.productFilter = [];
        return;
      }
      const exact = this.products.find(p => p.code === this.productSearchInput || p.barcode === this.productSearchInput);
      if (exact) {
        this.addProduct(exact);
        this.productFilter = [];
        this.$refs.productInput.value = "";
        return;
      }
      this.productFilter = this.products.filter(p =>
        (p.name && p.name.toLowerCase().includes(term)) ||
        (p.code && p.code.toLowerCase().includes(term)) ||
        (p.barcode && p.barcode.toLowerCase().includes(term))
      ).slice(0, 20);
    },
    addProduct(product) {
      const existing = this.items.find(i => i.product_id === product.id && i.product_variant_id === product.product_variant_id);
      if (existing) {
        existing.quantity = Number(existing.quantity) + 1;
        this.recalcLine(existing);
      } else {
        this.items.push({
          product_id: product.id,
          product_variant_id: product.product_variant_id || null,
          name: product.name,
          sku: product.code,
          image: product.image,
          quantity: 1,
          unit_price: Number(product.Net_price) || 0,
          discount_amount: 0,
          tax_amount: 0,
          line_total: Number(product.Net_price) || 0,
          available_qty: Number(product.qte_sale) || 0,
          manage_stock: !!product.manage_stock
        });
      }
      this.productFocused = false;
      if (this.$refs.productInput) this.$refs.productInput.value = "";
      this.productFilter = [];
    },
    recalcLine(item) {
      const gross = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
      item.line_total = gross - (Number(item.discount_amount) || 0) + (Number(item.tax_amount) || 0);
    },
    removeItem(index) {
      this.items.splice(index, 1);
    },
    onCustomerSearch(search, loading) {
      if (!search || search.length < 2) {
        this.clientOptions = [];
        return;
      }
      loading(true);
      clearTimeout(this.clientSearchTimer);
      this.clientSearchTimer = setTimeout(() => {
        axios
          .get("clients", { params: { search: search, limit: 10, page: 1, SortField: "name", SortType: "asc" } })
          .then(response => {
            this.clientOptions = (response.data.clients || []).map(c => ({
              label: c.name,
              value: c.id,
              phone: c.phone,
              email: c.email,
              adresse: c.adresse,
              city: c.city
            }));
          })
          .finally(() => loading(false));
      }, 400);
    },
    onClientSelected(option) {
      if (!option) {
        this.order.client_id = "";
        return;
      }
      this.order.client_id = option.value;
      this.order.customer_name = option.label;
      this.order.customer_phone = option.phone;
      this.order.customer_email = option.email;
      this.order.shipping_address = option.adresse;
      this.order.city = option.city;
    },
    openNewCustomerModal() {
      this.newClient = this.emptyClient();
      this.$nextTick(() => {
        if (this.$refs.customerFormObserver) this.$refs.customerFormObserver.reset();
      });
      this.$bvModal.show("mo-new-customer-modal");
    },
    submitNewCustomer() {
      this.$refs.customerFormObserver.validate().then(success => {
        if (!success) {
          this.makeToast("danger", "Please fill the customer form correctly.", "Failed");
          return;
        }
        this.submittingClient = true;
        axios
          .post("clients", this.newClient)
          .then(response => {
            this.makeToast("success", "Customer created successfully.", "Success");
            this.$bvModal.hide("mo-new-customer-modal");
            const client = response.data && response.data.client;
            if (client) {
              this.selectedClientOption = { label: client.name, value: client.id, phone: client.phone, email: client.email, adresse: client.adresse, city: client.city };
              this.onClientSelected(this.selectedClientOption);
            }
          })
          .catch(() => this.makeToast("danger", "Unable to create the customer.", "Failed"))
          .finally(() => {
            this.submittingClient = false;
          });
      });
    },
    clearOrder() {
      this.$swal({
        title: "Clear this order?",
        text: "All selected products and details will be removed.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Clear"
      }).then(result => {
        if (!result.value) return;
        const warehouseId = this.order.warehouse_id;
        this.order = this.emptyOrder();
        this.order.warehouse_id = warehouseId;
        this.items = [];
        this.selectedClientOption = null;
      });
    },
    submitOrder(status) {
      if (!this.order.client_id) {
        this.makeToast("danger", "Please select a customer.", "Failed");
        return;
      }
      if (!this.order.warehouse_id) {
        this.makeToast("danger", "Please choose a warehouse.", "Failed");
        return;
      }
      if (!this.order.shipping_address) {
        this.makeToast("danger", "Please enter a shipping address.", "Failed");
        return;
      }
      if (this.items.length === 0) {
        this.makeToast("danger", "Please add at least one product.", "Failed");
        return;
      }

      this.order.order_status = status;
      this.submitting = true;

      const payload = Object.assign({}, this.order, {
        items: this.items.map(item => ({
          product_id: item.product_id,
          product_variant_id: item.product_variant_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          discount_amount: item.discount_amount,
          tax_amount: item.tax_amount,
          sku: item.sku
        }))
      });

      axios
        .post("manual_orders", payload)
        .then(response => {
          this.makeToast("success", "Order " + response.data.order_number + " saved successfully.", "Success");
          this.$router.push("/app/manual-orders/" + response.data.id);
        })
        .catch(error => this.makeToast("danger", this.errorMessage(error), "Failed"))
        .finally(() => {
          this.submitting = false;
        });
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
      if (error && error.response && error.response.data && error.response.data.errors) {
        const firstKey = Object.keys(error.response.data.errors)[0];
        return error.response.data.errors[firstKey][0];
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

.mo-loading {
  display: flex;
  justify-content: center;
  padding: 60px 0;
}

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

.mo-add-customer-col {
  display: flex;
  align-items: flex-end;
  padding-bottom: 16px;
}

.mo-client-option strong {
  display: block;
}

.mo-client-option small {
  color: #6b7280;
}

.mo-hint {
  font-size: 12px;
  margin: 4px 0 0;
}

.mo-empty-inline {
  padding: 20px;
  text-align: center;
  color: #6b7280;
  background: #fbfaff;
  border: 1px dashed #ded8eb;
  border-radius: 8px;
}

.mo-autocomplete {
  position: relative;
}

.mo-autocomplete-input {
  width: 100%;
  min-height: 46px;
  padding: 10px 14px;
  border: 1px solid #ded8eb;
  border-radius: 8px;
}

.mo-autocomplete-results {
  position: absolute;
  z-index: 40;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  max-height: 320px;
  overflow: auto;
  background: #fff;
  border: 1px solid #ded8eb;
  border-radius: 8px;
  box-shadow: 0 18px 38px rgba(31, 41, 55, 0.14);
  padding: 6px;
  margin: 0;
  list-style: none;
}

.mo-autocomplete-results li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
}

.mo-autocomplete-results li:hover {
  background: #f3f0fa;
}

.mo-autocomplete-results img {
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
}

.mo-result-name {
  flex: 1 1 auto;
  font-weight: 600;
  font-size: 13px;
}

.mo-result-price,
.mo-result-stock {
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
}

.mo-loading-inline {
  display: flex;
  justify-content: center;
  padding: 12px 0;
}

.mo-items-table {
  min-width: 720px;
}

.mo-items-table th {
  font-size: 11px;
  text-transform: uppercase;
  color: #6b7280;
}

.mo-empty-row {
  text-align: center;
  color: #6b7280;
  padding: 24px;
}

.mo-qty-input {
  width: 80px;
  margin: 0 auto;
  text-align: center;
}

.mo-price-input {
  width: 100px;
  margin-left: auto;
  text-align: right;
}

.mo-line-total {
  font-weight: 700;
}

.mo-summary-panel {
  position: sticky;
  top: 80px;
}

.mo-totals {
  border-top: 1px dashed #e5e7eb;
  margin-top: 8px;
  padding-top: 8px;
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
