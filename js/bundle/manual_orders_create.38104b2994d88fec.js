"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["manual_orders_create"],{

/***/ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=script&lang=js":
/*!********************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=script&lang=js ***!
  \********************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var vuex__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! vuex */ "./node_modules/vuex/dist/vuex.esm.js");
/* harmony import */ var nprogress__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! nprogress */ "./node_modules/nprogress/nprogress.js");
/* harmony import */ var nprogress__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(nprogress__WEBPACK_IMPORTED_MODULE_0__);
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({
  metaInfo: {
    title: "Create Manual Order"
  },
  data: function data() {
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
      orderStatusOptions: [{
        value: "draft",
        text: "Draft"
      }, {
        value: "confirmed",
        text: "Confirmed"
      }],
      paymentStatusOptions: [{
        value: "unpaid",
        text: "Unpaid"
      }, {
        value: "partial",
        text: "Partially Paid"
      }, {
        value: "paid",
        text: "Paid"
      }, {
        value: "cod",
        text: "Cash on Delivery"
      }],
      paymentMethodOptions: [{
        value: "",
        text: "Select method"
      }, {
        value: "cash",
        text: "Cash"
      }, {
        value: "card",
        text: "Card"
      }, {
        value: "bank_transfer",
        text: "Bank transfer"
      }, {
        value: "cod",
        text: "Cash on Delivery"
      }, {
        value: "other",
        text: "Other"
      }],
      discountTypeOptions: [{
        value: "",
        text: "No order-level discount"
      }, {
        value: "percent",
        text: "Percent (%)"
      }, {
        value: "fixed",
        text: "Fixed amount"
      }]
    };
  },
  computed: _objectSpread(_objectSpread({}, (0,vuex__WEBPACK_IMPORTED_MODULE_1__.mapGetters)(["currentUser"])), {}, {
    totals: function totals() {
      var subtotal = 0;
      var itemDiscount = 0;
      var tax = 0;
      this.items.forEach(function (item) {
        subtotal += (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
        itemDiscount += Number(item.discount_amount) || 0;
        tax += Number(item.tax_amount) || 0;
      });
      var orderDiscount = 0;
      var discountValue = Number(this.order.discount_value) || 0;
      if (this.order.discount_type === "percent") {
        orderDiscount = subtotal * (discountValue / 100);
      } else if (this.order.discount_type === "fixed") {
        orderDiscount = discountValue;
      }
      var discountAmount = itemDiscount + orderDiscount;
      var shipping = Number(this.order.shipping_charges) || 0;
      var grandTotal = Math.max(subtotal - discountAmount + tax + shipping, 0);
      var dueAmount = grandTotal - (Number(this.order.paid_amount) || 0);
      return {
        subtotal: subtotal,
        discount_amount: discountAmount,
        tax_amount: tax,
        grand_total: grandTotal,
        due_amount: dueAmount
      };
    }
  }),
  created: function created() {
    this.fetchBootstrap();
  },
  beforeDestroy: function beforeDestroy() {
    clearTimeout(this.productSearchTimer);
    clearTimeout(this.clientSearchTimer);
  },
  methods: {
    emptyOrder: function emptyOrder() {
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
    emptyClient: function emptyClient() {
      return {
        name: "",
        email: "",
        phone: "",
        city: "",
        adresse: ""
      };
    },
    today: function today() {
      return new Date().toISOString().slice(0, 10);
    },
    fetchBootstrap: function fetchBootstrap() {
      var _this = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      axios.get("manual_orders/create").then(function (response) {
        _this.warehouses = response.data.warehouses || [];
        if (response.data.default_warehouse) {
          _this.order.warehouse_id = response.data.default_warehouse;
          _this.onWarehouseChange(_this.order.warehouse_id);
        }
      })["catch"](function () {
        return _this.makeToast("danger", "Unable to load the create-order form.", "Failed");
      })["finally"](function () {
        _this.isLoading = false;
        nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    onWarehouseChange: function onWarehouseChange(id) {
      var _this2 = this;
      this.order.warehouse_id = id;
      this.products = [];
      if (!id) return;
      this.productsLoading = true;
      axios.get("get_Products_by_warehouse/" + id + "?stock=1&is_sale=1&product_service=1").then(function (response) {
        _this2.products = response.data;
      })["catch"](function () {
        return _this2.makeToast("danger", "Unable to load products for this warehouse.", "Failed");
      })["finally"](function () {
        _this2.productsLoading = false;
      });
    },
    handleProductSearchInput: function handleProductSearchInput(event) {
      var _this3 = this;
      this.productSearchInput = event.target.value;
      clearTimeout(this.productSearchTimer);
      this.productSearchTimer = setTimeout(function () {
        return _this3.searchProducts();
      }, 350);
    },
    handleProductBlur: function handleProductBlur() {
      var _this4 = this;
      setTimeout(function () {
        _this4.productFocused = false;
      }, 150);
    },
    searchProducts: function searchProducts() {
      var _this5 = this;
      var term = this.productSearchInput.trim().toLowerCase();
      if (term.length < 2) {
        this.productFilter = [];
        return;
      }
      var exact = this.products.find(function (p) {
        return p.code === _this5.productSearchInput || p.barcode === _this5.productSearchInput;
      });
      if (exact) {
        this.addProduct(exact);
        this.productFilter = [];
        this.$refs.productInput.value = "";
        return;
      }
      this.productFilter = this.products.filter(function (p) {
        return p.name && p.name.toLowerCase().includes(term) || p.code && p.code.toLowerCase().includes(term) || p.barcode && p.barcode.toLowerCase().includes(term);
      }).slice(0, 20);
    },
    addProduct: function addProduct(product) {
      var existing = this.items.find(function (i) {
        return i.product_id === product.id && i.product_variant_id === product.product_variant_id;
      });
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
    recalcLine: function recalcLine(item) {
      var gross = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
      item.line_total = gross - (Number(item.discount_amount) || 0) + (Number(item.tax_amount) || 0);
    },
    removeItem: function removeItem(index) {
      this.items.splice(index, 1);
    },
    onCustomerSearch: function onCustomerSearch(search, loading) {
      var _this6 = this;
      if (!search || search.length < 2) {
        this.clientOptions = [];
        return;
      }
      loading(true);
      clearTimeout(this.clientSearchTimer);
      this.clientSearchTimer = setTimeout(function () {
        axios.get("clients", {
          params: {
            search: search,
            limit: 10,
            page: 1,
            SortField: "name",
            SortType: "asc"
          }
        }).then(function (response) {
          _this6.clientOptions = (response.data.clients || []).map(function (c) {
            return {
              label: c.name,
              value: c.id,
              phone: c.phone,
              email: c.email,
              adresse: c.adresse,
              city: c.city
            };
          });
        })["finally"](function () {
          return loading(false);
        });
      }, 400);
    },
    onClientSelected: function onClientSelected(option) {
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
    openNewCustomerModal: function openNewCustomerModal() {
      var _this7 = this;
      this.newClient = this.emptyClient();
      this.$nextTick(function () {
        if (_this7.$refs.customerFormObserver) _this7.$refs.customerFormObserver.reset();
      });
      this.$bvModal.show("mo-new-customer-modal");
    },
    submitNewCustomer: function submitNewCustomer() {
      var _this8 = this;
      this.$refs.customerFormObserver.validate().then(function (success) {
        if (!success) {
          _this8.makeToast("danger", "Please fill the customer form correctly.", "Failed");
          return;
        }
        _this8.submittingClient = true;
        axios.post("clients", _this8.newClient).then(function (response) {
          _this8.makeToast("success", "Customer created successfully.", "Success");
          _this8.$bvModal.hide("mo-new-customer-modal");
          var client = response.data && response.data.client;
          if (client) {
            _this8.selectedClientOption = {
              label: client.name,
              value: client.id,
              phone: client.phone,
              email: client.email,
              adresse: client.adresse,
              city: client.city
            };
            _this8.onClientSelected(_this8.selectedClientOption);
          }
        })["catch"](function () {
          return _this8.makeToast("danger", "Unable to create the customer.", "Failed");
        })["finally"](function () {
          _this8.submittingClient = false;
        });
      });
    },
    clearOrder: function clearOrder() {
      var _this9 = this;
      this.$swal({
        title: "Clear this order?",
        text: "All selected products and details will be removed.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Clear"
      }).then(function (result) {
        if (!result.value) return;
        var warehouseId = _this9.order.warehouse_id;
        _this9.order = _this9.emptyOrder();
        _this9.order.warehouse_id = warehouseId;
        _this9.items = [];
        _this9.selectedClientOption = null;
      });
    },
    submitOrder: function submitOrder(status) {
      var _this0 = this;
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
      var payload = Object.assign({}, this.order, {
        items: this.items.map(function (item) {
          return {
            product_id: item.product_id,
            product_variant_id: item.product_variant_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            discount_amount: item.discount_amount,
            tax_amount: item.tax_amount,
            sku: item.sku
          };
        })
      });
      axios.post("manual_orders", payload).then(function (response) {
        _this0.makeToast("success", "Order " + response.data.order_number + " saved successfully.", "Success");
        _this0.$router.push("/app/manual-orders/" + response.data.id);
      })["catch"](function (error) {
        return _this0.makeToast("danger", _this0.errorMessage(error), "Failed");
      })["finally"](function () {
        _this0.submitting = false;
      });
    },
    formatNumber: function formatNumber(value) {
      return Number(value || 0).toFixed(2);
    },
    formatMoney: function formatMoney(value) {
      return (this.currentUser && this.currentUser.currency ? this.currentUser.currency + " " : "") + Number(value || 0).toFixed(2);
    },
    makeToast: function makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, {
        title: title,
        variant: variant,
        solid: true
      });
    },
    errorMessage: function errorMessage(error) {
      if (error && error.response && error.response.data && error.response.data.message) {
        return error.response.data.message;
      }
      if (error && error.response && error.response.data && error.response.data.errors) {
        var firstKey = Object.keys(error.response.data.errors)[0];
        return error.response.data.errors[firstKey][0];
      }
      return "Something went wrong.";
    }
  }
});

/***/ }),

/***/ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss":
/*!***********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss ***!
  \***********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../../../../../node_modules/css-loader/dist/runtime/api.js */ "./node_modules/css-loader/dist/runtime/api.js");
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_0__);
// Imports

