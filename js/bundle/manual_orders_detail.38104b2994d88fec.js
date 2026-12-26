"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["manual_orders_detail"],{

/***/ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=script&lang=js":
/*!********************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=script&lang=js ***!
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



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({
  metaInfo: {
    title: "Order Details"
  },
  data: function data() {
    return {
      isLoading: true,
      order: null,
      timelineSteps: [{
        key: "draft",
        label: "Draft"
      }, {
        key: "confirmed",
        label: "Confirmed"
      }, {
        key: "ready_to_dispatch",
        label: "Ready to Dispatch"
      }, {
        key: "dispatched",
        label: "Dispatched"
      }, {
        key: "delivered",
        label: "Delivered"
      }],
      paymentForm: {
        paid_amount: 0,
        payment_method: ""
      },
      savingPayment: false,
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
      dispatchForm: null,
      savingDispatch: false,
      dispatchStatusOptions: [{
        value: "pending",
        text: "Pending"
      }, {
        value: "packed",
        text: "Packed"
      }, {
        value: "handed_to_courier",
        text: "Handed to Courier"
      }, {
        value: "in_transit",
        text: "In Transit"
      }, {
        value: "delivered",
        text: "Delivered"
      }, {
        value: "failed",
        text: "Failed"
      }, {
        value: "returned",
        text: "Returned"
      }],
      proofForm: null,
      proofFile: null,
      uploadingProof: false,
      proofTypeOptions: [{
        value: "courier_receipt",
        text: "Courier Receipt"
      }, {
        value: "booking_slip",
        text: "Booking Slip"
      }, {
        value: "parcel_image",
        text: "Parcel Image"
      }, {
        value: "delivery_proof",
        text: "Delivery Proof"
      }, {
        value: "customer_signature",
        text: "Customer Signature"
      }, {
        value: "other",
        text: "Other"
      }]
    };
  },
  computed: _objectSpread({}, (0,vuex__WEBPACK_IMPORTED_MODULE_1__.mapGetters)(["currentUserPermissions", "currentUser"])),
  created: function created() {
    this.fetchOrder();
  },
  methods: {
    can: function can(action) {
      return this.currentUserPermissions && this.currentUserPermissions.includes("manual_orders_" + this.permissionSuffix(action));
    },
    permissionSuffix: function permissionSuffix(action) {
      var map = {
        create: "add",
        update: "edit",
        "delete": "delete_draft",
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
    fetchOrder: function fetchOrder() {
      var _this = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      axios.get("manual_orders/" + this.$route.params.id).then(function (response) {
        _this.order = response.data.order;
      })["catch"](function () {
        _this.order = null;
      })["finally"](function () {
        _this.isLoading = false;
        nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    isStepActive: function isStepActive(stepKey) {
      var order = ["draft", "confirmed", "ready_to_dispatch", "dispatched", "delivered"];
      return order.indexOf(stepKey) <= order.indexOf(this.order.order_status);
    },
    confirmOrder: function confirmOrder() {
      var _this2 = this;
      this.$swal({
        title: "Confirm this order?",
        text: "Stock will be deducted from " + this.order.warehouse_name + ".",
        type: "warning",
        showCancelButton: true,
        confirmButtonText: "Confirm"
      }).then(function (result) {
        if (!result.value) return;
        axios.post("manual_orders/" + _this2.order.id + "/confirm").then(function () {
          _this2.makeToast("success", "Order confirmed.", "Success");
          _this2.fetchOrder();
        })["catch"](function (error) {
          return _this2.makeToast("danger", _this2.errorMessage(error), "Failed");
        });
      });
    },
    markReady: function markReady() {
      var _this3 = this;
      axios.post("manual_orders/" + this.order.id + "/mark_ready").then(function () {
        _this3.makeToast("success", "Order marked ready to dispatch.", "Success");
        _this3.fetchOrder();
      })["catch"](function (error) {
        return _this3.makeToast("danger", _this3.errorMessage(error), "Failed");
      });
    },
    markDelivered: function markDelivered() {
      var _this4 = this;
      axios.post("manual_orders/" + this.order.id + "/mark_delivered").then(function () {
        _this4.makeToast("success", "Order marked delivered.", "Success");
        _this4.fetchOrder();
      })["catch"](function (error) {
        return _this4.makeToast("danger", _this4.errorMessage(error), "Failed");
      });
    },
    duplicateOrder: function duplicateOrder() {
      var _this5 = this;
      axios.post("manual_orders/" + this.order.id + "/duplicate").then(function (response) {
        _this5.makeToast("success", "Duplicated as " + response.data.order_number + ".", "Success");
        _this5.$router.push("/app/manual-orders/" + response.data.id);
      })["catch"](function (error) {
        return _this5.makeToast("danger", _this5.errorMessage(error), "Failed");
      });
    },
    cancelOrder: function cancelOrder() {
      var _this6 = this;
      this.$swal({
        title: "Cancel this order?",
        text: "Stock will be restored if applicable.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Cancel Order"
      }).then(function (result) {
        if (!result.value) return;
        axios.post("manual_orders/" + _this6.order.id + "/cancel").then(function () {
          _this6.makeToast("success", "Order cancelled.", "Success");
          _this6.fetchOrder();
        })["catch"](function (error) {
          return _this6.makeToast("danger", _this6.errorMessage(error), "Failed");
        });
      });
    },
    markReturned: function markReturned() {
      var _this7 = this;
      this.$swal({
        title: "Mark this order as returned?",
        text: "Stock will be restored.",
        type: "warning",
        showCancelButton: true,
        confirmButtonText: "Mark Returned"
      }).then(function (result) {
        if (!result.value) return;
        axios.post("manual_orders/" + _this7.order.id + "/mark_returned").then(function () {
          _this7.makeToast("success", "Order marked as returned.", "Success");
          _this7.fetchOrder();
        })["catch"](function (error) {
          return _this7.makeToast("danger", _this7.errorMessage(error), "Failed");
        });
      });
    },
    deleteOrder: function deleteOrder() {
      var _this8 = this;
      this.$swal({
        title: "Delete this draft order?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Delete"
      }).then(function (result) {
        if (!result.value) return;
        axios["delete"]("manual_orders/" + _this8.order.id).then(function () {
          _this8.makeToast("success", "Draft order deleted.", "Success");
          _this8.$router.push("/app/manual-orders");
        })["catch"](function (error) {
          return _this8.makeToast("danger", _this8.errorMessage(error), "Failed");
        });
      });
    },
    openPaymentModal: function openPaymentModal() {
      this.paymentForm = {
        paid_amount: this.order.paid_amount,
        payment_method: this.order.payment_method || ""
      };
      this.$bvModal.show("mo-payment-modal");
    },
    submitPayment: function submitPayment() {
      var _this9 = this;
      this.savingPayment = true;
      axios.put("manual_orders/" + this.order.id + "/payment", this.paymentForm).then(function () {
        _this9.makeToast("success", "Payment updated.", "Success");
        _this9.$bvModal.hide("mo-payment-modal");
        _this9.fetchOrder();
      })["catch"](function (error) {
        return _this9.makeToast("danger", _this9.errorMessage(error), "Failed");
      })["finally"](function () {
        _this9.savingPayment = false;
      });
    },
    openDispatchUpdate: function openDispatchUpdate(dispatch) {
      this.dispatchForm = Object.assign({}, dispatch);
      this.$bvModal.show("mo-dispatch-update-modal");
    },
    submitDispatchUpdate: function submitDispatchUpdate() {
      var _this0 = this;
      this.savingDispatch = true;
      axios.put("dispatches/" + this.dispatchForm.id, this.dispatchForm).then(function () {
        _this0.makeToast("success", "Dispatch updated.", "Success");
        _this0.$bvModal.hide("mo-dispatch-update-modal");
        _this0.fetchOrder();
      })["catch"](function (error) {
        return _this0.makeToast("danger", _this0.errorMessage(error), "Failed");
      })["finally"](function () {
        _this0.savingDispatch = false;
      });
    },
    openProofModal: function openProofModal(dispatch) {
      this.proofForm = {
        dispatch_id: dispatch.id,
        proof_type: "courier_receipt",
        received_by: "",
        proof_notes: ""
      };
      this.proofFile = null;
      this.$bvModal.show("mo-proof-modal");
    },
    onProofFileChange: function onProofFileChange(event) {
      this.proofFile = event.target.files && event.target.files.length ? event.target.files[0] : null;
    },
    submitProof: function submitProof() {
      var _this1 = this;
      if (!this.proofFile) {
        this.makeToast("danger", "Please choose a file to upload.", "Failed");
        return;
      }
      this.uploadingProof = true;
      var data = new FormData();
      data.append("proof_type", this.proofForm.proof_type);
      data.append("received_by", this.proofForm.received_by || "");
      data.append("proof_notes", this.proofForm.proof_notes || "");
      data.append("proof_file", this.proofFile);
      axios.post("dispatches/" + this.proofForm.dispatch_id + "/proofs", data).then(function () {
        _this1.makeToast("success", "Proof uploaded.", "Success");
        _this1.$bvModal.hide("mo-proof-modal");
        _this1.fetchOrder();
      })["catch"](function (error) {
        return _this1.makeToast("danger", _this1.errorMessage(error), "Failed");
      })["finally"](function () {
        _this1.uploadingProof = false;
      });
    },
    deleteProof: function deleteProof(proof) {
      var _this10 = this;
      this.$swal({
        title: "Delete this proof attachment?",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "Delete"
      }).then(function (result) {
        if (!result.value) return;
        axios["delete"]("dispatch_proofs/" + proof.id).then(function () {
          _this10.makeToast("success", "Proof deleted.", "Success");
          _this10.fetchOrder();
        })["catch"](function (error) {
          return _this10.makeToast("danger", _this10.errorMessage(error), "Failed");
        });
      });
    },
    downloadOrderSlip: function downloadOrderSlip() {
      this.downloadPdf("manual_orders/" + this.order.id + "/order_slip_pdf", "Order-" + this.order.order_number + ".pdf");
    },
    downloadPackingSlip: function downloadPackingSlip() {
      this.downloadPdf("manual_orders/" + this.order.id + "/packing_slip_pdf", "Packing-Slip-" + this.order.order_number + ".pdf");
    },
    downloadDispatchProof: function downloadDispatchProof(dispatch) {
      this.downloadPdf("dispatches/" + dispatch.id + "/proof_pdf", "Dispatch-Proof-" + dispatch.dispatch_number + ".pdf");
    },
    downloadPdf: function downloadPdf(url, filename) {
      var _this11 = this;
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
        return _this11.makeToast("danger", "Unable to generate the PDF.", "Failed");
      })["finally"](function () {
        return nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    label: function label(value) {
      if (!value) return "-";
      return ("" + value).split("_").map(function (w) {
        return w.charAt(0).toUpperCase() + w.slice(1);
      }).join(" ");
    },
    formatDate: function formatDate(value) {
      return value ? ("" + value).slice(0, 10) : "-";
    },
    formatDateTime: function formatDateTime(value) {
      return value ? ("" + value).slice(0, 16).replace("T", " ") : "-";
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
      return "Something went wrong.";
    }
  }
});

/***/ }),

