"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["product_purchase_lists_detail"],{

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

/***/ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=script&lang=js":
/*!******************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=script&lang=js ***!
  \******************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var vuex__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! vuex */ "./node_modules/vuex/dist/vuex.esm.js");
/* harmony import */ var nprogress__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! nprogress */ "./node_modules/nprogress/nprogress.js");
/* harmony import */ var nprogress__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(nprogress__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _NotAuthorize__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../NotAuthorize */ "./resources/src/views/app/pages/NotAuthorize.vue");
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




/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({
  metaInfo: {
    title: "Product Purchase List Details"
  },
  components: {
    NotAuthorize: _NotAuthorize__WEBPACK_IMPORTED_MODULE_1__["default"]
  },
  data: function data() {
    return {
      isLoading: true,
      list: null,
      permissions: {}
    };
  },
  computed: _objectSpread({}, (0,vuex__WEBPACK_IMPORTED_MODULE_2__.mapGetters)(["currentUserPermissions"])),
  created: function created() {
    if (this.currentUserPermissions && this.currentUserPermissions.includes("product_purchase_lists_view")) {
      this.fetchList();
    } else {
      this.isLoading = false;
    }
  },
  methods: {
    can: function can(action) {
      return !!this.permissions[action];
    },
    fetchList: function fetchList() {
      var _this = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      axios.get("product_purchase_lists/" + this.$route.params.id).then(function (response) {
        _this.list = response.data.list;
        _this.permissions = response.data.permissions || {};
        if (_this.$route.query.print === "1") {
          _this.$nextTick(function () {
            return setTimeout(function () {
              return window.print();
            }, 300);
          });
        }
      })["catch"](function (error) {
        return _this.makeToast("danger", _this.errorMessage(error), "Failed");
      })["finally"](function () {
        _this.isLoading = false;
        nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    duplicateList: function duplicateList() {
      var _this2 = this;
      axios.post("product_purchase_lists/" + this.list.id + "/duplicate").then(function (response) {
        var duplicated = response.data.list;
        _this2.makeToast("success", "Duplicated as " + duplicated.list_number + ".", "Success");
        _this2.$router.push("/app/products/purchase-lists/" + duplicated.id + "/edit");
      })["catch"](function (error) {
        return _this2.makeToast("danger", _this2.errorMessage(error), "Failed");
      });
    },
    deleteList: function deleteList() {
      var _this3 = this;
      this.$swal({
        title: "Delete this list?",
        text: "This action cannot be undone.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Delete"
      }).then(function (result) {
        if (!result.value) {
          return;
        }
        axios["delete"]("product_purchase_lists/" + _this3.list.id).then(function () {
          _this3.makeToast("success", "Product purchase list deleted.", "Success");
          _this3.$router.push("/app/products/purchase-lists");
        })["catch"](function (error) {
          return _this3.makeToast("danger", _this3.errorMessage(error), "Failed");
        });
      });
    },
    printList: function printList() {
      window.open("/product_purchase_lists/" + this.list.id + "/print", "_blank", "noopener");
    },
    downloadList: function downloadList() {
      this.downloadPdf("product_purchase_lists/" + this.list.id + "/pdf", "Product-Purchase-List-" + this.list.list_number + ".pdf");
    },
    downloadPdf: function downloadPdf(url, filename) {
      var _this4 = this;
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
        window.URL.revokeObjectURL(blobUrl);
      })["catch"](function () {
        return _this4.makeToast("danger", "Unable to generate the PDF.", "Failed");
      })["finally"](function () {
        return nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    formatDate: function formatDate(value) {
      return value || "-";
    },
    formatNumber: function formatNumber(value) {
      return Number(value || 0).toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      });
    },
    makeToast: function makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, {
        title: title,
        variant: variant,
        solid: true
      });
    },
    errorMessage: function errorMessage(error) {
      if (error.response && error.response.data && error.response.data.message) {
        return error.response.data.message;
      }
      return "Unable to complete the request.";
    }
  }
});

/***/ }),