var ___CSS_LOADER_EXPORT___ = _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_0___default()(function(i){return i[1]});
// Module
___CSS_LOADER_EXPORT___.push([module.id, ".mo-page {\n  background: #f8f7fb;\n}\n.mo-loading {\n  display: flex;\n  justify-content: center;\n  padding: 60px 0;\n}\n.mo-card {\n  background: #ffffff;\n  border: 1px solid rgba(17, 24, 39, 0.08);\n  border-radius: 8px;\n  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.06);\n  padding: 20px;\n}\n.mo-card-title {\n  font-size: 16px;\n  font-weight: 700;\n  margin-bottom: 16px;\n  color: #1f2937;\n}\n.mo-add-customer-col {\n  display: flex;\n  align-items: flex-end;\n  padding-bottom: 16px;\n}\n.mo-client-option strong {\n  display: block;\n}\n.mo-client-option small {\n  color: #6b7280;\n}\n.mo-hint {\n  font-size: 12px;\n  margin: 4px 0 0;\n}\n.mo-empty-inline {\n  padding: 20px;\n  text-align: center;\n  color: #6b7280;\n  background: #fbfaff;\n  border: 1px dashed #ded8eb;\n  border-radius: 8px;\n}\n.mo-autocomplete {\n  position: relative;\n}\n.mo-autocomplete-input {\n  width: 100%;\n  min-height: 46px;\n  padding: 10px 14px;\n  border: 1px solid #ded8eb;\n  border-radius: 8px;\n}\n.mo-autocomplete-results {\n  position: absolute;\n  z-index: 40;\n  top: calc(100% + 6px);\n  left: 0;\n  right: 0;\n  max-height: 320px;\n  overflow: auto;\n  background: #fff;\n  border: 1px solid #ded8eb;\n  border-radius: 8px;\n  box-shadow: 0 18px 38px rgba(31, 41, 55, 0.14);\n  padding: 6px;\n  margin: 0;\n  list-style: none;\n}\n.mo-autocomplete-results li {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 8px;\n  border-radius: 6px;\n  cursor: pointer;\n}\n.mo-autocomplete-results li:hover {\n  background: #f3f0fa;\n}\n.mo-autocomplete-results img {\n  border-radius: 4px;\n  -o-object-fit: cover;\n     object-fit: cover;\n  flex-shrink: 0;\n}\n.mo-result-name {\n  flex: 1 1 auto;\n  font-weight: 600;\n  font-size: 13px;\n}\n.mo-result-price,\n.mo-result-stock {\n  font-size: 12px;\n  color: #6b7280;\n  white-space: nowrap;\n}\n.mo-loading-inline {\n  display: flex;\n  justify-content: center;\n  padding: 12px 0;\n}\n.mo-items-table {\n  min-width: 720px;\n}\n.mo-items-table th {\n  font-size: 11px;\n  text-transform: uppercase;\n  color: #6b7280;\n}\n.mo-empty-row {\n  text-align: center;\n  color: #6b7280;\n  padding: 24px;\n}\n.mo-qty-input {\n  width: 80px;\n  margin: 0 auto;\n  text-align: center;\n}\n.mo-price-input {\n  width: 100px;\n  margin-left: auto;\n  text-align: right;\n}\n.mo-line-total {\n  font-weight: 700;\n}\n.mo-summary-panel {\n  position: sticky;\n  top: 80px;\n}\n.mo-totals {\n  border-top: 1px dashed #e5e7eb;\n  margin-top: 8px;\n  padding-top: 8px;\n}\n.mo-totals-row {\n  display: flex;\n  justify-content: space-between;\n  padding: 4px 0;\n  font-size: 13px;\n  color: #4b5563;\n}\n.mo-grand-total {\n  font-size: 16px;\n  color: #111827;\n  border-top: 1px solid #e5e7eb;\n  margin-top: 4px;\n  padding-top: 8px;\n}\n.mo-summary-actions {\n  display: grid;\n  gap: 10px;\n  margin-top: 16px;\n}\n@media (max-width: 991.98px) {\n.mo-summary-panel {\n    position: static;\n}\n}", ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss":
/*!***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss ***!
  \***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! !../../../../../../node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js */ "./node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_create_vue_vue_type_style_index_0_id_4d49ce8a_lang_scss__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! !!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss */ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss");

            

var options = {};

options.insert = "head";
options.singleton = false;

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_create_vue_vue_type_style_index_0_id_4d49ce8a_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"], options);



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_create_vue_vue_type_style_index_0_id_4d49ce8a_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"].locals || {});

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/create.vue":
/*!****************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/create.vue ***!
  \****************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _create_vue_vue_type_template_id_4d49ce8a__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./create.vue?vue&type=template&id=4d49ce8a */ "./resources/src/views/app/pages/manual_orders/create.vue?vue&type=template&id=4d49ce8a");