/***/ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=style&index=0&id=842ed942&lang=scss":
/*!***********************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=style&index=0&id=842ed942&lang=scss ***!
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
___CSS_LOADER_EXPORT___.push([module.id, ".mo-page {\n  background: #f8f7fb;\n}\n.mo-card {\n  background: #ffffff;\n  border: 1px solid rgba(17, 24, 39, 0.08);\n  border-radius: 8px;\n  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.06);\n  padding: 20px;\n}\n.mo-card-title {\n  font-size: 16px;\n  font-weight: 700;\n  margin-bottom: 16px;\n  color: #1f2937;\n}\n.mo-kicker {\n  margin: 0;\n  color: #6b7280;\n  font-size: 13px;\n}\n.mo-support {\n  margin: 0;\n  color: #6b7280;\n  font-size: 13px;\n}\n.mo-detail-header {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 12px;\n}\n.mo-detail-header h2 {\n  margin: 0;\n}\n.mo-detail-actions {\n  display: flex;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n.mo-empty, .mo-empty-inline {\n  text-align: center;\n  padding: 30px;\n  color: #6b7280;\n}\n.mo-empty i {\n  display: block;\n  font-size: 30px;\n  margin-bottom: 8px;\n  color: #111827;\n}\n.mo-timeline {\n  display: flex;\n  justify-content: space-between;\n  position: relative;\n}\n.mo-timeline-step {\n  flex: 1;\n  text-align: center;\n  position: relative;\n  color: #9ca3af;\n}\n.mo-timeline-step:not(:last-child)::after {\n  content: \"\";\n  position: absolute;\n  top: 6px;\n  left: 55%;\n  right: -45%;\n  height: 2px;\n  background: #e5e7eb;\n}\n.mo-timeline-step.active:not(:last-child)::after {\n  background: #6366f1;\n}\n.mo-timeline-dot {\n  display: block;\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  background: #e5e7eb;\n  margin: 0 auto 8px;\n  position: relative;\n  z-index: 2;\n}\n.mo-timeline-step.active .mo-timeline-dot {\n  background: #6366f1;\n}\n.mo-timeline-step.current {\n  color: #111827;\n  font-weight: 700;\n}\n.mo-timeline-label {\n  font-size: 12px;\n}\n.mo-items-table {\n  min-width: 640px;\n}\n.mo-items-table th {\n  font-size: 11px;\n  text-transform: uppercase;\n  color: #6b7280;\n}\n.mo-line-total {\n  font-weight: 700;\n}\n.mo-dispatch-block {\n  border: 1px solid #ece9f4;\n  border-radius: 8px;\n  padding: 14px;\n  margin-bottom: 14px;\n}\n.mo-dispatch-head {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  margin-bottom: 10px;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n.mo-dispatch-actions {\n  display: flex;\n  gap: 6px;\n}\n.mo-dispatch-meta small {\n  display: block;\n  color: #6b7280;\n  font-size: 11px;\n  text-transform: uppercase;\n}\n.mo-dispatch-meta {\n  margin-bottom: 10px;\n}\n.mo-proofs h4 {\n  font-size: 13px;\n  font-weight: 700;\n  margin-bottom: 8px;\n}\n.mo-proof-list {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n.mo-proof-item {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  background: #f3f4f6;\n  border-radius: 6px;\n  padding: 6px 10px;\n  font-size: 12px;\n}\n.mo-proof-remove {\n  border: 0;\n  background: transparent;\n  color: #b91c1c;\n  cursor: pointer;\n}\n.mo-activity-list {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n}\n.mo-activity-list li {\n  display: flex;\n  gap: 10px;\n  padding: 8px 0;\n  border-bottom: 1px dashed #eee;\n  font-size: 13px;\n}\n.mo-activity-list li:last-child {\n  border-bottom: 0;\n}\n.mo-activity-dot {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  background: #6366f1;\n  margin-top: 6px;\n  flex-shrink: 0;\n}\n.mo-totals-row {\n  display: flex;\n  justify-content: space-between;\n  padding: 4px 0;\n  font-size: 13px;\n  color: #4b5563;\n}\n.mo-grand-total {\n  font-size: 16px;\n  color: #111827;\n  border-top: 1px solid #e5e7eb;\n  margin-top: 4px;\n  padding-top: 8px;\n}\n.mo-payment-status {\n  margin-top: 10px;\n}\n.mo-meta-row {\n  display: flex;\n  justify-content: space-between;\n  font-size: 13px;\n  margin-bottom: 6px;\n}\n.mo-badge {\n  display: inline-flex;\n  align-items: center;\n  border-radius: 999px;\n  padding: 4px 9px;\n  font-size: 11px;\n  font-weight: 700;\n  white-space: nowrap;\n  background: #f3f4f6;\n  color: #4b5563;\n}\n.mo-badge.status-draft {\n  background: #f3f4f6;\n  color: #4b5563;\n}\n.mo-badge.status-confirmed {\n  background: #dbeafe;\n  color: #1d4ed8;\n}\n.mo-badge.status-ready_to_dispatch {\n  background: #fef3c7;\n  color: #92400e;\n}\n.mo-badge.status-dispatched,\n.mo-badge.dispatch-handed_to_courier,\n.mo-badge.dispatch-in_transit {\n  background: #ede9fe;\n  color: #6d28d9;\n}\n.mo-badge.status-delivered,\n.mo-badge.dispatch-delivered,\n.mo-badge.payment-paid {\n  background: #dcfce7;\n  color: #15803d;\n}\n.mo-badge.status-cancelled,\n.mo-badge.status-returned,\n.mo-badge.dispatch-failed,\n.mo-badge.dispatch-returned {\n  background: #fee2e2;\n  color: #b91c1c;\n}\n.mo-badge.payment-unpaid {\n  background: #fee2e2;\n  color: #b91c1c;\n}\n.mo-badge.payment-partial {\n  background: #fef3c7;\n  color: #92400e;\n}\n.mo-badge.payment-cod {\n  background: #e0e7ff;\n  color: #3730a3;\n}\n.mo-badge.dispatch-pending,\n.mo-badge.dispatch-packed {\n  background: #f3f4f6;\n  color: #4b5563;\n}\n@media (max-width: 575.98px) {\n.mo-detail-header {\n    flex-direction: column;\n    align-items: stretch;\n}\n.mo-timeline {\n    flex-direction: column;\n    gap: 12px;\n}\n.mo-timeline-step:not(:last-child)::after {\n    display: none;\n}\n}", ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=style&index=0&id=842ed942&lang=scss":
/*!***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=style&index=0&id=842ed942&lang=scss ***!
  \***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! !../../../../../../node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js */ "./node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_style_index_0_id_842ed942_lang_scss__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! !!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./detail.vue?vue&type=style&index=0&id=842ed942&lang=scss */ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=style&index=0&id=842ed942&lang=scss");

            

