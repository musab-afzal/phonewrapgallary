"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["manual_orders_list"],{

/***/ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/NotAuthorize.vue?vue&type=script&lang=js":
/*!************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/NotAuthorize.vue?vue&type=script&lang=js ***!
  \************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
//
//
//
//
//
//
//
//
//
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
    // if no subcomponents specify a metaInfo.title, this title will be used
    title: "403 Not Authorized"
  }
});

/***/ }),

/***/ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=script&lang=js":
/*!*******************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=script&lang=js ***!
  \*******************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var vuex__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! vuex */ "./node_modules/vuex/dist/vuex.esm.js");
/* harmony import */ var nprogress__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! nprogress */ "./node_modules/nprogress/nprogress.js");
/* harmony import */ var nprogress__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(nprogress__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _NotAuthorize__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../NotAuthorize */ "./resources/src/views/app/pages/NotAuthorize.vue");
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




/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({
  metaInfo: {
    title: "Manual Orders & Dispatch"
  },
  components: {
    NotAuthorize: _NotAuthorize__WEBPACK_IMPORTED_MODULE_1__["default"]
  },
  data: function data() {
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
      orderStatusOptions: [{
        value: "",
        text: "All Order Statuses"
      }, {
        value: "draft",
        text: "Draft"
      }, {
        value: "confirmed",
        text: "Confirmed"
      }, {
        value: "ready_to_dispatch",
        text: "Ready to Dispatch"
      }, {
        value: "dispatched",
        text: "Dispatched"
      }, {
        value: "delivered",
        text: "Delivered"
      }, {
        value: "cancelled",
        text: "Cancelled"
      }, {
        value: "returned",
        text: "Returned"
      }],
      paymentStatusOptions: [{
        value: "",
        text: "All Payment Statuses"
      }, {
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
      }, {
        value: "refunded",
        text: "Refunded"
      }]
    };
  },
  computed: _objectSpread({}, (0,vuex__WEBPACK_IMPORTED_MODULE_2__.mapGetters)(["currentUserPermissions", "currentUser"])),
  created: function created() {
    if (this.currentUserPermissions && this.currentUserPermissions.includes("manual_orders_view")) {
      this.fetchBootstrap();
    }
  },
  beforeDestroy: function beforeDestroy() {
    clearTimeout(this.searchTimer);
  },
  methods: {
    can: function can(action) {
      return !!this.permissions[action];
    },
    fetchBootstrap: function fetchBootstrap() {
      var _this = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      axios.get("manual_orders_bootstrap").then(function (response) {
        _this.warehouses = response.data.warehouses || [];
        _this.permissions = response.data.permissions || {};
        _this.reload();
      })["catch"](function () {
        return _this.makeToast("danger", "Unable to load Manual Orders.", "Failed");
      })["finally"](function () {
        return nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    reload: function reload() {
      this.fetchSummary();
      this.fetchOrders(1);
    },
    fetchSummary: function fetchSummary() {
      var _this2 = this;
      axios.get("manual_orders_summary", {
        params: {
          warehouse_id: this.warehouse_id
        }
      }).then(function (response) {
        _this2.summary = response.data;
      });
    },
    fetchOrders: function fetchOrders(page) {
      var _this3 = this;
      this.currentPage = page || this.currentPage;
      this.loading = true;
      axios.get("manual_orders", {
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
      }).then(function (response) {
        _this3.orders = response.data.orders;
        _this3.totalRows = response.data.totalRows;
      })["catch"](function () {
        return _this3.makeToast("danger", "Unable to load orders.", "Failed");
      })["finally"](function () {
        _this3.loading = false;
      });
    },
    debouncedFetch: function debouncedFetch() {
      var _this4 = this;
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(function () {
        return _this4.fetchOrders(1);
      }, 400);
    },
    filterByStatus: function filterByStatus(status) {
      this.filters.order_status = status;
      this.fetchOrders(1);
    },
    resetFilters: function resetFilters() {
      this.search = "";
      this.filters = {
        order_status: "",
        payment_status: "",
        date_from: "",
        date_to: ""
      };
      this.fetchOrders(1);
    },
    onPageChange: function onPageChange(page) {
      this.fetchOrders(page);
    },
    confirmOrder: function confirmOrder(order) {
      var _this5 = this;
      this.$swal({
        title: "Confirm this order?",
        text: "Stock will be deducted for warehouse " + order.warehouse_name + ".",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Confirm Order"
      }).then(function (result) {
        if (!result.value) return;
        axios.post("manual_orders/" + order.id + "/confirm").then(function () {
          _this5.makeToast("success", "Order confirmed and stock updated.", "Success");
          _this5.reload();
        })["catch"](function (error) {
          return _this5.makeToast("danger", _this5.errorMessage(error), "Failed");
        });
      });
    },
    markReady: function markReady(order) {
      var _this6 = this;
      axios.post("manual_orders/" + order.id + "/mark_ready").then(function () {
        _this6.makeToast("success", "Order marked ready to dispatch.", "Success");
        _this6.reload();
      })["catch"](function (error) {
        return _this6.makeToast("danger", _this6.errorMessage(error), "Failed");
      });
    },
    duplicateOrder: function duplicateOrder(order) {
      var _this7 = this;
      axios.post("manual_orders/" + order.id + "/duplicate").then(function (response) {
        _this7.makeToast("success", "Order duplicated as " + response.data.order_number + ".", "Success");
        _this7.reload();
      })["catch"](function (error) {
        return _this7.makeToast("danger", _this7.errorMessage(error), "Failed");
      });
    },
    cancelOrder: function cancelOrder(order) {
      var _this8 = this;
      this.$swal({
        title: "Cancel this order?",
        text: "Stock will be restored if it was already deducted.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Cancel Order"
      }).then(function (result) {
        if (!result.value) return;
        axios.post("manual_orders/" + order.id + "/cancel").then(function () {
          _this8.makeToast("success", "Order cancelled.", "Success");
          _this8.reload();
        })["catch"](function (error) {
          return _this8.makeToast("danger", _this8.errorMessage(error), "Failed");
        });
      });
    },
    deleteOrder: function deleteOrder(order) {
      var _this9 = this;
      this.$swal({
        title: "Delete this draft order?",
        text: "This action cannot be undone.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Delete"
      }).then(function (result) {
        if (!result.value) return;
        axios["delete"]("manual_orders/" + order.id).then(function () {
          _this9.makeToast("success", "Draft order deleted.", "Success");
          _this9.reload();
        })["catch"](function (error) {
          return _this9.makeToast("danger", _this9.errorMessage(error), "Failed");
        });
      });
    },
    downloadOrderSlip: function downloadOrderSlip(order) {
      this.downloadPdf("manual_orders/" + order.id + "/order_slip_pdf", "Order-" + order.order_number + ".pdf");
    },
    downloadPackingSlip: function downloadPackingSlip(order) {
      this.downloadPdf("manual_orders/" + order.id + "/packing_slip_pdf", "Packing-Slip-" + order.order_number + ".pdf");
    },
    downloadPdf: function downloadPdf(url, filename) {
      var _this0 = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      axios.get(url, {
        responseType: "blob"
      }).then(function (response) {
        var blobUrl = window.URL.createObjectURL(new Blob([response.data]));
        var link = document.createElement("a");
        link.href = blobUrl;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
      })["catch"](function () {
        return _this0.makeToast("danger", "Unable to generate the PDF.", "Failed");
      })["finally"](function () {
        return nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    label: function label(value) {
      if (!value) return "-";
      return value.split("_").map(function (w) {
        return w.charAt(0).toUpperCase() + w.slice(1);
      }).join(" ");
    },
    formatDate: function formatDate(value) {
      if (!value) return "-";
      return ("" + value).slice(0, 10);
    },
    formatMoney: function formatMoney(value) {
      var amount = Number(value || 0);
      return (this.currentUser && this.currentUser.currency ? this.currentUser.currency + " " : "") + amount.toFixed(2);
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
      return "Something went wrong.";
    }
  }
});

/***/ }),

/***/ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss":
/*!**********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss ***!
  \**********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
___CSS_LOADER_EXPORT___.push([module.id, ".mo-page {\n  background: #f8f7fb;\n}\n.mo-shell {\n  color: #1f2937;\n}\n.mo-toolbar,\n.mo-card,\n.mo-summary-card {\n  background: #ffffff;\n  border: 1px solid rgba(17, 24, 39, 0.08);\n  border-radius: 8px;\n  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.06);\n}\n.mo-toolbar {\n  display: flex;\n  justify-content: space-between;\n  gap: 16px;\n  align-items: center;\n  padding: 20px 22px;\n  margin-bottom: 18px;\n  flex-wrap: wrap;\n}\n.mo-toolbar h2 {\n  margin: 0;\n  color: #1f2937;\n  font-weight: 700;\n}\n.mo-kicker,\n.mo-support {\n  margin: 0;\n  color: #6b7280;\n  font-size: 13px;\n}\n.mo-toolbar-actions {\n  display: flex;\n  gap: 12px;\n  align-items: end;\n}\n.mo-toolbar-actions .v-select {\n  min-width: 220px;\n}\n.mo-primary-action,\n.mo-neutral-action {\n  min-height: 38px;\n}\n.mo-summary-grid {\n  display: grid;\n  grid-template-columns: repeat(6, minmax(0, 1fr));\n  gap: 14px;\n  margin-bottom: 18px;\n}\n.mo-summary-card {\n  padding: 16px;\n  text-align: left;\n  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;\n}\nbutton.mo-summary-card {\n  cursor: pointer;\n}\n.mo-summary-card:hover {\n  transform: translateY(-1px);\n  box-shadow: 0 16px 34px rgba(31, 41, 55, 0.09);\n}\n.mo-summary-label {\n  display: block;\n  color: #6b7280;\n  font-size: 12px;\n  margin-bottom: 8px;\n}\n.mo-summary-card strong {\n  display: block;\n  font-size: 20px;\n  color: #1f2937;\n}\n.mo-summary-cod strong {\n  color: #b45309;\n}\n.mo-card {\n  padding: 18px;\n}\n.mo-filter-grid {\n  margin-bottom: 14px;\n}\n.mo-table-wrap {\n  overflow-x: auto;\n}\n.mo-table {\n  min-width: 1100px;\n  margin-bottom: 0;\n}\n.mo-table th {\n  font-size: 11px;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n  color: #6b7280;\n  border-top: 0;\n  border-bottom-width: 1px;\n  white-space: nowrap;\n}\n.mo-table td {\n  vertical-align: middle;\n  font-size: 13px;\n}\n.mo-link {\n  font-weight: 700;\n}\n.mo-badge {\n  display: inline-flex;\n  align-items: center;\n  border-radius: 999px;\n  padding: 4px 9px;\n  font-size: 11px;\n  font-weight: 700;\n  white-space: nowrap;\n  background: #f3f4f6;\n  color: #4b5563;\n}\n.mo-badge.status-draft {\n  background: #f3f4f6;\n  color: #4b5563;\n}\n.mo-badge.status-confirmed {\n  background: #dbeafe;\n  color: #1d4ed8;\n}\n.mo-badge.status-ready_to_dispatch {\n  background: #fef3c7;\n  color: #92400e;\n}\n.mo-badge.status-dispatched,\n.mo-badge.dispatch-handed_to_courier,\n.mo-badge.dispatch-in_transit {\n  background: #ede9fe;\n  color: #6d28d9;\n}\n.mo-badge.status-delivered,\n.mo-badge.dispatch-delivered,\n.mo-badge.payment-paid {\n  background: #dcfce7;\n  color: #15803d;\n}\n.mo-badge.status-cancelled,\n.mo-badge.status-returned,\n.mo-badge.dispatch-failed,\n.mo-badge.dispatch-returned {\n  background: #fee2e2;\n  color: #b91c1c;\n}\n.mo-badge.payment-unpaid {\n  background: #fee2e2;\n  color: #b91c1c;\n}\n.mo-badge.payment-partial {\n  background: #fef3c7;\n  color: #92400e;\n}\n.mo-badge.payment-cod {\n  background: #e0e7ff;\n  color: #3730a3;\n}\n.mo-badge.dispatch-pending,\n.mo-badge.dispatch-packed {\n  background: #f3f4f6;\n  color: #4b5563;\n}\n.mo-empty {\n  text-align: center;\n  padding: 40px 12px;\n  color: #6b7280;\n}\n.mo-empty i {\n  display: block;\n  font-size: 30px;\n  color: #111827;\n  margin-bottom: 8px;\n}\n.mo-skeleton-list {\n  display: grid;\n  gap: 10px;\n}\n.mo-skeleton {\n  min-height: 44px;\n  border-radius: 8px;\n  background: linear-gradient(90deg, #f3f4f6 25%, #eceef2 37%, #f3f4f6 63%);\n  background-size: 400% 100%;\n  animation: moSkeleton 1.1s ease infinite;\n}\n@keyframes moSkeleton {\n0% {\n    background-position: 100% 50%;\n}\n100% {\n    background-position: 0 50%;\n}\n}\n.mo-pagination-wrap {\n  margin-top: 14px;\n}\n@media (max-width: 1200px) {\n.mo-summary-grid {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n}\n}\n@media (max-width: 991.98px) {\n.mo-toolbar {\n    flex-direction: column;\n    align-items: stretch;\n}\n.mo-toolbar-actions {\n    flex-direction: column;\n    align-items: stretch;\n}\n.mo-toolbar-actions .v-select {\n    min-width: 0;\n}\n}\n@media (max-width: 575.98px) {\n.mo-summary-grid {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n.mo-card {\n    padding: 14px;\n}\n}", ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss":
/*!**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss ***!
  \**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! !../../../../../../node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js */ "./node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_index_vue_vue_type_style_index_0_id_3b04d2b4_lang_scss__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! !!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss */ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss");

            

var options = {};

options.insert = "head";
options.singleton = false;

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_index_vue_vue_type_style_index_0_id_3b04d2b4_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"], options);



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_index_vue_vue_type_style_index_0_id_3b04d2b4_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"].locals || {});

/***/ }),