/* harmony import */ var _create_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./create.vue?vue&type=script&lang=js */ "./resources/src/views/app/pages/manual_orders/create.vue?vue&type=script&lang=js");
/* harmony import */ var _create_vue_vue_type_style_index_0_id_4d49ce8a_lang_scss__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss */ "./resources/src/views/app/pages/manual_orders/create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss");
/* harmony import */ var _node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! !../../../../../../node_modules/vue-loader/lib/runtime/componentNormalizer.js */ "./node_modules/vue-loader/lib/runtime/componentNormalizer.js");



;


/* normalize component */

var component = (0,_node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _create_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__["default"],
  _create_vue_vue_type_template_id_4d49ce8a__WEBPACK_IMPORTED_MODULE_0__.render,
  _create_vue_vue_type_template_id_4d49ce8a__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* hot reload */
if (false) { var api; }
component.options.__file = "resources/src/views/app/pages/manual_orders/create.vue"
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (component.exports);

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/create.vue?vue&type=script&lang=js":
/*!****************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/create.vue?vue&type=script&lang=js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_create_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./create.vue?vue&type=script&lang=js */ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=script&lang=js");
 /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_create_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__["default"]); 

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss":
/*!*************************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss ***!
  \*************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _node_modules_style_loader_dist_cjs_js_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_create_vue_vue_type_style_index_0_id_4d49ce8a_lang_scss__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/style-loader/dist/cjs.js!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss */ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=style&index=0&id=4d49ce8a&lang=scss");


/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/create.vue?vue&type=template&id=4d49ce8a":
/*!**********************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/create.vue?vue&type=template&id=4d49ce8a ***!
  \**********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "render": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_create_vue_vue_type_template_id_4d49ce8a__WEBPACK_IMPORTED_MODULE_0__.render),
/* harmony export */   "staticRenderFns": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_create_vue_vue_type_template_id_4d49ce8a__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns)
/* harmony export */ });
/* harmony import */ var _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_create_vue_vue_type_template_id_4d49ce8a__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./create.vue?vue&type=template&id=4d49ce8a */ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=template&id=4d49ce8a");


/***/ }),

/***/ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=template&id=4d49ce8a":
/*!*************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/create.vue?vue&type=template&id=4d49ce8a ***!
  \*************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "render": () => (/* binding */ render),