var options = {};

options.insert = "head";
options.singleton = false;

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_style_index_0_id_842ed942_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"], options);



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_style_index_0_id_842ed942_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"].locals || {});

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/detail.vue":
/*!****************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/detail.vue ***!
  \****************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _detail_vue_vue_type_template_id_842ed942__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./detail.vue?vue&type=template&id=842ed942 */ "./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=template&id=842ed942");
/* harmony import */ var _detail_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./detail.vue?vue&type=script&lang=js */ "./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=script&lang=js");
/* harmony import */ var _detail_vue_vue_type_style_index_0_id_842ed942_lang_scss__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./detail.vue?vue&type=style&index=0&id=842ed942&lang=scss */ "./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=style&index=0&id=842ed942&lang=scss");
/* harmony import */ var _node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! !../../../../../../node_modules/vue-loader/lib/runtime/componentNormalizer.js */ "./node_modules/vue-loader/lib/runtime/componentNormalizer.js");



;


/* normalize component */

var component = (0,_node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _detail_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__["default"],
  _detail_vue_vue_type_template_id_842ed942__WEBPACK_IMPORTED_MODULE_0__.render,
  _detail_vue_vue_type_template_id_842ed942__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* hot reload */
if (false) { var api; }
component.options.__file = "resources/src/views/app/pages/manual_orders/detail.vue"
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (component.exports);

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=script&lang=js":
/*!****************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=script&lang=js ***!
  \****************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./detail.vue?vue&type=script&lang=js */ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=script&lang=js");
 /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__["default"]); 

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=style&index=0&id=842ed942&lang=scss":
/*!*************************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=style&index=0&id=842ed942&lang=scss ***!
  \*************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _node_modules_style_loader_dist_cjs_js_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_style_index_0_id_842ed942_lang_scss__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/style-loader/dist/cjs.js!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./detail.vue?vue&type=style&index=0&id=842ed942&lang=scss */ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=style&index=0&id=842ed942&lang=scss");