/***/ "./resources/src/views/app/pages/NotAuthorize.vue":
/*!********************************************************!*\
  !*** ./resources/src/views/app/pages/NotAuthorize.vue ***!
  \********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _NotAuthorize_vue_vue_type_template_id_0c8ffad3__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./NotAuthorize.vue?vue&type=template&id=0c8ffad3 */ "./resources/src/views/app/pages/NotAuthorize.vue?vue&type=template&id=0c8ffad3");
/* harmony import */ var _NotAuthorize_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./NotAuthorize.vue?vue&type=script&lang=js */ "./resources/src/views/app/pages/NotAuthorize.vue?vue&type=script&lang=js");
/* harmony import */ var _node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! !../../../../../node_modules/vue-loader/lib/runtime/componentNormalizer.js */ "./node_modules/vue-loader/lib/runtime/componentNormalizer.js");





/* normalize component */
;
var component = (0,_node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_2__["default"])(
  _NotAuthorize_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__["default"],
  _NotAuthorize_vue_vue_type_template_id_0c8ffad3__WEBPACK_IMPORTED_MODULE_0__.render,
  _NotAuthorize_vue_vue_type_template_id_0c8ffad3__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* hot reload */
if (false) { var api; }
component.options.__file = "resources/src/views/app/pages/NotAuthorize.vue"
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (component.exports);

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/index.vue":
/*!***************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/index.vue ***!
  \***************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _index_vue_vue_type_template_id_3b04d2b4__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./index.vue?vue&type=template&id=3b04d2b4 */ "./resources/src/views/app/pages/manual_orders/index.vue?vue&type=template&id=3b04d2b4");