/***/ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css":
/*!**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css ***!
  \**************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../../../../../../node_modules/css-loader/dist/runtime/api.js */ "./node_modules/css-loader/dist/runtime/api.js");
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_0__);
// Imports

var ___CSS_LOADER_EXPORT___ = _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_0___default()(function(i){return i[1]});
// Module
___CSS_LOADER_EXPORT___.push([module.id, "\n.ppl-page .ppl-loading,\n.ppl-page .ppl-empty {\n  min-height: 220px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex-direction: column;\n  color: #6b7280;\n}\n.ppl-card {\n  background: #fff;\n  border: 1px solid #e8e8ef;\n  border-radius: 8px;\n  padding: 18px;\n  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);\n}\n.ppl-detail-header {\n  display: flex;\n  justify-content: space-between;\n  align-items: flex-start;\n  gap: 16px;\n}\n.ppl-kicker {\n  margin: 0 0 4px;\n  color: #663399;\n  font-weight: 700;\n  text-transform: uppercase;\n  font-size: 11px;\n}\n.ppl-detail-header h2 {\n  margin: 0;\n  font-size: 24px;\n  font-weight: 700;\n}\n.ppl-support {\n  margin: 4px 0 0;\n  color: #6b7280;\n}\n.ppl-detail-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n  justify-content: flex-end;\n}\n.ppl-card-title {\n  margin: 0 0 16px;\n  font-size: 16px;\n  font-weight: 700;\n  color: #2f243d;\n}\n.ppl-items-table th {\n  white-space: nowrap;\n  color: #4b5563;\n  border-top: 0;\n}\n.ppl-items-table td {\n  vertical-align: middle;\n}\n.ppl-meta-row {\n  display: flex;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 8px 0;\n  border-bottom: 1px solid #eeeaf4;\n}\n.ppl-meta-row span {\n  color: #6b7280;\n}\n.ppl-signature-card {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 40px;\n  padding-top: 62px;\n}\n.ppl-signature-card span {\n  display: block;\n  border-top: 1px solid #4b5563;\n  padding-top: 8px;\n  color: #6b7280;\n}\n@media (max-width: 767px) {\n.ppl-detail-header,\n  .ppl-detail-actions {\n    flex-direction: column;\n    align-items: stretch;\n}\n.ppl-detail-actions .btn {\n    width: 100%;\n}\n.ppl-signature-card {\n    grid-template-columns: 1fr;\n}\n}\n@media print {\nbody {\n    background: #fff !important;\n}\n.side-content-wrap,\n  .main-header,\n  .breadcrumb,\n  .ppl-no-print,\n  .footer_wrap,\n  footer {\n    display: none !important;\n}\n.main-content {\n    margin: 0 !important;\n    padding: 0 !important;\n}\n.ppl-card {\n    border: 0;\n    box-shadow: none;\n    padding: 10px 0;\n}\n.ppl-print-surface {\n    color: #111827;\n    font-size: 12px;\n}\n.ppl-detail-header h2 {\n    font-size: 22px;\n}\n.ppl-items-table th,\n  .ppl-items-table td {\n    border: 1px solid #d1d5db !important;\n}\n}\n", ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css":
/*!******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css ***!
  \******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! !../../../../../../../node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js */ "./node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_clonedRuleSet_8_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_8_use_2_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_style_index_0_id_a9ccb58a_lang_css__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! !!../../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!../../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!../../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css */ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css");

            

var options = {};

options.insert = "head";
options.singleton = false;

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_clonedRuleSet_8_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_8_use_2_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_style_index_0_id_a9ccb58a_lang_css__WEBPACK_IMPORTED_MODULE_1__["default"], options);



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_clonedRuleSet_8_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_8_use_2_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_style_index_0_id_a9ccb58a_lang_css__WEBPACK_IMPORTED_MODULE_1__["default"].locals || {});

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

/***/ "./resources/src/views/app/pages/products/purchase_lists/detail.vue":
/*!**************************************************************************!*\
  !*** ./resources/src/views/app/pages/products/purchase_lists/detail.vue ***!
  \**************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _detail_vue_vue_type_template_id_a9ccb58a__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./detail.vue?vue&type=template&id=a9ccb58a */ "./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=template&id=a9ccb58a");
