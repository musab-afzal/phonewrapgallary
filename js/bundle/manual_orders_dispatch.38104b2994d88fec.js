"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["manual_orders_dispatch"],{

/***/ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=script&lang=js":
/*!**********************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=script&lang=js ***!
  \**********************************************************************************************************************************************************************************************************************/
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



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({
  metaInfo: {
    title: "Dispatch Order"
  },
  computed: _objectSpread({}, (0,vuex__WEBPACK_IMPORTED_MODULE_1__.mapGetters)(["currentUser"])),
  data: function data() {
    return {
      isLoading: true,
      order: null,
      submitting: false,
      createdDispatch: {},
      form: {
        dispatch_date: this.today(),
        expected_delivery_date: "",
        courier_name: "",
        courier_service: "",
        tracking_number: "",
        parcel_count: 1,
        package_weight: "",
        shipping_charges: 0,
        cod_amount: 0,
        receiver_name: "",
        receiver_phone: "",
        dispatch_notes: ""
      }
    };
  },
  created: function created() {
    this.fetchOrder();
  },
  methods: {
    today: function today() {
      return new Date().toISOString().slice(0, 10);
    },
    fetchOrder: function fetchOrder() {
      var _this = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      axios.get("manual_orders/" + this.$route.params.id).then(function (response) {
        _this.order = response.data.order;
        _this.form.receiver_name = _this.order.customer_name;
        _this.form.receiver_phone = _this.order.customer_phone;
        _this.form.cod_amount = _this.order.payment_status === "cod" ? _this.order.due_amount : 0;
        if (!["confirmed", "ready_to_dispatch"].includes(_this.order.order_status)) {
          _this.order = null;
        }
      })["catch"](function () {
        _this.order = null;
      })["finally"](function () {
        _this.isLoading = false;
        nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    submitDispatch: function submitDispatch() {
      var _this2 = this;
      this.submitting = true;
      axios.post("manual_orders/" + this.order.id + "/dispatch", this.form).then(function (response) {
        _this2.createdDispatch = response.data;
        _this2.$bvModal.show("mo-dispatch-success-modal");
      })["catch"](function (error) {
        return _this2.makeToast("danger", _this2.errorMessage(error), "Failed");
      })["finally"](function () {
        _this2.submitting = false;
      });
    },
    downloadDispatchProof: function downloadDispatchProof() {
      var _this3 = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      axios.get("dispatches/" + this.createdDispatch.id + "/proof_pdf", {
        responseType: "blob"
      }).then(function (response) {
        var blobUrl = window.URL.createObjectURL(new Blob([response.data]));
        var link = document.createElement("a");
        link.href = blobUrl;
        link.setAttribute("download", "Dispatch-Proof-" + _this3.createdDispatch.dispatch_number + ".pdf");
        document.body.appendChild(link);
        link.click();
        link.remove();
      })["catch"](function () {
        return _this3.makeToast("danger", "Unable to generate the dispatch proof PDF.", "Failed");
      })["finally"](function () {
        return nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    goToOrder: function goToOrder() {
      this.$router.push("/app/manual-orders/" + this.order.id);
    },
    onSuccessModalHide: function onSuccessModalHide() {
      this.goToOrder();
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

/***/ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss":
/*!*************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss ***!
  \*************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
___CSS_LOADER_EXPORT___.push([module.id, ".mo-page {\n  background: #f8f7fb;\n}\n.mo-card {\n  background: #ffffff;\n  border: 1px solid rgba(17, 24, 39, 0.08);\n  border-radius: 8px;\n  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.06);\n  padding: 20px;\n}\n.mo-card-title {\n  font-size: 16px;\n  font-weight: 700;\n  margin-bottom: 16px;\n  color: #1f2937;\n}\n.mo-empty {\n  text-align: center;\n  padding: 40px;\n  color: #6b7280;\n}\n.mo-empty i {\n  display: block;\n  font-size: 30px;\n  margin-bottom: 8px;\n}\n.mo-summary-panel {\n  position: sticky;\n  top: 80px;\n}\n.mo-meta-row {\n  display: flex;\n  justify-content: space-between;\n  font-size: 13px;\n  margin-bottom: 6px;\n}\n.mo-summary-actions {\n  display: grid;\n  gap: 10px;\n  margin-top: 16px;\n}\n@media (max-width: 991.98px) {\n.mo-summary-panel {\n    position: static;\n}\n}", ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss":
/*!*****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss ***!
  \*****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! !../../../../../../node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js */ "./node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_dispatch_vue_vue_type_style_index_0_id_91ddc4f0_lang_scss__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! !!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss */ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss");

            

var options = {};

options.insert = "head";
options.singleton = false;

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_dispatch_vue_vue_type_style_index_0_id_91ddc4f0_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"], options);



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_dispatch_vue_vue_type_style_index_0_id_91ddc4f0_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"].locals || {});

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/dispatch.vue":
/*!******************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/dispatch.vue ***!
  \******************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _dispatch_vue_vue_type_template_id_91ddc4f0__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./dispatch.vue?vue&type=template&id=91ddc4f0 */ "./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=template&id=91ddc4f0");
/* harmony import */ var _dispatch_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./dispatch.vue?vue&type=script&lang=js */ "./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=script&lang=js");
/* harmony import */ var _dispatch_vue_vue_type_style_index_0_id_91ddc4f0_lang_scss__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss */ "./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss");
/* harmony import */ var _node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! !../../../../../../node_modules/vue-loader/lib/runtime/componentNormalizer.js */ "./node_modules/vue-loader/lib/runtime/componentNormalizer.js");



;


/* normalize component */

var component = (0,_node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _dispatch_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__["default"],
  _dispatch_vue_vue_type_template_id_91ddc4f0__WEBPACK_IMPORTED_MODULE_0__.render,
  _dispatch_vue_vue_type_template_id_91ddc4f0__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* hot reload */
if (false) { var api; }
component.options.__file = "resources/src/views/app/pages/manual_orders/dispatch.vue"
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (component.exports);

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=script&lang=js":
/*!******************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=script&lang=js ***!
  \******************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_dispatch_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./dispatch.vue?vue&type=script&lang=js */ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=script&lang=js");
 /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_dispatch_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__["default"]); 

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss":
/*!***************************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss ***!
  \***************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _node_modules_style_loader_dist_cjs_js_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_dispatch_vue_vue_type_style_index_0_id_91ddc4f0_lang_scss__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/style-loader/dist/cjs.js!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss */ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=style&index=0&id=91ddc4f0&lang=scss");


/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=template&id=91ddc4f0":
/*!************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=template&id=91ddc4f0 ***!
  \************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "render": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_dispatch_vue_vue_type_template_id_91ddc4f0__WEBPACK_IMPORTED_MODULE_0__.render),
/* harmony export */   "staticRenderFns": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_dispatch_vue_vue_type_template_id_91ddc4f0__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns)
/* harmony export */ });
/* harmony import */ var _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_dispatch_vue_vue_type_template_id_91ddc4f0__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./dispatch.vue?vue&type=template&id=91ddc4f0 */ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=template&id=91ddc4f0");


/***/ }),