/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=template&id=842ed942":
/*!**********************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=template&id=842ed942 ***!
  \**********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "render": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_template_id_842ed942__WEBPACK_IMPORTED_MODULE_0__.render),
/* harmony export */   "staticRenderFns": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_template_id_842ed942__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns)
/* harmony export */ });
/* harmony import */ var _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_template_id_842ed942__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./detail.vue?vue&type=template&id=842ed942 */ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=template&id=842ed942");


/***/ }),

/***/ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=template&id=842ed942":
/*!*************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/detail.vue?vue&type=template&id=842ed942 ***!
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
        attrs: { page: "Order Details", folder: "Manual Orders" },
      }),
      _vm._v(" "),
      _vm.isLoading
        ? _c("div", { staticClass: "mo-loading" }, [
            _c("div", { staticClass: "spinner spinner-primary" }),
          ])
        : !_vm.order
        ? _c("div", { staticClass: "mo-empty" }, [
            _c("i", { staticClass: "i-Box-Full" }),
            _vm._v(" "),
            _c("p", [
              _vm._v("Order not found or you do not have access to it."),
            ]),
          ])
        : _c(
            "div",
            { staticClass: "mo-detail-shell" },
            [
              _c("div", { staticClass: "mo-card mo-detail-header mb-30" }, [
                _c("div", [
                  _c("p", { staticClass: "mo-kicker" }, [_vm._v("Order")]),
                  _vm._v(" "),
                  _c("h2", [_vm._v(_vm._s(_vm.order.order_number))]),
                  _vm._v(" "),
                  _c("p", { staticClass: "mo-support" }, [
                    _vm._v(
                      "Placed on " +
                        _vm._s(_vm.formatDate(_vm.order.order_date)) +
                        " by " +
                        _vm._s(_vm.order.created_by)
                    ),
                  ]),
                ]),
                _vm._v(" "),
                _c(
                  "div",
                  { staticClass: "mo-detail-actions" },
                  [
                    _vm.can("update") &&
                    ["draft", "confirmed"].includes(_vm.order.order_status)
                      ? _c(
                          "b-button",
                          {
                            attrs: {
                              variant: "outline-primary",
                              to:
                                "/app/manual-orders/" + _vm.order.id + "/edit",
                            },
                          },
                          [
                            _c("i", { staticClass: "i-Edit" }),
                            _vm._v(" Edit\n        "),
                          ]
                        )
                      : _vm._e(),
                    _vm._v(" "),
                    _vm.can("confirm") && _vm.order.order_status === "draft"
                      ? _c(
                          "b-button",
                          {
                            attrs: { variant: "primary" },
                            on: { click: _vm.confirmOrder },
                          },
                          [
                            _c("i", { staticClass: "i-Check" }),
                            _vm._v(" Confirm\n        "),
                          ]
                        )
                      : _vm._e(),
                    _vm._v(" "),
                    _vm.can("update") && _vm.order.order_status === "confirmed"
                      ? _c(
                          "b-button",
                          {
                            attrs: { variant: "outline-primary" },
                            on: { click: _vm.markReady },
                          },
                          [_vm._v("\n          Mark Ready\n        ")]
                        )
                      : _vm._e(),
                    _vm._v(" "),
                    _vm.can("dispatch") &&
                    ["confirmed", "ready_to_dispatch"].includes(
                      _vm.order.order_status
                    )
                      ? _c(
                          "b-button",
                          {
                            attrs: {
                              variant: "primary",
                              to:
                                "/app/manual-orders/" +
                                _vm.order.id +
                                "/dispatch",
                            },
                          },
                          [
                            _c("i", { staticClass: "i-Truck" }),
                            _vm._v(" Dispatch Order\n        "),
                          ]
                        )
                      : _vm._e(),
                    _vm._v(" "),
                    _vm.can("mark_delivered") &&
                    _vm.order.order_status === "dispatched"
                      ? _c(
                          "b-button",
                          {
                            attrs: { variant: "outline-primary" },
                            on: { click: _vm.markDelivered },
                          },
                          [_vm._v("\n          Mark Delivered\n        ")]
                        )
                      : _vm._e(),
                    _vm._v(" "),
                    _c(
                      "b-dropdown",
                      { attrs: { text: "More", variant: "light", right: "" } },
                      [
                        _c(
                          "b-dropdown-item",
                          { on: { click: _vm.downloadOrderSlip } },
                          [
                            _c("i", {
                              staticClass: "i-File-ClipboardFileText mr-2",
                            }),
                            _vm._v("Print Order Slip"),
                          ]
                        ),
                        _vm._v(" "),
                        _c(
                          "b-dropdown-item",
                          { on: { click: _vm.downloadPackingSlip } },
                          [
                            _c("i", { staticClass: "i-Box-Full mr-2" }),
                            _vm._v("Print Packing Slip"),
                          ]
                        ),
                        _vm._v(" "),
                        _vm.can("create")
                          ? _c(
                              "b-dropdown-item",
                              { on: { click: _vm.duplicateOrder } },
                              [
                                _c("i", { staticClass: "i-Files mr-2" }),
                                _vm._v("Duplicate Order"),
                              ]
                            )
                          : _vm._e(),
                        _vm._v(" "),
                        _vm.can("cancel") &&
                        !["cancelled", "delivered", "returned"].includes(
                          _vm.order.order_status
                        )
                          ? _c(
                              "b-dropdown-item",
                              { on: { click: _vm.cancelOrder } },
                              [
                                _c("i", { staticClass: "i-Close-Window mr-2" }),
                                _vm._v("Cancel Order"),
                              ]
                            )
                          : _vm._e(),
                        _vm._v(" "),
                        _vm.can("cancel") &&
                        ["dispatched", "delivered"].includes(
                          _vm.order.order_status
                        )
                          ? _c(
                              "b-dropdown-item",
                              { on: { click: _vm.markReturned } },
                              [
                                _c("i", { staticClass: "i-Repeat mr-2" }),
                                _vm._v("Mark Returned"),
                              ]
                            )
                          : _vm._e(),
                        _vm._v(" "),
                        _vm.can("delete") && _vm.order.order_status === "draft"
                          ? _c(
                              "b-dropdown-item",
                              { on: { click: _vm.deleteOrder } },
                              [
                                _c("i", { staticClass: "i-Close-Window mr-2" }),
                                _vm._v("Delete Draft"),
                              ]
                            )
                          : _vm._e(),
                      ],
                      1
                    ),
                  ],
                  1
                ),
              ]),
              _vm._v(" "),
              !["cancelled", "returned"].includes(_vm.order.order_status)
                ? _c("div", { staticClass: "mo-card mb-30" }, [
                    _c(
                      "div",
                      { staticClass: "mo-timeline" },
                      _vm._l(_vm.timelineSteps, function (step) {
                        return _c(
                          "div",
                          {
                            key: step.key,
                            class: [
                              "mo-timeline-step",
                              {
                                active: _vm.isStepActive(step.key),
                                current: _vm.order.order_status === step.key,
                              },
                            ],
                          },
                          [
                            _c("span", { staticClass: "mo-timeline-dot" }),
                            _vm._v(" "),
                            _c("span", { staticClass: "mo-timeline-label" }, [
                              _vm._v(_vm._s(step.label)),
                            ]),
                          ]
                        )
                      }),
                      0
                    ),
                  ])
                : _c("div", { staticClass: "mo-card mb-30 text-center" }, [
                    _c(
                      "span",
                      {
                        class: ["mo-badge", "status-" + _vm.order.order_status],
                        staticStyle: {
                          "font-size": "14px",
                          padding: "8px 16px",
                        },
                      },
                      [_vm._v(_vm._s(_vm.label(_vm.order.order_status)))]
                    ),
                  ]),
              _vm._v(" "),
              _c(
                "b-row",
                [
                  _c("b-col", { attrs: { lg: "8", md: "12" } }, [
                    _c(
                      "div",
                      { staticClass: "mo-card mb-30" },
                      [
                        _c("h3", { staticClass: "mo-card-title" }, [
                          _vm._v("Customer & Shipping"),
                        ]),
                        _vm._v(" "),
                        _c(
                          "b-row",
                          [
                            _c("b-col", { attrs: { md: "6", sm: "12" } }, [
                              _c("p", [
                                _c("strong", [
                                  _vm._v(_vm._s(_vm.order.customer_name)),
                                ]),
                                _c("br"),
                                _vm._v(_vm._s(_vm.order.customer_phone)),
                                _c("br"),
                                _vm.order.client_email
                                  ? _c("span", [
                                      _vm._v(_vm._s(_vm.order.client_email)),
                                    ])
                                  : _vm._e(),
                              ]),
                            ]),
                            _vm._v(" "),
                            _c("b-col", { attrs: { md: "6", sm: "12" } }, [
                              _c("p", [
                                _vm._v(_vm._s(_vm.order.shipping_address)),
                                _c("br"),
                                _vm._v(" "),
                                _vm.order.city
                                  ? _c("span", [_vm._v(_vm._s(_vm.order.city))])
                                  : _vm._e(),
                                _vm.order.area
                                  ? _c("span", [
                                      _vm._v(", " + _vm._s(_vm.order.area)),
                                    ])
                                  : _vm._e(),
                                _vm._v(" "),
                                _vm.order.postal_code
                                  ? _c("span", [
                                      _vm._v(_vm._s(_vm.order.postal_code)),
                                    ])
                                  : _vm._e(),
                              ]),
                            ]),
                          ],
                          1
                        ),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c("div", { staticClass: "mo-card mb-30" }, [
                      _c("h3", { staticClass: "mo-card-title" }, [
                        _vm._v("Items"),
                      ]),
                      _vm._v(" "),
                      _c("div", { staticClass: "table-responsive" }, [
                        _c("table", { staticClass: "table mo-items-table" }, [
                          _c("thead", [
                            _c("tr", [
                              _c("th", [_vm._v("Product")]),
                              _vm._v(" "),
                              _c("th", [_vm._v("SKU")]),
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
                            ]),
                          ]),
                          _vm._v(" "),
                          _c(
                            "tbody",
                            _vm._l(_vm.order.items, function (item) {
                              return _c("tr", { key: item.id }, [
                                _c("td", [_vm._v(_vm._s(item.name))]),
                                _vm._v(" "),
                                _c("td", [_vm._v(_vm._s(item.sku))]),
                                _vm._v(" "),
                                _c("td", { staticClass: "text-center" }, [
                                  _vm._v(
                                    _vm._s(_vm.formatNumber(item.quantity))
                                  ),
                                ]),
                                _vm._v(" "),
                                _c("td", { staticClass: "text-right" }, [
                                  _vm._v(
                                    _vm._s(_vm.formatMoney(item.unit_price))
                                  ),
                                ]),
                                _vm._v(" "),
                                _c("td", { staticClass: "text-right" }, [
                                  _vm._v(
                                    _vm._s(
                                      _vm.formatMoney(item.discount_amount)
                                    )
                                  ),
                                ]),
                                _vm._v(" "),
                                _c("td", { staticClass: "text-right" }, [
                                  _vm._v(
                                    _vm._s(_vm.formatMoney(item.tax_amount))
                                  ),
                                ]),
                                _vm._v(" "),
                                _c(
                                  "td",
                                  { staticClass: "text-right mo-line-total" },
                                  [
                                    _vm._v(
                                      _vm._s(_vm.formatMoney(item.line_total))
                                    ),
                                  ]
                                ),
                              ])
                            }),
                            0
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
                          _vm._v("Dispatch Details"),
                        ]),
                        _vm._v(" "),
                        !_vm.order.dispatches.length
                          ? _c("div", { staticClass: "mo-empty-inline" }, [
                              _vm._v(
                                "No dispatch has been created for this order yet."
                              ),
                            ])
                          : _vm._e(),
                        _vm._v(" "),
                        _vm._l(_vm.order.dispatches, function (dispatch) {
                          return _c(
                            "div",
                            {
                              key: dispatch.id,
                              staticClass: "mo-dispatch-block",
                            },
                            [
                              _c("div", { staticClass: "mo-dispatch-head" }, [
                                _c("div", [
                                  _c("strong", [
                                    _vm._v(_vm._s(dispatch.dispatch_number)),
                                  ]),
                                  _vm._v(" "),
                                  _c(
                                    "span",
                                    {
                                      class: [
                                        "mo-badge",
                                        "dispatch-" + dispatch.dispatch_status,
                                      ],
                                    },
                                    [
                                      _vm._v(
                                        _vm._s(
                                          _vm.label(dispatch.dispatch_status)
                                        )
                                      ),
                                    ]
                                  ),
                                ]),
                                _vm._v(" "),
                                _c(
                                  "div",
                                  { staticClass: "mo-dispatch-actions" },
                                  [
                                    _vm.can("update_dispatch")
                                      ? _c(
                                          "b-button",
                                          {
                                            attrs: {
                                              size: "sm",
                                              variant: "light",
                                            },
                                            on: {
                                              click: function ($event) {
                                                return _vm.openDispatchUpdate(
                                                  dispatch
                                                )
                                              },
                                            },
                                          },
                                          [_c("i", { staticClass: "i-Edit" })]
                                        )
                                      : _vm._e(),
                                    _vm._v(" "),
                                    _c(
                                      "b-button",
                                      {
                                        attrs: { size: "sm", variant: "light" },
                                        on: {
                                          click: function ($event) {
                                            return _vm.downloadDispatchProof(
                                              dispatch
                                            )
                                          },
                                        },
                                      },
                                      [
                                        _c("i", {
                                          staticClass:
                                            "i-File-ClipboardFileText",
                                        }),
                                        _vm._v(" Proof PDF"),
                                      ]
                                    ),
                                  ],
                                  1
                                ),
                              ]),
                              _vm._v(" "),
                              _c(
                                "b-row",
                                { staticClass: "mo-dispatch-meta" },
                                [
                                  _c("b-col", { attrs: { md: "3", sm: "6" } }, [
                                    _c("small", [_vm._v("Courier")]),
                                    _c("div", [
                                      _vm._v(
                                        _vm._s(dispatch.courier_name || "-")
                                      ),
                                    ]),
                                  ]),
                                  _vm._v(" "),
                                  _c("b-col", { attrs: { md: "3", sm: "6" } }, [
                                    _c("small", [_vm._v("Tracking #")]),
                                    _c("div", [
                                      _vm._v(
                                        _vm._s(dispatch.tracking_number || "-")
                                      ),
                                    ]),
                                  ]),
                                  _vm._v(" "),
                                  _c("b-col", { attrs: { md: "3", sm: "6" } }, [
                                    _c("small", [_vm._v("Parcels")]),
                                    _c("div", [
                                      _vm._v(_vm._s(dispatch.parcel_count)),
                                    ]),
                                  ]),
                                  _vm._v(" "),
                                  _c("b-col", { attrs: { md: "3", sm: "6" } }, [
                                    _c("small", [_vm._v("COD Amount")]),
                                    _c("div", [
                                      _vm._v(
                                        _vm._s(
                                          _vm.formatMoney(dispatch.cod_amount)
                                        )
                                      ),
                                    ]),
                                  ]),
                                ],
                                1
                              ),
                              _vm._v(" "),
                              _c(
                                "div",
                                { staticClass: "mo-proofs" },
                                [
                                  _c("h4", [_vm._v("Dispatch Proofs")]),
                                  _vm._v(" "),
                                  !dispatch.proofs.length
                                    ? _c("div", { staticClass: "text-muted" }, [
                                        _vm._v("No proof uploaded yet."),
                                      ])
                                    : _vm._e(),
                                  _vm._v(" "),
                                  _c(
                                    "div",
                                    { staticClass: "mo-proof-list" },
                                    _vm._l(dispatch.proofs, function (proof) {
                                      return _c(
                                        "div",
                                        {
                                          key: proof.id,
                                          staticClass: "mo-proof-item",
                                        },
                                        [
                                          _c(
                                            "a",
                                            {
                                              attrs: {
                                                href: proof.proof_file,
                                                target: "_blank",
                                                rel: "noopener",
                                              },
                                            },
                                            [
                                              _c("i", {
                                                staticClass:
                                                  "i-File-ClipboardFileText",
                                              }),
                                              _vm._v(
                                                " " +
                                                  _vm._s(
                                                    _vm.label(proof.proof_type)
                                                  ) +
                                                  "\n                  "
                                              ),
                                            ]
                                          ),
                                          _vm._v(" "),
                                          _vm.can("delete_proof")
                                            ? _c(
                                                "button",
                                                {
                                                  staticClass:
                                                    "mo-proof-remove",
                                                  attrs: { type: "button" },
                                                  on: {
                                                    click: function ($event) {
                                                      return _vm.deleteProof(
                                                        proof
                                                      )
                                                    },
                                                  },
                                                },
                                                [
                                                  _c("i", {
                                                    staticClass:
                                                      "i-Close-Window",
                                                  }),
                                                ]
                                              )
                                            : _vm._e(),
                                        ]
                                      )
                                    }),
                                    0
                                  ),
                                  _vm._v(" "),
                                  _vm.can("upload_proof")
                                    ? _c(
                                        "b-button",
                                        {
                                          staticClass: "mt-2",
                                          attrs: {
                                            size: "sm",
                                            variant: "outline-primary",
                                          },
                                          on: {
                                            click: function ($event) {
                                              return _vm.openProofModal(
                                                dispatch
                                              )
                                            },
                                          },
                                        },
                                        [
                                          _c("i", { staticClass: "i-Upload" }),
                                          _vm._v(
                                            " Upload Proof\n              "
                                          ),
                                        ]
                                      )
                                    : _vm._e(),
                                ],
                                1
                              ),
                            ],
                            1
                          )
                        }),
                      ],
                      2
                    ),
                    _vm._v(" "),
                    _vm.order.order_notes || _vm.order.internal_notes
                      ? _c("div", { staticClass: "mo-card mb-30" }, [
                          _c("h3", { staticClass: "mo-card-title" }, [
                            _vm._v("Notes"),
                          ]),
                          _vm._v(" "),
                          _vm.order.order_notes
                            ? _c("p", [
                                _c("strong", [_vm._v("Order Notes:")]),
                                _vm._v(" " + _vm._s(_vm.order.order_notes)),
                              ])
                            : _vm._e(),
                          _vm._v(" "),
                          _vm.order.internal_notes
                            ? _c("p", [
                                _c("strong", [_vm._v("Internal Notes:")]),
                                _vm._v(" " + _vm._s(_vm.order.internal_notes)),
                              ])
                            : _vm._e(),
                        ])
                      : _vm._e(),
                    _vm._v(" "),
                    _c("div", { staticClass: "mo-card mb-30" }, [
                      _c("h3", { staticClass: "mo-card-title" }, [
                        _vm._v("Activity History"),
                      ]),
                      _vm._v(" "),
                      _c(
                        "ul",
                        { staticClass: "mo-activity-list" },
                        _vm._l(_vm.order.activities, function (activity) {
                          return _c("li", { key: activity.id }, [
                            _c("span", { staticClass: "mo-activity-dot" }),
                            _vm._v(" "),
                            _c("div", [
                              _c("div", [_vm._v(_vm._s(activity.description))]),
                              _vm._v(" "),
                              _c("small", [
                                _vm._v(
                                  _vm._s(activity.causer) +
                                    " · " +
                                    _vm._s(
                                      _vm.formatDateTime(activity.created_at)
                                    )
                                ),
                              ]),
                            ]),
                          ])
                        }),
                        0
                      ),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("b-col", { attrs: { lg: "4", md: "12" } }, [
                    _c(
                      "div",
                      { staticClass: "mo-card mb-30" },
                      [
                        _c("h3", { staticClass: "mo-card-title" }, [
                          _vm._v("Amount Summary"),
                        ]),
                        _vm._v(" "),
                        _c("div", { staticClass: "mo-totals" }, [
                          _c("div", { staticClass: "mo-totals-row" }, [
                            _c("span", [_vm._v("Subtotal")]),
                            _c("strong", [
                              _vm._v(
                                _vm._s(_vm.formatMoney(_vm.order.subtotal))
                              ),
                            ]),
                          ]),
                          _vm._v(" "),
                          _c("div", { staticClass: "mo-totals-row" }, [
                            _c("span", [_vm._v("Discount")]),
                            _c("strong", [
                              _vm._v(
                                "-" +
                                  _vm._s(
                                    _vm.formatMoney(_vm.order.discount_amount)
                                  )
                              ),
                            ]),
                          ]),
                          _vm._v(" "),
                          _c("div", { staticClass: "mo-totals-row" }, [
                            _c("span", [_vm._v("Tax")]),
                            _c("strong", [
                              _vm._v(
                                _vm._s(_vm.formatMoney(_vm.order.tax_amount))
                              ),
                            ]),
                          ]),
                          _vm._v(" "),
                          _c("div", { staticClass: "mo-totals-row" }, [
                            _c("span", [_vm._v("Shipping")]),
                            _c("strong", [
                              _vm._v(
                                _vm._s(
                                  _vm.formatMoney(_vm.order.shipping_charges)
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
                                  _vm._s(_vm.formatMoney(_vm.order.grand_total))
                                ),
                              ]),
                            ]
                          ),
                          _vm._v(" "),
                          _c("div", { staticClass: "mo-totals-row" }, [
                            _c("span", [_vm._v("Paid")]),
                            _c("strong", [
                              _vm._v(
                                _vm._s(_vm.formatMoney(_vm.order.paid_amount))
                              ),
                            ]),
                          ]),
                          _vm._v(" "),
                          _c("div", { staticClass: "mo-totals-row" }, [
                            _c("span", [_vm._v("Due")]),
                            _c("strong", [
                              _vm._v(
                                _vm._s(_vm.formatMoney(_vm.order.due_amount))
                              ),
                            ]),
                          ]),
                        ]),
                        _vm._v(" "),
                        _c("div", { staticClass: "mo-payment-status" }, [
                          _c(
                            "span",
                            {
                              class: [
                                "mo-badge",
                                "payment-" + _vm.order.payment_status,
                              ],
                            },
                            [
                              _vm._v(
                                _vm._s(_vm.label(_vm.order.payment_status))
                              ),
                            ]
                          ),
                          _vm._v(" "),
                          _vm.order.payment_method
                            ? _c("span", { staticClass: "text-muted ml-2" }, [
                                _vm._v(
                                  "via " +
                                    _vm._s(_vm.label(_vm.order.payment_method))
                                ),
                              ])
                            : _vm._e(),
                        ]),
                        _vm._v(" "),
                        _vm.can("manage_payment")
                          ? _c(
                              "b-button",
                              {
                                staticClass: "mt-3",
                                attrs: {
                                  variant: "outline-primary",
                                  size: "sm",
                                  block: "",
                                },
                                on: { click: _vm.openPaymentModal },
                              },
                              [
                                _vm._v(
                                  "\n            Update Payment\n          "
                                ),
                              ]
                            )
                          : _vm._e(),
                      ],
                      1
                    ),
                    _vm._v(" "),
                    _c("div", { staticClass: "mo-card mb-30" }, [
                      _c("h3", { staticClass: "mo-card-title" }, [
                        _vm._v("Meta"),
                      ]),
                      _vm._v(" "),
                      _c("p", { staticClass: "mo-meta-row" }, [
                        _c("span", [_vm._v("Warehouse")]),
                        _c("strong", [
                          _vm._v(_vm._s(_vm.order.warehouse_name)),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c("p", { staticClass: "mo-meta-row" }, [
                        _c("span", [_vm._v("Created By")]),
                        _c("strong", [_vm._v(_vm._s(_vm.order.created_by))]),
                      ]),
                      _vm._v(" "),
                      _vm.order.updated_by
                        ? _c("p", { staticClass: "mo-meta-row" }, [
                            _c("span", [_vm._v("Updated By")]),
                            _c("strong", [
                              _vm._v(_vm._s(_vm.order.updated_by)),
                            ]),
                          ])
                        : _vm._e(),
                      _vm._v(" "),
                      _vm.order.updated_at
                        ? _c("p", { staticClass: "mo-meta-row" }, [
                            _c("span", [_vm._v("Last Updated")]),
                            _c("strong", [
                              _vm._v(
                                _vm._s(_vm.formatDateTime(_vm.order.updated_at))
                              ),
                            ]),
                          ])
                        : _vm._e(),
                    ]),
                  ]),
                ],
                1
              ),
            ],
            1
          ),
      _vm._v(" "),
      _c(
        "b-modal",
        {
          attrs: {
            "hide-footer": "",
            id: "mo-payment-modal",
            title: "Update Payment",
          },
        },
        [
          _c(
            "b-form",
            {
              on: {
                submit: function ($event) {
                  $event.preventDefault()
                  return _vm.submitPayment.apply(null, arguments)
                },
              },
            },
            [
              _c(
                "b-form-group",
                { attrs: { label: "Paid amount" } },
                [
                  _c("b-form-input", {
                    attrs: { type: "number", min: "0", step: "0.01" },
                    model: {
                      value: _vm.paymentForm.paid_amount,
                      callback: function ($$v) {
                        _vm.$set(_vm.paymentForm, "paid_amount", _vm._n($$v))
                      },
                      expression: "paymentForm.paid_amount",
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
                      value: _vm.paymentForm.payment_method,
                      callback: function ($$v) {
                        _vm.$set(_vm.paymentForm, "payment_method", $$v)
                      },
                      expression: "paymentForm.payment_method",
                    },
                  }),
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
                          return _vm.$bvModal.hide("mo-payment-modal")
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
                        disabled: _vm.savingPayment,
                      },
                    },
                    [_vm._v("Save")]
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
      _vm._v(" "),
      _c(
        "b-modal",
        {
          attrs: {
            "hide-footer": "",
            id: "mo-dispatch-update-modal",
            title: "Update Dispatch",
          },
        },
        [
          _vm.dispatchForm
            ? _c(
                "b-form",
                {
                  on: {
                    submit: function ($event) {
                      $event.preventDefault()
                      return _vm.submitDispatchUpdate.apply(null, arguments)
                    },
                  },
                },
                [
                  _c(
                    "b-form-group",
                    { attrs: { label: "Tracking number" } },
                    [
                      _c("b-form-input", {
                        model: {
                          value: _vm.dispatchForm.tracking_number,
                          callback: function ($$v) {
                            _vm.$set(_vm.dispatchForm, "tracking_number", $$v)
                          },
                          expression: "dispatchForm.tracking_number",
                        },
                      }),
                    ],
                    1
                  ),
                  _vm._v(" "),
                  _c(
                    "b-form-group",
                    { attrs: { label: "Dispatch status" } },
                    [
                      _c("b-form-select", {
                        attrs: { options: _vm.dispatchStatusOptions },
                        model: {
                          value: _vm.dispatchForm.dispatch_status,
                          callback: function ($$v) {
                            _vm.$set(_vm.dispatchForm, "dispatch_status", $$v)
                          },
                          expression: "dispatchForm.dispatch_status",
                        },
                      }),
                    ],
                    1
                  ),
                  _vm._v(" "),
                  _c(
                    "b-form-group",
                    { attrs: { label: "Expected delivery date" } },
                    [
                      _c("b-form-input", {
                        attrs: { type: "date" },
                        model: {
                          value: _vm.dispatchForm.expected_delivery_date,
                          callback: function ($$v) {
                            _vm.$set(
                              _vm.dispatchForm,
                              "expected_delivery_date",
                              $$v
                            )
                          },
                          expression: "dispatchForm.expected_delivery_date",
                        },
                      }),
                    ],
                    1
                  ),
                  _vm._v(" "),
                  _c(
                    "b-form-group",
                    { attrs: { label: "Notes" } },
                    [
                      _c("b-form-textarea", {
                        attrs: { rows: "2" },
                        model: {
                          value: _vm.dispatchForm.dispatch_notes,
                          callback: function ($$v) {
                            _vm.$set(_vm.dispatchForm, "dispatch_notes", $$v)
                          },
                          expression: "dispatchForm.dispatch_notes",
                        },
                      }),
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
                              return _vm.$bvModal.hide(
                                "mo-dispatch-update-modal"
                              )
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
                            disabled: _vm.savingDispatch,
                          },
                        },
                        [_vm._v("Save")]
                      ),
                    ],
                    1
                  ),
                ],
                1
              )
            : _vm._e(),
        ],
        1
      ),
      _vm._v(" "),
      _c(
        "b-modal",
        {
          attrs: {
            "hide-footer": "",
            id: "mo-proof-modal",
            title: "Upload Dispatch Proof",
          },
        },
        [
          _vm.proofForm
            ? _c(
                "b-form",
                {
                  on: {
                    submit: function ($event) {
                      $event.preventDefault()
                      return _vm.submitProof.apply(null, arguments)
                    },
                  },
                },
                [
                  _c(
                    "b-form-group",
                    { attrs: { label: "Proof type" } },
                    [
                      _c("b-form-select", {
                        attrs: { options: _vm.proofTypeOptions },
                        model: {
                          value: _vm.proofForm.proof_type,
                          callback: function ($$v) {
                            _vm.$set(_vm.proofForm, "proof_type", $$v)
                          },
                          expression: "proofForm.proof_type",
                        },
                      }),
                    ],
                    1
                  ),
                  _vm._v(" "),
                  _c(
                    "b-form-group",
                    { attrs: { label: "File (JPG, PNG, or PDF, max 5MB)" } },
                    [
                      _c("b-form-file", {
                        attrs: { accept: ".jpg,.jpeg,.png,.pdf" },
                        on: { change: _vm.onProofFileChange },
                      }),
                    ],
                    1
                  ),
                  _vm._v(" "),
                  _c(
                    "b-form-group",
                    { attrs: { label: "Received by" } },
                    [
                      _c("b-form-input", {
                        model: {
                          value: _vm.proofForm.received_by,
                          callback: function ($$v) {
                            _vm.$set(_vm.proofForm, "received_by", $$v)
                          },
                          expression: "proofForm.received_by",
                        },
                      }),
                    ],
                    1
                  ),
                  _vm._v(" "),
                  _c(
                    "b-form-group",
                    { attrs: { label: "Notes" } },
                    [
                      _c("b-form-textarea", {
                        attrs: { rows: "2" },
                        model: {
                          value: _vm.proofForm.proof_notes,
                          callback: function ($$v) {
                            _vm.$set(_vm.proofForm, "proof_notes", $$v)
                          },
                          expression: "proofForm.proof_notes",
                        },
                      }),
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
                              return _vm.$bvModal.hide("mo-proof-modal")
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
                            disabled: _vm.uploadingProof,
                          },
                        },
                        [_vm._v("Upload")]
                      ),
                    ],
                    1
                  ),
                ],
                1
              )
            : _vm._e(),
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