/* harmony import */ var _detail_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./detail.vue?vue&type=script&lang=js */ "./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=script&lang=js");
/* harmony import */ var _detail_vue_vue_type_style_index_0_id_a9ccb58a_lang_css__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css */ "./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css");
/* harmony import */ var _node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! !../../../../../../../node_modules/vue-loader/lib/runtime/componentNormalizer.js */ "./node_modules/vue-loader/lib/runtime/componentNormalizer.js");



;


/* normalize component */

var component = (0,_node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _detail_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__["default"],
  _detail_vue_vue_type_template_id_a9ccb58a__WEBPACK_IMPORTED_MODULE_0__.render,
  _detail_vue_vue_type_template_id_a9ccb58a__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* hot reload */
if (false) { var api; }
component.options.__file = "resources/src/views/app/pages/products/purchase_lists/detail.vue"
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

/***/ "./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=script&lang=js":
/*!**************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=script&lang=js ***!
  \**************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../../node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!../../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./detail.vue?vue&type=script&lang=js */ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=script&lang=js");
 /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__["default"]); 

/***/ }),

/***/ "./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css":
/*!**********************************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css ***!
  \**********************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _node_modules_style_loader_dist_cjs_js_node_modules_css_loader_dist_cjs_js_clonedRuleSet_8_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_8_use_2_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_style_index_0_id_a9ccb58a_lang_css__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../../node_modules/style-loader/dist/cjs.js!../../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!../../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!../../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css */ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=style&index=0&id=a9ccb58a&lang=css");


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

/***/ "./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=template&id=a9ccb58a":
/*!********************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=template&id=a9ccb58a ***!
  \********************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "render": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_template_id_a9ccb58a__WEBPACK_IMPORTED_MODULE_0__.render),
/* harmony export */   "staticRenderFns": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_template_id_a9ccb58a__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns)
/* harmony export */ });
/* harmony import */ var _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_detail_vue_vue_type_template_id_a9ccb58a__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../../node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!../../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./detail.vue?vue&type=template&id=a9ccb58a */ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=template&id=a9ccb58a");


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