/***/ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=template&id=91ddc4f0":
/*!***************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/dispatch.vue?vue&type=template&id=91ddc4f0 ***!
  \***************************************************************************************************************************************************************************************************************************************/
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
        attrs: { page: "Dispatch Order", folder: "Manual Orders" },
      }),
      _vm._v(" "),
      _vm.isLoading
        ? _c("div", { staticClass: "mo-loading" }, [
            _c("div", { staticClass: "spinner spinner-primary" }),
          ])
        : !_vm.order
        ? _c("div", { staticClass: "mo-empty" }, [
            _c("i", { staticClass: "i-Truck" }),
            _vm._v(" "),
            _c("p", [
              _vm._v("Order not found, or it is not eligible for dispatch."),
            ]),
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
                      _vm._v(
                        "Dispatch Order " + _vm._s(_vm.order.order_number)
                      ),
                    ]),
                    _vm._v(" "),
                    _c(
                      "b-form",
                      {
                        on: {
                          submit: function ($event) {
                            $event.preventDefault()
                            return _vm.submitDispatch.apply(null, arguments)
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
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "Dispatch date" } },
                                  [
                                    _c("b-form-input", {
                                      attrs: { type: "date" },
                                      model: {
                                        value: _vm.form.dispatch_date,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "dispatch_date",
                                            $$v
                                          )
                                        },
                                        expression: "form.dispatch_date",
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
                                    attrs: { label: "Expected delivery date" },
                                  },
                                  [
                                    _c("b-form-input", {
                                      attrs: { type: "date" },
                                      model: {
                                        value: _vm.form.expected_delivery_date,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "expected_delivery_date",
                                            $$v
                                          )
                                        },
                                        expression:
                                          "form.expected_delivery_date",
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
                                  { attrs: { label: "Courier name" } },
                                  [
                                    _c("b-form-input", {
                                      attrs: {
                                        placeholder: "e.g. TCS, Leopards, DHL",
                                      },
                                      model: {
                                        value: _vm.form.courier_name,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "courier_name",
                                            $$v
                                          )
                                        },
                                        expression: "form.courier_name",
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
                                  { attrs: { label: "Courier service" } },
                                  [
                                    _c("b-form-input", {
                                      attrs: {
                                        placeholder: "e.g. Overnight, Standard",
                                      },
                                      model: {
                                        value: _vm.form.courier_service,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "courier_service",
                                            $$v
                                          )
                                        },
                                        expression: "form.courier_service",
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
                                  { attrs: { label: "Tracking number" } },
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: _vm.form.tracking_number,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "tracking_number",
                                            $$v
                                          )
                                        },
                                        expression: "form.tracking_number",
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
                              { attrs: { md: "3", sm: "6" } },
                              [
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "Parcel count" } },
                                  [
                                    _c("b-form-input", {
                                      attrs: { type: "number", min: "1" },
                                      model: {
                                        value: _vm.form.parcel_count,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "parcel_count",
                                            _vm._n($$v)
                                          )
                                        },
                                        expression: "form.parcel_count",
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
                              { attrs: { md: "3", sm: "6" } },
                              [
                                _c(
                                  "b-form-group",
                                  { attrs: { label: "Package weight (kg)" } },
                                  [
                                    _c("b-form-input", {
                                      attrs: {
                                        type: "number",
                                        min: "0",
                                        step: "0.01",
                                      },
                                      model: {
                                        value: _vm.form.package_weight,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "package_weight",
                                            _vm._n($$v)
                                          )
                                        },
                                        expression: "form.package_weight",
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
                                  { attrs: { label: "Shipping charges" } },
                                  [
                                    _c("b-form-input", {
                                      attrs: {
                                        type: "number",
                                        min: "0",
                                        step: "0.01",
                                      },
                                      model: {
                                        value: _vm.form.shipping_charges,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "shipping_charges",
                                            _vm._n($$v)
                                          )
                                        },
                                        expression: "form.shipping_charges",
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
                                  { attrs: { label: "COD amount" } },
                                  [
                                    _c("b-form-input", {
                                      attrs: {
                                        type: "number",
                                        min: "0",
                                        step: "0.01",
                                      },
                                      model: {
                                        value: _vm.form.cod_amount,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "cod_amount",
                                            _vm._n($$v)
                                          )
                                        },
                                        expression: "form.cod_amount",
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
                                  { attrs: { label: "Receiver name" } },
                                  [
                                    _c("b-form-input", {
                                      attrs: {
                                        placeholder:
                                          "Defaults to customer name",
                                      },
                                      model: {
                                        value: _vm.form.receiver_name,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "receiver_name",
                                            $$v
                                          )
                                        },
                                        expression: "form.receiver_name",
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
                                  { attrs: { label: "Receiver phone" } },
                                  [
                                    _c("b-form-input", {
                                      attrs: {
                                        placeholder:
                                          "Defaults to customer phone",
                                      },
                                      model: {
                                        value: _vm.form.receiver_phone,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "receiver_phone",
                                            $$v
                                          )
                                        },
                                        expression: "form.receiver_phone",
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
                                  { attrs: { label: "Dispatch notes" } },
                                  [
                                    _c("b-form-textarea", {
                                      attrs: { rows: "3" },
                                      model: {
                                        value: _vm.form.dispatch_notes,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.form,
                                            "dispatch_notes",
                                            $$v
                                          )
                                        },
                                        expression: "form.dispatch_notes",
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
                          { staticClass: "mo-summary-actions" },
                          [
                            _c(
                              "b-button",
                              {
                                attrs: {
                                  variant: "light",
                                  to: "/app/manual-orders/" + _vm.order.id,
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
                                  disabled: _vm.submitting,
                                },
                              },
                              [
                                _vm.submitting
                                  ? _c("span", {
                                      staticClass:
                                        "spinner-border spinner-border-sm mr-2",
                                    })
                                  : _vm._e(),
                                _vm._v(" "),
                                _c("i", { staticClass: "i-Truck" }),
                                _vm._v(" Dispatch Order\n            "),
                              ]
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
                _c("div", { staticClass: "mo-card mo-summary-panel mb-30" }, [
                  _c("h3", { staticClass: "mo-card-title" }, [
                    _vm._v("Order Summary"),
                  ]),
                  _vm._v(" "),
                  _c("p", { staticClass: "mo-meta-row" }, [
                    _c("span", [_vm._v("Customer")]),
                    _c("strong", [_vm._v(_vm._s(_vm.order.customer_name))]),
                  ]),
                  _vm._v(" "),
                  _c("p", { staticClass: "mo-meta-row" }, [
                    _c("span", [_vm._v("Phone")]),
                    _c("strong", [_vm._v(_vm._s(_vm.order.customer_phone))]),
                  ]),
                  _vm._v(" "),
                  _c("p", { staticClass: "mo-meta-row" }, [
                    _c("span", [_vm._v("Shipping Address")]),
                  ]),
                  _vm._v(" "),
                  _c("p", [_vm._v(_vm._s(_vm.order.shipping_address))]),
                  _vm._v(" "),
                  _c("p", { staticClass: "mo-meta-row" }, [
                    _c("span", [_vm._v("Items")]),
                    _c("strong", [_vm._v(_vm._s(_vm.order.items.length))]),
                  ]),
                  _vm._v(" "),
                  _c("p", { staticClass: "mo-meta-row" }, [
                    _c("span", [_vm._v("Grand Total")]),
                    _c("strong", [
                      _vm._v(_vm._s(_vm.formatMoney(_vm.order.grand_total))),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("p", { staticClass: "mo-meta-row" }, [
                    _c("span", [_vm._v("Due Amount")]),
                    _c("strong", [
                      _vm._v(_vm._s(_vm.formatMoney(_vm.order.due_amount))),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("p", { staticClass: "mo-meta-row" }, [
                    _c("span", [_vm._v("Warehouse")]),
                    _c("strong", [_vm._v(_vm._s(_vm.order.warehouse_name))]),
                  ]),
                ]),
              ]),
            ],
            1
          ),
      _vm._v(" "),
      _c(
        "b-modal",
        {
          attrs: {
            "hide-footer": "",
            id: "mo-dispatch-success-modal",
            title: "Order Dispatched",
            "no-close-on-backdrop": "",
          },
          on: { hide: _vm.onSuccessModalHide },
        },
        [
          _c("div", { staticClass: "text-center" }, [
            _c("i", {
              staticClass: "i-Yes",
              staticStyle: { "font-size": "40px", color: "#15803d" },
            }),
            _vm._v(" "),
            _c("p", { staticClass: "mt-2" }, [
              _vm._v("Dispatch "),
              _c("strong", [
                _vm._v(_vm._s(_vm.createdDispatch.dispatch_number)),
              ]),
              _vm._v(" created and the order status updated."),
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
                  attrs: { variant: "outline-primary", block: "" },
                  on: { click: _vm.downloadDispatchProof },
                },
                [
                  _c("i", { staticClass: "i-File-ClipboardFileText" }),
                  _vm._v(" Download Dispatch Proof PDF\n      "),
                ]
              ),
              _vm._v(" "),
              _c(
                "b-button",
                {
                  attrs: { variant: "primary", block: "" },
                  on: { click: _vm.goToOrder },
                },
                [_vm._v("\n        View Order\n      ")]
              ),
            ],
            1
          ),
        ]
      ),
    ],
    1
  )
}
var staticRenderFns = []
render._withStripped = true



/***/ })

}]);