/* harmony import */ var _index_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./index.vue?vue&type=script&lang=js */ "./resources/src/views/app/pages/manual_orders/index.vue?vue&type=script&lang=js");
/* harmony import */ var _index_vue_vue_type_style_index_0_id_3b04d2b4_lang_scss__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss */ "./resources/src/views/app/pages/manual_orders/index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss");
/* harmony import */ var _node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! !../../../../../../node_modules/vue-loader/lib/runtime/componentNormalizer.js */ "./node_modules/vue-loader/lib/runtime/componentNormalizer.js");



;


/* normalize component */

var component = (0,_node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _index_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__["default"],
  _index_vue_vue_type_template_id_3b04d2b4__WEBPACK_IMPORTED_MODULE_0__.render,
  _index_vue_vue_type_template_id_3b04d2b4__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* hot reload */
if (false) { var api; }
component.options.__file = "resources/src/views/app/pages/manual_orders/index.vue"
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (component.exports);

/***/ }),

/***/ "./resources/src/views/app/pages/NotAuthorize.vue?vue&type=script&lang=js":
/*!********************************************************************************!*\
  !*** ./resources/src/views/app/pages/NotAuthorize.vue?vue&type=script&lang=js ***!
  \********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_NotAuthorize_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./NotAuthorize.vue?vue&type=script&lang=js */ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/NotAuthorize.vue?vue&type=script&lang=js");
 /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_NotAuthorize_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__["default"]); 

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/index.vue?vue&type=script&lang=js":
/*!***************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/index.vue?vue&type=script&lang=js ***!
  \***************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_index_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./index.vue?vue&type=script&lang=js */ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=script&lang=js");
 /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_index_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__["default"]); 

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss":
/*!************************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss ***!
  \************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _node_modules_style_loader_dist_cjs_js_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_index_vue_vue_type_style_index_0_id_3b04d2b4_lang_scss__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/style-loader/dist/cjs.js!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss */ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=style&index=0&id=3b04d2b4&lang=scss");