/***/ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=template&id=a9ccb58a":
/*!***********************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/detail.vue?vue&type=template&id=a9ccb58a ***!
  \***********************************************************************************************************************************************************************************************************************************************/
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
    { staticClass: "main-content ppl-page ppl-detail-page" },
    [
      _c("breadcumb", {
        attrs: { page: "Product Purchase List Details", folder: "Products" },
      }),
      _vm._v(" "),
      !_vm.currentUserPermissions ||
      !_vm.currentUserPermissions.includes("product_purchase_lists_view")
        ? _c("div", [_c("not-authorize")], 1)
        : _vm.isLoading
        ? _c("div", { staticClass: "ppl-loading" }, [
            _c("div", { staticClass: "spinner spinner-primary" }),
          ])
        : !_vm.list
        ? _c("div", { staticClass: "ppl-empty" }, [
            _c("i", { staticClass: "i-Box-Full" }),
            _vm._v(" "),
            _c("p", [_vm._v("Product purchase list not found.")]),
          ])
        : _c(
            "div",
            { staticClass: "ppl-print-surface" },
            [
              _c("div", { staticClass: "ppl-detail-header ppl-card mb-30" }, [
                _c("div", [
                  _c("p", { staticClass: "ppl-kicker" }, [
                    _vm._v("New Product Purchase List"),
                  ]),
                  _vm._v(" "),
                  _c("h2", [_vm._v(_vm._s(_vm.list.list_number))]),
                  _vm._v(" "),
                  _c("p", { staticClass: "ppl-support" }, [
                    _vm._v(_vm._s(_vm.formatDate(_vm.list.list_date)) + " "),
                    _vm.list.title
                      ? _c("span", [_vm._v("- " + _vm._s(_vm.list.title))])
                      : _vm._e(),
                  ]),
                ]),
                _vm._v(" "),
                _c(
                  "div",
                  { staticClass: "ppl-detail-actions ppl-no-print" },
                  [
                    _vm.can("update")
                      ? _c(
                          "b-button",
                          {
                            attrs: {
                              variant: "outline-primary",
                              to:
                                "/app/products/purchase-lists/" +
                                _vm.list.id +
                                "/edit",
                            },
                          },
                          [
                            _c("i", { staticClass: "i-Edit" }),
                            _vm._v(" Edit\n        "),
                          ]
                        )
                      : _vm._e(),
                    _vm._v(" "),
                    _vm.can("create")
                      ? _c(
                          "b-button",
                          {
                            attrs: { variant: "light" },
                            on: { click: _vm.duplicateList },
                          },
                          [
                            _c("i", { staticClass: "i-Files" }),
                            _vm._v(" Duplicate\n        "),
                          ]
                        )
                      : _vm._e(),
                    _vm._v(" "),
                    _c(
                      "b-button",
                      {
                        attrs: { variant: "light" },
                        on: { click: _vm.printList },
                      },
                      [
                        _c("i", { staticClass: "i-File-ClipboardFileText" }),
                        _vm._v(" Print List\n        "),
                      ]
                    ),
                    _vm._v(" "),
                    _vm.can("print_download")
                      ? _c(
                          "b-button",
                          {
                            attrs: { variant: "primary" },
                            on: { click: _vm.downloadList },
                          },
                          [
                            _c("i", { staticClass: "i-Download" }),
                            _vm._v(" Download PDF\n        "),
                          ]
                        )
                      : _vm._e(),
                    _vm._v(" "),
                    _vm.can("delete")
                      ? _c(
                          "b-button",
                          {
                            attrs: { variant: "outline-danger" },
                            on: { click: _vm.deleteList },
                          },
                          [
                            _c("i", { staticClass: "i-Close-Window" }),
                            _vm._v(" Delete\n        "),
                          ]
                        )
                      : _vm._e(),
                  ],
                  1
                ),
              ]),
              _vm._v(" "),
              _c(
                "b-row",
                [
                  _c("b-col", { attrs: { lg: "8", md: "12" } }, [
                    _c("div", { staticClass: "ppl-card mb-30" }, [
                      _c("h3", { staticClass: "ppl-card-title" }, [
                        _vm._v("Product Items"),
                      ]),
                      _vm._v(" "),
                      _c("div", { staticClass: "table-responsive" }, [
                        _c("table", { staticClass: "table ppl-items-table" }, [
                          _c("thead", [
                            _c("tr", [
                              _c("th", [_vm._v("Sr")]),
                              _vm._v(" "),
                              _c("th", [_vm._v("Product Name")]),
                              _vm._v(" "),
                              _c("th", [_vm._v("Category")]),
                              _vm._v(" "),
                              _c("th", [_vm._v("Colour")]),
                              _vm._v(" "),
                              _c("th", { staticClass: "text-right" }, [
                                _vm._v("Quantity"),
                              ]),
                              _vm._v(" "),
                              _c("th", [_vm._v("Item Notes")]),
                            ]),
                          ]),
                          _vm._v(" "),
                          _c(
                            "tbody",
                            _vm._l(_vm.list.items, function (item) {
                              return _c("tr", { key: item.id || item.serial }, [
                                _c("td", [_vm._v(_vm._s(item.serial))]),
                                _vm._v(" "),
                                _c("td", [_vm._v(_vm._s(item.product_name))]),
                                _vm._v(" "),
                                _c("td", [
                                  _vm._v(_vm._s(item.category_name || "-")),
                                ]),
                                _vm._v(" "),
                                _c("td", [
                                  _vm._v(_vm._s(item.color_name || "-")),
                                ]),
                                _vm._v(" "),
                                _c("td", { staticClass: "text-right" }, [
                                  _vm._v(
                                    _vm._s(_vm.formatNumber(item.quantity))
                                  ),
                                ]),
                                _vm._v(" "),
                                _c("td", [_vm._v(_vm._s(item.notes || "-"))]),
                              ])
                            }),
                            0
                          ),
                        ]),
                      ]),
                    ]),
                    _vm._v(" "),
                    _c("div", { staticClass: "ppl-card mb-30" }, [
                      _c("h3", { staticClass: "ppl-card-title" }, [
                        _vm._v("Additional Note"),
                      ]),
                      _vm._v(" "),
                      _c("p", { staticClass: "mb-0" }, [
                        _vm._v(_vm._s(_vm.list.notes)),
                      ]),
                    ]),
                    _vm._v(" "),
                    _c(
                      "div",
                      { staticClass: "ppl-card ppl-signature-card mb-30" },
                      [
                        _c("div", [
                          _c("span", [_vm._v("Prepared By")]),
                          _vm._v(" "),
                          _c("strong", [_vm._v(_vm._s(_vm.list.created_by))]),
                        ]),
                        _vm._v(" "),
                        _c("div", [
                          _c("span", [_vm._v("Supplier Signature")]),
                          _vm._v(" "),
                          _c("strong", [_vm._v(" ")]),
                        ]),
                      ]
                    ),
                  ]),
                  _vm._v(" "),
                  _c("b-col", { attrs: { lg: "4", md: "12" } }, [
                    _c("div", { staticClass: "ppl-card mb-30" }, [
                      _c("h3", { staticClass: "ppl-card-title" }, [
                        _vm._v("List Details"),
                      ]),
                      _vm._v(" "),
                      _c("p", { staticClass: "ppl-meta-row" }, [
                        _c("span", [_vm._v("List Number")]),
                        _c("strong", [_vm._v(_vm._s(_vm.list.list_number))]),
                      ]),
                      _vm._v(" "),
                      _c("p", { staticClass: "ppl-meta-row" }, [
                        _c("span", [_vm._v("Date")]),
                        _c("strong", [
                          _vm._v(_vm._s(_vm.formatDate(_vm.list.list_date))),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c("p", { staticClass: "ppl-meta-row" }, [
                        _c("span", [_vm._v("Supplier")]),
                        _c("strong", [
                          _vm._v(
                            _vm._s(
                              _vm.list.supplier ? _vm.list.supplier.name : "-"
                            )
                          ),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c("p", { staticClass: "ppl-meta-row" }, [
                        _c("span", [_vm._v("Total Products")]),
                        _c("strong", [_vm._v(_vm._s(_vm.list.total_products))]),
                      ]),
                      _vm._v(" "),
                      _c("p", { staticClass: "ppl-meta-row" }, [
                        _c("span", [_vm._v("Total Quantity")]),
                        _c("strong", [
                          _vm._v(
                            _vm._s(_vm.formatNumber(_vm.list.total_quantity))
                          ),
                        ]),
                      ]),
                      _vm._v(" "),
                      _c("p", { staticClass: "ppl-meta-row" }, [
                        _c("span", [_vm._v("Created By")]),
                        _c("strong", [_vm._v(_vm._s(_vm.list.created_by))]),
                      ]),
                    ]),
                    _vm._v(" "),
                    _vm.list.supplier
                      ? _c("div", { staticClass: "ppl-card mb-30" }, [
                          _c("h3", { staticClass: "ppl-card-title" }, [
                            _vm._v("Supplier Contact"),
                          ]),
                          _vm._v(" "),
                          _c("p", { staticClass: "mb-1" }, [
                            _c("strong", [
                              _vm._v(_vm._s(_vm.list.supplier.name)),
                            ]),
                          ]),
                          _vm._v(" "),
                          _vm.list.supplier.phone
                            ? _c("p", { staticClass: "mb-1" }, [
                                _vm._v(_vm._s(_vm.list.supplier.phone)),
                              ])
                            : _vm._e(),
                          _vm._v(" "),
                          _vm.list.supplier.email
                            ? _c("p", { staticClass: "mb-1" }, [
                                _vm._v(_vm._s(_vm.list.supplier.email)),
                              ])
                            : _vm._e(),
                          _vm._v(" "),
                          _vm.list.supplier.adresse
                            ? _c("p", { staticClass: "mb-0" }, [
                                _vm._v(_vm._s(_vm.list.supplier.adresse)),
                              ])
                            : _vm._e(),
                        ])
                      : _vm._e(),
                  ]),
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