/* harmony export */   "staticRenderFns": () => (/* binding */ staticRenderFns)
/* harmony export */ });
var render = function () {
  var _vm = this
  var _h = _vm.$createElement
  var _c = _vm._self._c || _h
  return _c(
    "div",
    { staticClass: "main-content mo-page" },
    [
      _c("breadcumb", {
        attrs: { page: "Create Manual Order", folder: "Manual Orders" },
      }),
      _vm._v(" "),
      _vm.isLoading
        ? _c("div", { staticClass: "mo-loading" }, [
            _c("div", { staticClass: "spinner spinner-primary" }),
          ])
        : _c(
            "b-row",
            { staticClass: "mo-form-shell" },
            [
              _c("b-col", { attrs: { lg: "8", md: "12" } }, [
                _c(
                  "div",
                  { staticClass: "mo-card mb-30" },
                  [
                    _c("h3", { staticClass: "mo-card-title" }, [
                      _vm._v("Customer"),
                    ]),
                    _vm._v(" "),
                    _c(
                      "b-row",
                      [
                        _c(
                          "b-col",
                          { attrs: { md: "8", sm: "12" } },
                          [
                            _c(
                              "b-form-group",
                              {
                                attrs: {
                                  label: "Search customer (name, phone, email)",
                                },
                              },
                              [
                                _c(
                                  "v-select",
                                  {
                                    attrs: {
                                      options: _vm.clientOptions,
                                      filterable: false,
                                      loading: _vm.clientSearchLoading,
                                      placeholder:
                                        "Type to search existing customers",
                                    },
                                    on: {
                                      search: _vm.onCustomerSearch,
                                      input: _vm.onClientSelected,
                                    },
                                    scopedSlots: _vm._u([
                                      {
                                        key: "option",
                                        fn: function (option) {
                                          return [
                                            _c(
                                              "div",
                                              {
                                                staticClass: "mo-client-option",
                                              },
                                              [
                                                _c("strong", [
                                                  _vm._v(_vm._s(option.label)),
                                                ]),
                                                _vm._v(" "),
                                                _c("small", [
                                                  _vm._v(
                                                    _vm._s(option.phone) + " "
                                                  ),
                                                  option.email
                                                    ? _c("span", [
                                                        _vm._v(
                                                          "· " +
                                                            _vm._s(option.email)
                                                        ),
                                                      ])
                                                    : _vm._e(),
                                                ]),
                                              ]
                                            ),
                                          ]
                                        },
                                      },
                                    ]),
                                    model: {
                                      value: _vm.selectedClientOption,
                                      callback: function ($$v) {
                                        _vm.selectedClientOption = $$v
                                      },
                                      expression: "selectedClientOption",
                                    },
                                  },
                                  [
                                    _vm._v(" "),
                                    _c("template", { slot: "no-options" }, [
                                      _vm._v(
                                        "Type at least 2 characters to search customers"
                                      ),
                                    ]),
                                  ],
                                  2
                                ),
                              ],
                              1
                            ),
                          ],
                          1
                        ),
                        _vm._v(" "),
                        _c(
                          "b-col",
                          {
                            staticClass: "mo-add-customer-col",
                            attrs: { md: "4", sm: "12" },
                          },
                          [
                            _c(
                              "b-button",
                              {
                                attrs: {
                                  variant: "outline-primary",
                                  block: "",
                                },
                                on: { click: _vm.openNewCustomerModal },
                              },
                              [
                                _c("i", { staticClass: "i-Add-User" }),
                                _vm._v(" Add Customer\n            "),
                              ]
                            ),
                          ],
                          1
                        ),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _vm.order.client_id
                      ? _c(
                          "b-row",
                          [
                            _c(
                              "b-col",
                              { attrs: { md: "6", sm: "12" } },
                              [
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "Customer name" } },
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: _vm.order.customer_name,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.order,
                                            "customer_name",
                                            $$v
                                          )
                                        },
                                        expression: "order.customer_name",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                              ],
                              1
                            ),
                            _vm._v(" "),
                            _c(
                              "b-col",
                              { attrs: { md: "6", sm: "12" } },
                              [
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "Customer phone" } },
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: _vm.order.customer_phone,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.order,
                                            "customer_phone",
                                            $$v
                                          )
                                        },
                                        expression: "order.customer_phone",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                              ],
                              1
                            ),
                            _vm._v(" "),
                            _c(
                              "b-col",
                              { attrs: { md: "6", sm: "12" } },
                              [
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "Customer email" } },
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: _vm.order.customer_email,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.order,
                                            "customer_email",
                                            $$v
                                          )
                                        },
                                        expression: "order.customer_email",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                              ],
                              1
                            ),
                            _vm._v(" "),
                            _c(
                              "b-col",
                              { attrs: { md: "6", sm: "12" } },
                              [
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "City" } },
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: _vm.order.city,
                                        callback: function ($$v) {
                                          _vm.$set(_vm.order, "city", $$v)
                                        },
                                        expression: "order.city",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                              ],
                              1
                            ),
                            _vm._v(" "),
                            _c(
                              "b-col",
                              { attrs: { md: "6", sm: "12" } },
                              [
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "Area" } },
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: _vm.order.area,
                                        callback: function ($$v) {
                                          _vm.$set(_vm.order, "area", $$v)
                                        },
                                        expression: "order.area",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                              ],
                              1
                            ),
                            _vm._v(" "),
                            _c(
                              "b-col",
                              { attrs: { md: "6", sm: "12" } },
                              [
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "Postal code" } },
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: _vm.order.postal_code,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.order,
                                            "postal_code",
                                            $$v
                                          )
                                        },
                                        expression: "order.postal_code",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                              ],
                              1
                            ),
                            _vm._v(" "),
                            _c(
                              "b-col",
                              { attrs: { md: "12" } },
                              [
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "Shipping address" } },
                                  [
                                    _c("b-form-textarea", {
                                      attrs: { rows: "2" },
                                      model: {
                                        value: _vm.order.shipping_address,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.order,
                                            "shipping_address",
                                            $$v
                                          )
                                        },
                                        expression: "order.shipping_address",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                              ],
                              1
                            ),
                            _vm._v(" "),
                            _c("p", { staticClass: "text-muted mo-hint" }, [
                              _vm._v(
                                "\n            Shipping details are editable for this order only and will not change the saved customer record.\n          "
                              ),
                            ]),
                          ],
                          1
                        )
                      : _c("div", { staticClass: "mo-empty-inline" }, [
                          _vm._v("Search and select a customer to continue."),
                        ]),
                  ],
                  1
                ),
                _vm._v(" "),
                _c("div", { staticClass: "mo-card mb-30" }, [
                  _c("h3", { staticClass: "mo-card-title" }, [
                    _vm._v("Products"),
                  ]),
                  _vm._v(" "),
                  !_vm.order.warehouse_id
                    ? _c("div", { staticClass: "mo-empty-inline" }, [
                        _vm._v(
                          "Choose a warehouse on the right to search products."
                        ),
                      ])
                    : _c(
                        "div",
                        {
                          staticClass: "mo-autocomplete",
                          attrs: { id: "mo-product-autocomplete" },
                        },
                        [
                          _c("input", {
                            ref: "productInput",
                            staticClass: "mo-autocomplete-input",
                            attrs: {
                              placeholder:
                                "Scan or search product by name, code, or barcode",
                            },
                            on: {
                              input: _vm.handleProductSearchInput,
                              focus: function ($event) {
                                _vm.productFocused = true
                              },
                              blur: _vm.handleProductBlur,
                            },
                          }),
                          _vm._v(" "),
                          _c(
                            "ul",
                            {
                              directives: [
                                {
                                  name: "show",
                                  rawName: "v-show",
                                  value:
                                    _vm.productFocused &&
                                    _vm.productFilter.length,
                                  expression:
                                    "productFocused && productFilter.length",
                                },
                              ],
                              staticClass: "mo-autocomplete-results",
                            },
                            _vm._l(_vm.productFilter, function (product) {
                              return _c(
                                "li",
                                {
                                  key:
                                    product.id +
                                    "-" +
                                    (product.product_variant_id || 0),
                                  on: {
                                    mousedown: function ($event) {
                                      return _vm.addProduct(product)
                                    },
                                  },
                                },
                                [
                                  _c("img", {
                                    attrs: {
                                      src: "/images/products/" + product.image,
                                      alt: "",
                                      width: "32",
                                      height: "32",
                                    },
                                  }),
                                  _vm._v(" "),
                                  _c(
                                    "span",
                                    { staticClass: "mo-result-name" },
                                    [
                                      _vm._v(_vm._s(product.name) + " "),
                                      _c("small", [
                                        _vm._v(
                                          "(" + _vm._s(product.code) + ")"
                                        ),
                                      ]),
                                    ]
                                  ),
                                  _vm._v(" "),
                                  _c(
                                    "span",
                                    { staticClass: "mo-result-price" },
                                    [
                                      _vm._v(
                                        _vm._s(_vm.currentUser.currency) +
                                          " " +
                                          _vm._s(
                                            _vm.formatNumber(product.Net_price)
                                          )
                                      ),
                                    ]
                                  ),
                                  _vm._v(" "),
                                  _c(
                                    "span",
                                    { staticClass: "mo-result-stock" },
                                    [
                                      _vm._v(
                                        "Stock: " +
                                          _vm._s(
                                            _vm.formatNumber(product.qte_sale)
                                          )
                                      ),
                                    ]
                                  ),
                                ]
                              )
                            }),
                            0
                          ),
                        ]
                      ),
                  _vm._v(" "),
                  _vm.productsLoading
                    ? _c("div", { staticClass: "mo-loading-inline" }, [
                        _c("div", {
                          staticClass: "spinner sm spinner-primary",
                        }),
                      ])
                    : _vm._e(),
                  _vm._v(" "),
                  _c("div", { staticClass: "table-responsive mt-3" }, [
                    _c("table", { staticClass: "table mo-items-table" }, [
                      _c("thead", [
                        _c("tr", [
                          _c("th", [_vm._v("Product")]),
                          _vm._v(" "),
                          _c("th", [_vm._v("SKU")]),
                          _vm._v(" "),
                          _c("th", { staticClass: "text-center" }, [
                            _vm._v("Available"),
                          ]),
                          _vm._v(" "),
                          _c("th", { staticClass: "text-center" }, [
                            _vm._v("Qty"),
                          ]),
                          _vm._v(" "),
                          _c("th", { staticClass: "text-right" }, [
                            _vm._v("Unit Price"),
                          ]),
                          _vm._v(" "),
                          _c("th", { staticClass: "text-right" }, [
                            _vm._v("Discount"),
                          ]),
                          _vm._v(" "),
                          _c("th", { staticClass: "text-right" }, [
                            _vm._v("Tax"),
                          ]),
                          _vm._v(" "),
                          _c("th", { staticClass: "text-right" }, [
                            _vm._v("Line Total"),
                          ]),
                          _vm._v(" "),
                          _c("th"),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c(
                        "tbody",
                        [
                          _vm.items.length === 0
                            ? _c("tr", [
                                _c(
                                  "td",
                                  {
                                    staticClass: "mo-empty-row",
                                    attrs: { colspan: "9" },
                                  },
                                  [_vm._v("No products added yet.")]
                                ),
                              ])
                            : _vm._e(),
                          _vm._v(" "),
                          _vm._l(_vm.items, function (item, index) {
                            return _c("tr", { key: index }, [
                              _c("td", [_vm._v(_vm._s(item.name))]),
                              _vm._v(" "),
                              _c("td", [_vm._v(_vm._s(item.sku))]),
                              _vm._v(" "),
                              _c("td", { staticClass: "text-center" }, [
                                _c(
                                  "span",
                                  {
                                    class: {
                                      "text-danger font-weight-bold":
                                        item.manage_stock &&
                                        item.quantity > item.available_qty,
                                    },
                                  },
                                  [
                                    _vm._v(
                                      "\n                    " +
                                        _vm._s(
                                          _vm.formatNumber(item.available_qty)
                                        ) +
                                        "\n                  "
                                    ),
                                  ]
                                ),
                              ]),
                              _vm._v(" "),
                              _c(
                                "td",
                                { staticClass: "text-center" },
                                [
                                  _c("b-form-input", {
                                    staticClass: "mo-qty-input",
                                    attrs: {
                                      type: "number",
                                      min: "0.01",
                                      step: "0.01",
                                    },
                                    on: {
                                      input: function ($event) {
                                        return _vm.recalcLine(item)
                                      },
                                    },
                                    model: {
                                      value: item.quantity,
                                      callback: function ($$v) {
                                        _vm.$set(item, "quantity", _vm._n($$v))
                                      },
                                      expression: "item.quantity",
                                    },
                                  }),
                                ],
                                1
                              ),
                              _vm._v(" "),
                              _c(
                                "td",
                                { staticClass: "text-right" },
                                [
                                  _c("b-form-input", {
                                    staticClass: "mo-price-input",
                                    attrs: {
                                      type: "number",
                                      min: "0",
                                      step: "0.01",
                                    },
                                    on: {
                                      input: function ($event) {
                                        return _vm.recalcLine(item)
                                      },
                                    },
                                    model: {
                                      value: item.unit_price,
                                      callback: function ($$v) {
                                        _vm.$set(
                                          item,
                                          "unit_price",
                                          _vm._n($$v)
                                        )
                                      },
                                      expression: "item.unit_price",
                                    },
                                  }),
                                ],
                                1
                              ),
                              _vm._v(" "),
                              _c(
                                "td",
                                { staticClass: "text-right" },
                                [
                                  _c("b-form-input", {
                                    staticClass: "mo-price-input",
                                    attrs: {
                                      type: "number",
                                      min: "0",
                                      step: "0.01",
                                    },
                                    on: {
                                      input: function ($event) {
                                        return _vm.recalcLine(item)
                                      },
                                    },
                                    model: {
                                      value: item.discount_amount,
                                      callback: function ($$v) {
                                        _vm.$set(
                                          item,
                                          "discount_amount",
                                          _vm._n($$v)
                                        )
                                      },
                                      expression: "item.discount_amount",
                                    },
                                  }),
                                ],
                                1
                              ),
                              _vm._v(" "),
                              _c(
                                "td",
                                { staticClass: "text-right" },
                                [
                                  _c("b-form-input", {
                                    staticClass: "mo-price-input",
                                    attrs: {
                                      type: "number",
                                      min: "0",
                                      step: "0.01",
                                    },
                                    on: {
                                      input: function ($event) {
                                        return _vm.recalcLine(item)
                                      },
                                    },
                                    model: {
                                      value: item.tax_amount,
                                      callback: function ($$v) {
                                        _vm.$set(
                                          item,
                                          "tax_amount",
                                          _vm._n($$v)
                                        )
                                      },
                                      expression: "item.tax_amount",
                                    },
                                  }),
                                ],
                                1
                              ),
                              _vm._v(" "),
                              _c(
                                "td",
                                { staticClass: "text-right mo-line-total" },
                                [
                                  _vm._v(
                                    _vm._s(_vm.formatNumber(item.line_total))
                                  ),
                                ]
                              ),
                              _vm._v(" "),
                              _c("td", { staticClass: "text-center" }, [
                                _c(
                                  "a",
                                  {
                                    staticClass: "text-danger",
                                    attrs: { href: "#" },
                                    on: {
                                      click: function ($event) {
                                        $event.preventDefault()
                                        return _vm.removeItem(index)
                                      },
                                    },
                                  },
                                  [_c("i", { staticClass: "i-Close-Window" })]
                                ),
                              ]),
                            ])
                          }),
                        ],
                        2
                      ),
                    ]),
                  ]),
                ]),
                _vm._v(" "),
                _c(
                  "div",
                  { staticClass: "mo-card mb-30" },
                  [
                    _c("h3", { staticClass: "mo-card-title" }, [
                      _vm._v("Order Notes"),
                    ]),
                    _vm._v(" "),
                    _c(
                      "b-row",
                      [
                        _c(
                          "b-col",
                          { attrs: { md: "6", sm: "12" } },
                          [
                            _c(
                              "b-form-group",
                              {
                                attrs: {
                                  label: "Order notes (visible on slips)",
                                },
                              },
                              [
                                _c("b-form-textarea", {
                                  attrs: { rows: "2" },
                                  model: {
                                    value: _vm.order.order_notes,
                                    callback: function ($$v) {
                                      _vm.$set(_vm.order, "order_notes", $$v)
                                    },
                                    expression: "order.order_notes",
                                  },
                                }),
                              ],
                              1
                            ),
                          ],
                          1
                        ),
                        _vm._v(" "),
                        _c(
                          "b-col",
                          { attrs: { md: "6", sm: "12" } },
                          [
                            _c(
                              "b-form-group",
                              {
                                attrs: { label: "Internal notes (staff only)" },
                              },
                              [
                                _c("b-form-textarea", {
                                  attrs: { rows: "2" },
                                  model: {
                                    value: _vm.order.internal_notes,
                                    callback: function ($$v) {
                                      _vm.$set(_vm.order, "internal_notes", $$v)
                                    },
                                    expression: "order.internal_notes",
                                  },
                                }),
                              ],
                              1
                            ),
                          ],
                          1
                        ),
                      ],
                      1
                    ),
                  ],
                  1
                ),
              ]),
              _vm._v(" "),
              _c("b-col", { attrs: { lg: "4", md: "12" } }, [
                _c(
                  "div",
                  { staticClass: "mo-card mo-summary-panel mb-30" },
                  [
                    _c("h3", { staticClass: "mo-card-title" }, [
                      _vm._v("Order Summary"),
                    ]),
                    _vm._v(" "),
                    _c(
                      "b-form-group",
                      { attrs: { label: "Warehouse" } },
                      [
                        _c("v-select", {
                          attrs: {
                            reduce: function (w) {
                              return w.value
                            },
                            options: _vm.warehouses.map(function (w) {
                              return { label: w.name, value: w.id }
                            }),
                            placeholder: "Choose warehouse",
                          },
                          on: { input: _vm.onWarehouseChange },
                          model: {
                            value: _vm.order.warehouse_id,
                            callback: function ($$v) {
                              _vm.$set(_vm.order, "warehouse_id", $$v)
                            },
                            expression: "order.warehouse_id",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-form-group",
                      { attrs: { label: "Order date" } },
                      [
                        _c("b-form-input", {
                          attrs: { type: "date" },
                          model: {
                            value: _vm.order.order_date,
                            callback: function ($$v) {
                              _vm.$set(_vm.order, "order_date", $$v)
                            },
                            expression: "order.order_date",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-form-group",
                      { attrs: { label: "Order status" } },
                      [
                        _c("b-form-select", {
                          attrs: { options: _vm.orderStatusOptions },
                          model: {
                            value: _vm.order.order_status,
                            callback: function ($$v) {
                              _vm.$set(_vm.order, "order_status", $$v)
                            },
                            expression: "order.order_status",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-form-group",
                      { attrs: { label: "Payment status" } },
                      [
                        _c("b-form-select", {
                          attrs: { options: _vm.paymentStatusOptions },
                          model: {
                            value: _vm.order.payment_status,
                            callback: function ($$v) {
                              _vm.$set(_vm.order, "payment_status", $$v)
                            },
                            expression: "order.payment_status",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-form-group",
                      { attrs: { label: "Payment method" } },
                      [
                        _c("b-form-select", {
                          attrs: { options: _vm.paymentMethodOptions },
                          model: {
                            value: _vm.order.payment_method,
                            callback: function ($$v) {
                              _vm.$set(_vm.order, "payment_method", $$v)
                            },
                            expression: "order.payment_method",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-row",
                      [
                        _c(
                          "b-col",
                          { attrs: { cols: "7" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Discount type" } },
                              [
                                _c("b-form-select", {
                                  attrs: { options: _vm.discountTypeOptions },
                                  model: {
                                    value: _vm.order.discount_type,
                                    callback: function ($$v) {
                                      _vm.$set(_vm.order, "discount_type", $$v)
                                    },
                                    expression: "order.discount_type",
                                  },
                                }),
                              ],
                              1
                            ),
                          ],
                          1
                        ),
                        _vm._v(" "),
                        _c(
                          "b-col",
                          { attrs: { cols: "5" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Value" } },
                              [
                                _c("b-form-input", {
                                  attrs: {
                                    type: "number",
                                    min: "0",
                                    step: "0.01",
                                    disabled: !_vm.order.discount_type,
                                  },
                                  model: {
                                    value: _vm.order.discount_value,
                                    callback: function ($$v) {
                                      _vm.$set(
                                        _vm.order,
                                        "discount_value",
                                        _vm._n($$v)
                                      )
                                    },
                                    expression: "order.discount_value",
                                  },
                                }),
                              ],
                              1
                            ),
                          ],
                          1
                        ),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-form-group",
                      { attrs: { label: "Shipping charges" } },
                      [
                        _c("b-form-input", {
                          attrs: { type: "number", min: "0", step: "0.01" },
                          model: {
                            value: _vm.order.shipping_charges,
                            callback: function ($$v) {
                              _vm.$set(
                                _vm.order,
                                "shipping_charges",
                                _vm._n($$v)
                              )
                            },
                            expression: "order.shipping_charges",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-form-group",
                      { attrs: { label: "Paid amount" } },
                      [
                        _c("b-form-input", {
                          attrs: { type: "number", min: "0", step: "0.01" },
                          model: {
                            value: _vm.order.paid_amount,
                            callback: function ($$v) {
                              _vm.$set(_vm.order, "paid_amount", _vm._n($$v))
                            },
                            expression: "order.paid_amount",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c("div", { staticClass: "mo-totals" }, [
                      _c("div", { staticClass: "mo-totals-row" }, [
                        _c("span", [_vm._v("Subtotal")]),
                        _c("strong", [
                          _vm._v(_vm._s(_vm.formatMoney(_vm.totals.subtotal))),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c("div", { staticClass: "mo-totals-row" }, [
                        _c("span", [_vm._v("Discount")]),
                        _c("strong", [
                          _vm._v(
                            "-" +
                              _vm._s(
                                _vm.formatMoney(_vm.totals.discount_amount)
                              )
                          ),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c("div", { staticClass: "mo-totals-row" }, [
                        _c("span", [_vm._v("Tax")]),
                        _c("strong", [
                          _vm._v(
                            _vm._s(_vm.formatMoney(_vm.totals.tax_amount))
                          ),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c("div", { staticClass: "mo-totals-row" }, [
                        _c("span", [_vm._v("Shipping")]),
                        _c("strong", [
                          _vm._v(
                            _vm._s(
                              _vm.formatMoney(_vm.order.shipping_charges || 0)
                            )
                          ),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c(
                        "div",
                        { staticClass: "mo-totals-row mo-grand-total" },
                        [
                          _c("span", [_vm._v("Grand Total")]),
                          _c("strong", [
                            _vm._v(
                              _vm._s(_vm.formatMoney(_vm.totals.grand_total))
                            ),
                          ]),
                        ]
                      ),
                      _vm._v(" "),
                      _c("div", { staticClass: "mo-totals-row" }, [
                        _c("span", [_vm._v("Paid")]),
                        _c("strong", [
                          _vm._v(
                            _vm._s(_vm.formatMoney(_vm.order.paid_amount || 0))
                          ),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c("div", { staticClass: "mo-totals-row" }, [
                        _c("span", [_vm._v("Due")]),
                        _c("strong", [
                          _vm._v(
                            _vm._s(_vm.formatMoney(_vm.totals.due_amount))
                          ),
                        ]),
                      ]),
                    ]),
                    _vm._v(" "),
                    _c(
                      "div",
                      { staticClass: "mo-summary-actions" },
                      [
                        _c(
                          "b-button",
                          {
                            attrs: {
                              variant: "light",
                              block: "",
                              disabled: _vm.submitting,
                            },
                            on: { click: _vm.clearOrder },
                          },
                          [
                            _c("i", { staticClass: "i-Reload" }),
                            _vm._v(" Clear\n          "),
                          ]
                        ),
                        _vm._v(" "),
                        _c(
                          "b-button",
                          {
                            attrs: {
                              variant: "outline-primary",
                              block: "",
                              disabled: _vm.submitting,
                            },
                            on: {
                              click: function ($event) {
                                return _vm.submitOrder("draft")
                              },
                            },
                          },
                          [
                            _vm.submitting
                              ? _c("span", {
                                  staticClass:
                                    "spinner-border spinner-border-sm mr-2",
                                })
                              : _vm._e(),
                            _vm._v("\n            Save Draft\n          "),
                          ]
                        ),
                        _vm._v(" "),
                        _c(
                          "b-button",
                          {
                            attrs: {
                              variant: "primary",
                              block: "",
                              disabled: _vm.submitting,
                            },
                            on: {
                              click: function ($event) {
                                return _vm.submitOrder("confirmed")
                              },
                            },
                          },
                          [
                            _vm.submitting
                              ? _c("span", {
                                  staticClass:
                                    "spinner-border spinner-border-sm mr-2",
                                })
                              : _vm._e(),
                            _vm._v("\n            Confirm Order\n          "),
                          ]
                        ),
                      ],
                      1
                    ),
                  ],
                  1
                ),
              ]),
            ],
            1
          ),
      _vm._v(" "),
      _c(
        "validation-observer",
        { ref: "customerFormObserver" },
        [
          _c(
            "b-modal",
            {
              attrs: {
                "hide-footer": "",
                size: "lg",
                id: "mo-new-customer-modal",
                title: "Add Customer",
              },
            },
            [
              _c(
                "b-form",
                {
                  on: {
                    submit: function ($event) {
                      $event.preventDefault()
                      return _vm.submitNewCustomer.apply(null, arguments)
                    },
                  },
                },
                [
                  _c(
                    "b-row",
                    [
                      _c(
                        "b-col",
                        { attrs: { md: "6", sm: "12" } },
                        [
                          _c("validation-provider", {
                            attrs: { name: "Name", rules: "required" },
                            scopedSlots: _vm._u([
                              {
                                key: "default",
                                fn: function (ref) {
                                  var valid = ref.valid
                                  var errors = ref.errors
                                  return [
                                    _c(
                                      "b-form-group",
                                      { attrs: { label: "Customer name *" } },
                                      [
                                        _c("b-form-input", {
                                          attrs: {
                                            state: errors[0]
                                              ? false
                                              : valid
                                              ? true
                                              : null,
                                          },
                                          model: {
                                            value: _vm.newClient.name,
                                            callback: function ($$v) {
                                              _vm.$set(
                                                _vm.newClient,
                                                "name",
                                                $$v
                                              )
                                            },
                                            expression: "newClient.name",
                                          },
                                        }),
                                        _vm._v(" "),
                                        _c("b-form-invalid-feedback", [
                                          _vm._v(_vm._s(errors[0])),
                                        ]),
                                      ],
                                      1
                                    ),
                                  ]
                                },
                              },
                            ]),
                          }),
                        ],
                        1
                      ),
                      _vm._v(" "),
                      _c(
                        "b-col",
                        { attrs: { md: "6", sm: "12" } },
                        [
                          _c("validation-provider", {
                            attrs: { name: "Phone", rules: "required" },
                            scopedSlots: _vm._u([
                              {
                                key: "default",
                                fn: function (ref) {
                                  var valid = ref.valid
                                  var errors = ref.errors
                                  return [
                                    _c(
                                      "b-form-group",
                                      { attrs: { label: "Phone *" } },
                                      [
                                        _c("b-form-input", {
                                          attrs: {
                                            state: errors[0]
                                              ? false
                                              : valid
                                              ? true
                                              : null,
                                          },
                                          model: {
                                            value: _vm.newClient.phone,
                                            callback: function ($$v) {
                                              _vm.$set(
                                                _vm.newClient,
                                                "phone",
                                                $$v
                                              )
                                            },
                                            expression: "newClient.phone",
                                          },
                                        }),
                                        _vm._v(" "),
                                        _c("b-form-invalid-feedback", [
                                          _vm._v(_vm._s(errors[0])),
                                        ]),
                                      ],
                                      1
                                    ),
                                  ]
                                },
                              },
                            ]),
                          }),
                        ],
                        1
                      ),
                      _vm._v(" "),
                      _c(
                        "b-col",
                        { attrs: { md: "6", sm: "12" } },
                        [
                          _c(
                            "b-form-group",
                            { attrs: { label: "Email" } },
                            [
                              _c("b-form-input", {
                                model: {
                                  value: _vm.newClient.email,
                                  callback: function ($$v) {
                                    _vm.$set(_vm.newClient, "email", $$v)
                                  },
                                  expression: "newClient.email",
                                },
                              }),
                            ],
                            1
                          ),
                        ],
                        1
                      ),
                      _vm._v(" "),
                      _c(
                        "b-col",
                        { attrs: { md: "6", sm: "12" } },
                        [
                          _c(
                            "b-form-group",
                            { attrs: { label: "City" } },
                            [
                              _c("b-form-input", {
                                model: {
                                  value: _vm.newClient.city,
                                  callback: function ($$v) {
                                    _vm.$set(_vm.newClient, "city", $$v)
                                  },
                                  expression: "newClient.city",
                                },
                              }),
                            ],
                            1
                          ),
                        ],
                        1
                      ),
                      _vm._v(" "),
                      _c(
                        "b-col",
                        { attrs: { md: "12" } },
                        [
                          _c(
                            "b-form-group",
                            { attrs: { label: "Address" } },
                            [
                              _c("b-form-textarea", {
                                attrs: { rows: "2" },
                                model: {
                                  value: _vm.newClient.adresse,
                                  callback: function ($$v) {
                                    _vm.$set(_vm.newClient, "adresse", $$v)
                                  },
                                  expression: "newClient.adresse",
                                },
                              }),
                            ],
                            1
                          ),
                        ],
                        1
                      ),
                    ],
                    1
                  ),
                  _vm._v(" "),
                  _c(
                    "div",
                    { staticClass: "modal-footer px-0 pb-0" },
                    [
                      _c(
                        "b-button",
                        {
                          attrs: { variant: "light" },
                          on: {
                            click: function ($event) {
                              return _vm.$bvModal.hide("mo-new-customer-modal")
                            },
                          },
                        },
                        [_vm._v("Cancel")]
                      ),
                      _vm._v(" "),
                      _c(
                        "b-button",
                        {
                          attrs: {
                            type: "submit",
                            variant: "primary",
                            disabled: _vm.submittingClient,
                          },
                        },
                        [_vm._v("Save Customer")]
                      ),
                    ],
                    1
                  ),
                ],
                1
              ),
            ],
            1
          ),
        ],
        1
      ),
    ],
    1
  )
}
var staticRenderFns = []
render._withStripped = true



/***/ })

}]);