/***/ }),

/***/ "./resources/src/views/app/pages/NotAuthorize.vue?vue&type=template&id=0c8ffad3":
/*!**************************************************************************************!*\
  !*** ./resources/src/views/app/pages/NotAuthorize.vue?vue&type=template&id=0c8ffad3 ***!
  \**************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "render": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_NotAuthorize_vue_vue_type_template_id_0c8ffad3__WEBPACK_IMPORTED_MODULE_0__.render),
/* harmony export */   "staticRenderFns": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_NotAuthorize_vue_vue_type_template_id_0c8ffad3__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns)
/* harmony export */ });
/* harmony import */ var _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_NotAuthorize_vue_vue_type_template_id_0c8ffad3__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./NotAuthorize.vue?vue&type=template&id=0c8ffad3 */ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/NotAuthorize.vue?vue&type=template&id=0c8ffad3");


/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/index.vue?vue&type=template&id=3b04d2b4":
/*!*********************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/index.vue?vue&type=template&id=3b04d2b4 ***!
  \*********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "render": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_index_vue_vue_type_template_id_3b04d2b4__WEBPACK_IMPORTED_MODULE_0__.render),
/* harmony export */   "staticRenderFns": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_index_vue_vue_type_template_id_3b04d2b4__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns)
/* harmony export */ });
/* harmony import */ var _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_index_vue_vue_type_template_id_3b04d2b4__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./index.vue?vue&type=template&id=3b04d2b4 */ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=template&id=3b04d2b4");


/***/ }),

/***/ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/NotAuthorize.vue?vue&type=template&id=0c8ffad3":
/*!*****************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/NotAuthorize.vue?vue&type=template&id=0c8ffad3 ***!
  \*****************************************************************************************************************************************************************************************************************************/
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
    "b-row",
    [
      _c("b-col", [
        _c("div", { staticClass: "not-found-wrap text-center" }, [
          _c("h1", { staticClass: "text-60" }, [
            _vm._v("\n        403\n      "),
          ]),
          _vm._v(" "),
          _c("p", { staticClass: "text-36 subheading mb-3" }, [
            _vm._v(_vm._s(_vm.$t("Error"))),
          ]),
          _vm._v(" "),
          _c("p", { staticClass: "mb-5  text-muted text-18" }, [
            _vm._v(
              "\n        " +
                _vm._s(_vm.$t("you_are_not_authorized")) +
                "\n      "
            ),
          ]),
          _vm._v(" "),
          _c(
            "a",
            {
              staticClass: "btn btn-lg btn-primary btn-rounded",
              attrs: { href: "/" },
            },
            [_vm._v(_vm._s(_vm.$t("Go_back_to_home")))]
          ),
        ]),
      ]),
    ],
    1
  )
}
var staticRenderFns = []
render._withStripped = true



/***/ }),

/***/ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=template&id=3b04d2b4":
/*!************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/index.vue?vue&type=template&id=3b04d2b4 ***!
  \************************************************************************************************************************************************************************************************************************************/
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
        attrs: { page: "Manual Orders & Dispatch", folder: "Apps" },
      }),
      _vm._v(" "),
      _vm.currentUserPermissions &&
      _vm.currentUserPermissions.includes("manual_orders_view")
        ? _c("div", { staticClass: "mo-shell" }, [
            _c("div", { staticClass: "mo-toolbar" }, [
              _vm._m(0),
              _vm._v(" "),
              _c(
                "div",
                { staticClass: "mo-toolbar-actions" },
                [
                  _c(
                    "b-form-group",
                    {
                      staticClass: "mb-0",
                      attrs: {
                        label: "Warehouse",
                        "label-for": "mo-warehouse",
                      },
                    },
                    [
                      _c("v-select", {
                        attrs: {
                          id: "mo-warehouse",
                          reduce: function (warehouse) {
                            return warehouse.value
                          },
                          options: _vm.warehouses.map(function (w) {
                            return { label: w.name, value: w.id }
                          }),
                          placeholder: "All Warehouses",
                        },
                        on: { input: _vm.reload },
                        model: {
                          value: _vm.warehouse_id,
                          callback: function ($$v) {
                            _vm.warehouse_id = $$v
                          },
                          expression: "warehouse_id",
                        },
                      }),
                    ],
                    1
                  ),
                  _vm._v(" "),
                  _vm.can("create")
                    ? _c(
                        "b-button",
                        {
                          staticClass: "mo-primary-action",
                          attrs: {
                            variant: "primary",
                            to: "/app/manual-orders/create",
                          },
                        },
                        [
                          _c("i", { staticClass: "i-Add" }),
                          _vm._v("\n          New Order\n        "),
                        ]
                      )
                    : _vm._e(),
                ],
                1
              ),
            ]),
            _vm._v(" "),
            _c("div", { staticClass: "mo-summary-grid" }, [
              _c(
                "button",
                {
                  staticClass: "mo-summary-card",
                  attrs: { type: "button" },
                  on: {
                    click: function ($event) {
                      return _vm.filterByStatus("")
                    },
                  },
                },
                [
                  _c("span", { staticClass: "mo-summary-label" }, [
                    _vm._v("Total Orders"),
                  ]),
                  _vm._v(" "),
                  _c("strong", [_vm._v(_vm._s(_vm.summary.total_orders))]),
                ]
              ),
              _vm._v(" "),
              _c(
                "button",
                {
                  staticClass: "mo-summary-card",
                  attrs: { type: "button" },
                  on: {
                    click: function ($event) {
                      return _vm.filterByStatus("draft")
                    },
                  },
                },
                [
                  _c("span", { staticClass: "mo-summary-label" }, [
                    _vm._v("Draft"),
                  ]),
                  _vm._v(" "),
                  _c("strong", [_vm._v(_vm._s(_vm.summary.draft_orders))]),
                ]
              ),
              _vm._v(" "),
              _c(
                "button",
                {
                  staticClass: "mo-summary-card",
                  attrs: { type: "button" },
                  on: {
                    click: function ($event) {
                      return _vm.filterByStatus("ready_to_dispatch")
                    },
                  },
                },
                [
                  _c("span", { staticClass: "mo-summary-label" }, [
                    _vm._v("Ready to Dispatch"),
                  ]),
                  _vm._v(" "),
                  _c("strong", [_vm._v(_vm._s(_vm.summary.ready_to_dispatch))]),
                ]
              ),
              _vm._v(" "),
              _c(
                "button",
                {
                  staticClass: "mo-summary-card",
                  attrs: { type: "button" },
                  on: {
                    click: function ($event) {
                      return _vm.filterByStatus("dispatched")
                    },
                  },
                },
                [
                  _c("span", { staticClass: "mo-summary-label" }, [
                    _vm._v("Dispatched"),
                  ]),
                  _vm._v(" "),
                  _c("strong", [_vm._v(_vm._s(_vm.summary.dispatched))]),
                ]
              ),
              _vm._v(" "),
              _c(
                "button",
                {
                  staticClass: "mo-summary-card",
                  attrs: { type: "button" },
                  on: {
                    click: function ($event) {
                      return _vm.filterByStatus("delivered")
                    },
                  },
                },
                [
                  _c("span", { staticClass: "mo-summary-label" }, [
                    _vm._v("Delivered"),
                  ]),
                  _vm._v(" "),
                  _c("strong", [_vm._v(_vm._s(_vm.summary.delivered))]),
                ]
              ),
              _vm._v(" "),
              _c("div", { staticClass: "mo-summary-card mo-summary-cod" }, [
                _c("span", { staticClass: "mo-summary-label" }, [
                  _vm._v("Pending COD Amount"),
                ]),
                _vm._v(" "),
                _c("strong", [
                  _vm._v(
                    _vm._s(_vm.formatMoney(_vm.summary.pending_cod_amount))
                  ),
                ]),
              ]),
            ]),
            _vm._v(" "),
            _c(
              "div",
              { staticClass: "mo-card" },
              [
                _c(
                  "b-row",
                  { staticClass: "mo-filter-grid" },
                  [
                    _c(
                      "b-col",
                      { attrs: { md: "3", sm: "12" } },
                      [
                        _c("b-form-input", {
                          attrs: {
                            placeholder:
                              "Search order #, customer, phone, product, tracking#",
                          },
                          on: { input: _vm.debouncedFetch },
                          model: {
                            value: _vm.search,
                            callback: function ($$v) {
                              _vm.search = $$v
                            },
                            expression: "search",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-col",
                      { attrs: { md: "2", sm: "6" } },
                      [
                        _c("b-form-select", {
                          attrs: { options: _vm.orderStatusOptions },
                          on: {
                            change: function ($event) {
                              return _vm.fetchOrders(1)
                            },
                          },
                          model: {
                            value: _vm.filters.order_status,
                            callback: function ($$v) {
                              _vm.$set(_vm.filters, "order_status", $$v)
                            },
                            expression: "filters.order_status",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-col",
                      { attrs: { md: "2", sm: "6" } },
                      [
                        _c("b-form-select", {
                          attrs: { options: _vm.paymentStatusOptions },
                          on: {
                            change: function ($event) {
                              return _vm.fetchOrders(1)
                            },
                          },
                          model: {
                            value: _vm.filters.payment_status,
                            callback: function ($$v) {
                              _vm.$set(_vm.filters, "payment_status", $$v)
                            },
                            expression: "filters.payment_status",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-col",
                      { attrs: { md: "2", sm: "6" } },
                      [
                        _c("b-form-input", {
                          attrs: { type: "date" },
                          on: {
                            change: function ($event) {
                              return _vm.fetchOrders(1)
                            },
                          },
                          model: {
                            value: _vm.filters.date_from,
                            callback: function ($$v) {
                              _vm.$set(_vm.filters, "date_from", $$v)
                            },
                            expression: "filters.date_from",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-col",
                      { attrs: { md: "2", sm: "6" } },
                      [
                        _c("b-form-input", {
                          attrs: { type: "date" },
                          on: {
                            change: function ($event) {
                              return _vm.fetchOrders(1)
                            },
                          },
                          model: {
                            value: _vm.filters.date_to,
                            callback: function ($$v) {
                              _vm.$set(_vm.filters, "date_to", $$v)
                            },
                            expression: "filters.date_to",
                          },
                        }),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c(
                      "b-col",
                      { attrs: { md: "1", sm: "12" } },
                      [
                        _c(
                          "b-button",
                          {
                            staticClass: "mo-neutral-action",
                            attrs: { variant: "light", block: "" },
                            on: { click: _vm.resetFilters },
                          },
                          [_c("i", { staticClass: "i-Reload" })]
                        ),
                      ],
                      1
                    ),
                  ],
                  1
                ),
                _vm._v(" "),
                _vm.loading
                  ? _c(
                      "div",
                      { staticClass: "mo-skeleton-list" },
                      _vm._l(5, function (index) {
                        return _c("div", {
                          key: "order-skeleton-" + index,
                          staticClass: "mo-skeleton",
                        })
                      }),
                      0
                    )
                  : _vm.orders.length === 0
                  ? _c("div", { staticClass: "mo-empty" }, [
                      _c("i", { staticClass: "i-Box-Full" }),
                      _vm._v(" "),
                      _c("p", [
                        _vm._v(
                          "No manual orders found. Create your first order to get started."
                        ),
                      ]),
                    ])
                  : _c(
                      "div",
                      { staticClass: "table-responsive mo-table-wrap" },
                      [
                        _c("table", { staticClass: "table mo-table" }, [
                          _vm._m(1),
                          _vm._v(" "),
                          _c(
                            "tbody",
                            _vm._l(_vm.orders, function (order) {
                              return _c("tr", { key: order.id }, [
                                _c(
                                  "td",
                                  [
                                    _c(
                                      "router-link",
                                      {
                                        staticClass: "mo-link",
                                        attrs: {
                                          to: "/app/manual-orders/" + order.id,
                                        },
                                      },
                                      [_vm._v(_vm._s(order.order_number))]
                                    ),
                                  ],
                                  1
                                ),
                                _vm._v(" "),
                                _c("td", [
                                  _vm._v(
                                    _vm._s(_vm.formatDate(order.order_date))
                                  ),
                                ]),
                                _vm._v(" "),
                                _c("td", [_vm._v(_vm._s(order.customer_name))]),
                                _vm._v(" "),
                                _c("td", [
                                  _vm._v(_vm._s(order.customer_phone)),
                                ]),
                                _vm._v(" "),
                                _c("td", [
                                  _vm._v(_vm._s(order.warehouse_name)),
                                ]),
                                _vm._v(" "),
                                _c("td", { staticClass: "text-center" }, [
                                  _vm._v(_vm._s(order.items_count)),
                                ]),
                                _vm._v(" "),
                                _c("td", { staticClass: "text-right" }, [
                                  _vm._v(
                                    _vm._s(_vm.formatMoney(order.grand_total))
                                  ),
                                ]),
                                _vm._v(" "),
                                _c("td", [
                                  _c(
                                    "span",
                                    {
                                      class: [
                                        "mo-badge",
                                        "payment-" + order.payment_status,
                                      ],
                                    },
                                    [
                                      _vm._v(
                                        _vm._s(_vm.label(order.payment_status))
                                      ),
                                    ]
                                  ),
                                ]),
                                _vm._v(" "),
                                _c("td", [
                                  _c(
                                    "span",
                                    {
                                      class: [
                                        "mo-badge",
                                        "status-" + order.order_status,
                                      ],
                                    },
                                    [
                                      _vm._v(
                                        _vm._s(_vm.label(order.order_status))
                                      ),
                                    ]
                                  ),
                                ]),
                                _vm._v(" "),
                                _c("td", [
                                  order.dispatch_status
                                    ? _c(
                                        "span",
                                        {
                                          class: [
                                            "mo-badge",
                                            "dispatch-" + order.dispatch_status,
                                          ],
                                        },
                                        [
                                          _vm._v(
                                            _vm._s(
                                              _vm.label(order.dispatch_status)
                                            )
                                          ),
                                        ]
                                      )
                                    : _c(
                                        "span",
                                        { staticClass: "text-muted" },
                                        [_vm._v("-")]
                                      ),
                                ]),
                                _vm._v(" "),
                                _c("td", [
                                  _vm._v(_vm._s(order.tracking_number || "-")),
                                ]),
                                _vm._v(" "),
                                _c("td", [_vm._v(_vm._s(order.created_by))]),
                                _vm._v(" "),
                                _c(
                                  "td",
                                  { staticClass: "text-center" },
                                  [
                                    _c(
                                      "b-dropdown",
                                      {
                                        staticClass: "mo-action-menu",
                                        attrs: {
                                          size: "sm",
                                          variant: "link",
                                          "no-caret": "",
                                          right: "",
                                        },
                                        scopedSlots: _vm._u(
                                          [
                                            {
                                              key: "button-content",
                                              fn: function () {
                                                return [
                                                  _c("i", {
                                                    staticClass: "i-Gear",
                                                  }),
                                                ]
                                              },
                                              proxy: true,
                                            },
                                          ],
                                          null,
                                          true
                                        ),
                                      },
                                      [
                                        _vm._v(" "),
                                        _c(
                                          "b-dropdown-item",
                                          {
                                            attrs: {
                                              to:
                                                "/app/manual-orders/" +
                                                order.id,
                                            },
                                          },
                                          [
                                            _c("i", {
                                              staticClass: "i-Eye mr-2",
                                            }),
                                            _vm._v(" View"),
                                          ]
                                        ),
                                        _vm._v(" "),
                                        _vm.can("update") &&
                                        ["draft", "confirmed"].includes(
                                          order.order_status
                                        )
                                          ? _c(
                                              "b-dropdown-item",
                                              {
                                                attrs: {
                                                  to:
                                                    "/app/manual-orders/" +
                                                    order.id +
                                                    "/edit",
                                                },
                                              },
                                              [
                                                _c("i", {
                                                  staticClass: "i-Edit mr-2",
                                                }),
                                                _vm._v(" Edit"),
                                              ]
                                            )
                                          : _vm._e(),
                                        _vm._v(" "),
                                        _vm.can("confirm") &&
                                        order.order_status === "draft"
                                          ? _c(
                                              "b-dropdown-item",
                                              {
                                                on: {
                                                  click: function ($event) {
                                                    return _vm.confirmOrder(
                                                      order
                                                    )
                                                  },
                                                },
                                              },
                                              [
                                                _c("i", {
                                                  staticClass: "i-Check mr-2",
                                                }),
                                                _vm._v(" Confirm"),
                                              ]
                                            )
                                          : _vm._e(),
                                        _vm._v(" "),
                                        _vm.can("update") &&
                                        order.order_status === "confirmed"
                                          ? _c(
                                              "b-dropdown-item",
                                              {
                                                on: {
                                                  click: function ($event) {
                                                    return _vm.markReady(order)
                                                  },
                                                },
                                              },
                                              [
                                                _c("i", {
                                                  staticClass:
                                                    "i-Box-Full mr-2",
                                                }),
                                                _vm._v(
                                                  " Mark Ready to Dispatch"
                                                ),
                                              ]
                                            )
                                          : _vm._e(),
                                        _vm._v(" "),
                                        _vm.can("dispatch") &&
                                        [
                                          "confirmed",
                                          "ready_to_dispatch",
                                        ].includes(order.order_status)
                                          ? _c(
                                              "b-dropdown-item",
                                              {
                                                attrs: {
                                                  to:
                                                    "/app/manual-orders/" +
                                                    order.id +
                                                    "/dispatch",
                                                },
                                              },
                                              [
                                                _c("i", {
                                                  staticClass: "i-Truck mr-2",
                                                }),
                                                _vm._v(" Dispatch"),
                                              ]
                                            )
                                          : _vm._e(),
                                        _vm._v(" "),
                                        _vm.can("create")
                                          ? _c(
                                              "b-dropdown-item",
                                              {
                                                on: {
                                                  click: function ($event) {
                                                    return _vm.duplicateOrder(
                                                      order
                                                    )
                                                  },
                                                },
                                              },
                                              [
                                                _c("i", {
                                                  staticClass: "i-Files mr-2",
                                                }),
                                                _vm._v(" Duplicate"),
                                              ]
                                            )
                                          : _vm._e(),
                                        _vm._v(" "),
                                        _c(
                                          "b-dropdown-item",
                                          {
                                            on: {
                                              click: function ($event) {
                                                return _vm.downloadOrderSlip(
                                                  order
                                                )
                                              },
                                            },
                                          },
                                          [
                                            _c("i", {
                                              staticClass:
                                                "i-File-ClipboardFileText mr-2",
                                            }),
                                            _vm._v(" Print Order Slip"),
                                          ]
                                        ),
                                        _vm._v(" "),
                                        _c(
                                          "b-dropdown-item",
                                          {
                                            on: {
                                              click: function ($event) {
                                                return _vm.downloadPackingSlip(
                                                  order
                                                )
                                              },
                                            },
                                          },
                                          [
                                            _c("i", {
                                              staticClass: "i-Box-Full mr-2",
                                            }),
                                            _vm._v(" Print Packing Slip"),
                                          ]
                                        ),
                                        _vm._v(" "),
                                        _vm.can("cancel") &&
                                        ![
                                          "cancelled",
                                          "delivered",
                                          "returned",
                                        ].includes(order.order_status)
                                          ? _c(
                                              "b-dropdown-item",
                                              {
                                                on: {
                                                  click: function ($event) {
                                                    return _vm.cancelOrder(
                                                      order
                                                    )
                                                  },
                                                },
                                              },
                                              [
                                                _c("i", {
                                                  staticClass:
                                                    "i-Close-Window mr-2",
                                                }),
                                                _vm._v(" Cancel"),
                                              ]
                                            )
                                          : _vm._e(),
                                        _vm._v(" "),
                                        _vm.can("delete") &&
                                        order.order_status === "draft"
                                          ? _c(
                                              "b-dropdown-item",
                                              {
                                                on: {
                                                  click: function ($event) {
                                                    return _vm.deleteOrder(
                                                      order
                                                    )
                                                  },
                                                },
                                              },
                                              [
                                                _c("i", {
                                                  staticClass:
                                                    "i-Close-Window mr-2",
                                                }),
                                                _vm._v(" Delete Draft"),
                                              ]
                                            )
                                          : _vm._e(),
                                      ],
                                      1
                                    ),
                                  ],
                                  1
                                ),
                              ])
                            }),
                            0
                          ),
                        ]),
                      ]
                    ),
                _vm._v(" "),
                !_vm.loading && _vm.totalRows > 0
                  ? _c(
                      "div",
                      { staticClass: "mo-pagination-wrap" },
                      [
                        _c("b-pagination", {
                          attrs: {
                            "total-rows": _vm.totalRows,
                            "per-page": _vm.perPage,
                            align: "center",
                          },
                          on: { change: _vm.onPageChange },
                          model: {
                            value: _vm.currentPage,
                            callback: function ($$v) {
                              _vm.currentPage = $$v
                            },
                            expression: "currentPage",
                          },
                        }),
                      ],
                      1
                    )
                  : _vm._e(),
              ],
              1
            ),
          ])
        : _c("div", [_c("not-authorize")], 1),
    ],
    1
  )
}
var staticRenderFns = [
  function () {
    var _vm = this
    var _h = _vm.$createElement
    var _c = _vm._self._c || _h
    return _c("div", { staticClass: "mo-header-copy" }, [
      _c("p", { staticClass: "mo-kicker" }, [_vm._v("Manual Orders")]),
      _vm._v(" "),
      _c("h2", [_vm._v("Orders & Dispatch")]),
      _vm._v(" "),
      _c("p", { staticClass: "mo-support" }, [
        _vm._v(
          "Create manual orders, dispatch parcels, and track delivery status."
        ),
      ]),
    ])
  },
  function () {
    var _vm = this
    var _h = _vm.$createElement
    var _c = _vm._self._c || _h
    return _c("thead", [
      _c("tr", [
        _c("th", [_vm._v("Order #")]),
        _vm._v(" "),
        _c("th", [_vm._v("Date")]),
        _vm._v(" "),
        _c("th", [_vm._v("Customer")]),
        _vm._v(" "),
        _c("th", [_vm._v("Phone")]),
        _vm._v(" "),
        _c("th", [_vm._v("Warehouse")]),
        _vm._v(" "),
        _c("th", { staticClass: "text-center" }, [_vm._v("Items")]),
        _vm._v(" "),
        _c("th", { staticClass: "text-right" }, [_vm._v("Total")]),
        _vm._v(" "),
        _c("th", [_vm._v("Payment")]),
        _vm._v(" "),
        _c("th", [_vm._v("Order Status")]),
        _vm._v(" "),
        _c("th", [_vm._v("Dispatch")]),
        _vm._v(" "),
        _c("th", [_vm._v("Tracking #")]),
        _vm._v(" "),
        _c("th", [_vm._v("Created By")]),
        _vm._v(" "),
        _c("th", { staticClass: "text-center" }, [_vm._v("Actions")]),
      ]),
    ])
  },
]
render._withStripped = true



/***/ })

}]);