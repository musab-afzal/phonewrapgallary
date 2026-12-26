"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["manual_orders_slip"],{

/***/ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=script&lang=js":
/*!************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=script&lang=js ***!
  \************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var vuex__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! vuex */ "./node_modules/vuex/dist/vuex.esm.js");
/* harmony import */ var nprogress__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! nprogress */ "./node_modules/nprogress/nprogress.js");
/* harmony import */ var nprogress__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(nprogress__WEBPACK_IMPORTED_MODULE_0__);
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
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



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({
  metaInfo: {
    title: "Order Slip"
  },
  data: function data() {
    return {
      isLoading: true,
      order: null,
      settings: {},
      symbol: "",
      generatedAt: new Date().toISOString().slice(0, 16).replace("T", " ")
    };
  },
  computed: _objectSpread({}, (0,vuex__WEBPACK_IMPORTED_MODULE_1__.mapGetters)(["currentUser"])),
  created: function created() {
    this.fetchData();
  },
  methods: {
    fetchData: function fetchData() {
      var _this = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      Promise.all([axios.get("manual_orders/" + this.$route.params.id), axios.get("manual_orders_print_bootstrap")]).then(function (_ref) {
        var _ref2 = _slicedToArray(_ref, 2),
          orderRes = _ref2[0],
          printRes = _ref2[1];
        _this.order = orderRes.data.order;
        _this.settings = printRes.data.settings || {};
        _this.symbol = printRes.data.symbol || "";
      })["catch"](function () {
        _this.order = null;
      })["finally"](function () {
        _this.isLoading = false;
        nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    printPage: function printPage() {
      window.print();
    },
    downloadPdf: function downloadPdf() {
      var _this2 = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      axios.get("manual_orders/" + this.order.id + "/order_slip_pdf", {
        responseType: "blob"
      }).then(function (response) {
        var url = window.URL.createObjectURL(new Blob([response.data]));
        var link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "Order-" + _this2.order.order_number + ".pdf");
        document.body.appendChild(link);
        link.click();
        link.remove();
      })["finally"](function () {
        return nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    downloadImage: function downloadImage() {
      var _this3 = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      __webpack_require__.e(/*! import() */ "node_modules_html2canvas_dist_html2canvas_js").then(__webpack_require__.t.bind(__webpack_require__, /*! html2canvas */ "./node_modules/html2canvas/dist/html2canvas.js", 23)).then(function (_ref3) {
        var html2canvas = _ref3["default"];
        html2canvas(document.getElementById("mo-print-sheet"), {
          scale: 2,
          backgroundColor: "#ffffff"
        }).then(function (canvas) {
          var link = document.createElement("a");
          link.href = canvas.toDataURL("image/png");
          link.setAttribute("download", "Order-" + _this3.order.order_number + ".png");
          document.body.appendChild(link);
          link.click();
          link.remove();
          nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
        });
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
    formatNumber: function formatNumber(value) {
      return Number(value || 0).toFixed(2);
    }
  }
});

/***/ }),

/***/ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss":
/*!***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss ***!
  \***************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
___CSS_LOADER_EXPORT___.push([module.id, ".mo-print-page {\n  background: #f1f0f5;\n}\n.mo-print-actions {\n  display: flex;\n  gap: 10px;\n  margin-bottom: 16px;\n  flex-wrap: wrap;\n}\n.mo-print-sheet {\n  max-width: 820px;\n  margin: 0 auto;\n  background: #fff;\n  padding: 30px;\n  border-radius: 8px;\n  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.08);\n  font-size: 13px;\n  color: #111827;\n}\n.mo-print-header {\n  display: flex;\n  justify-content: space-between;\n  align-items: flex-start;\n  border-bottom: 2px solid #eee;\n  padding-bottom: 16px;\n  margin-bottom: 16px;\n  gap: 16px;\n}\n.mo-print-logo {\n  width: 60px;\n  height: 60px;\n  -o-object-fit: cover;\n     object-fit: cover;\n  border-radius: 8px;\n}\n.mo-print-company {\n  flex: 1;\n  font-size: 12px;\n  color: #4b5563;\n}\n.mo-print-title {\n  text-align: right;\n}\n.mo-print-title h2 {\n  margin: 0;\n  font-size: 18px;\n  color: #6366f1;\n}\n.mo-print-parties {\n  display: flex;\n  justify-content: space-between;\n  gap: 20px;\n  margin-bottom: 20px;\n}\n.mo-print-parties h4 {\n  font-size: 12px;\n  text-transform: uppercase;\n  color: #6b7280;\n  margin-bottom: 6px;\n}\n.mo-print-table {\n  width: 100%;\n  border-collapse: collapse;\n  margin-bottom: 20px;\n}\n.mo-print-table th {\n  background: #f3f4f6;\n  font-size: 11px;\n  text-transform: uppercase;\n  padding: 8px;\n  text-align: left;\n}\n.mo-print-table td {\n  padding: 8px;\n  border-bottom: 1px solid #f1f1f1;\n}\n.mo-print-totals {\n  max-width: 300px;\n  margin-left: auto;\n}\n.mo-print-totals div {\n  display: flex;\n  justify-content: space-between;\n  padding: 4px 0;\n}\n.mo-print-grand {\n  border-top: 1px solid #ddd;\n  margin-top: 6px;\n  padding-top: 8px !important;\n  font-size: 15px;\n}\n.mo-print-notes {\n  clear: both;\n  margin-top: 16px;\n  padding-top: 12px;\n  border-top: 1px dashed #eee;\n}\n.mo-print-footer {\n  margin-top: 24px;\n  text-align: center;\n  font-size: 11px;\n  color: #9ca3af;\n}\n.mo-loading, .mo-empty {\n  text-align: center;\n  padding: 40px;\n  color: #6b7280;\n}\n@media print {\n.no-print,\n#app .app-sidebar,\n#app .navbar,\n.breadcrumb-wrapper {\n    display: none !important;\n}\nbody * {\n    visibility: hidden;\n}\n#mo-print-sheet,\n#mo-print-sheet * {\n    visibility: visible;\n}\n#mo-print-sheet {\n    position: absolute;\n    left: 0;\n    top: 0;\n    width: 100%;\n    box-shadow: none;\n    margin: 0;\n}\n}", ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss":
/*!*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss ***!
  \*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! !../../../../../../node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js */ "./node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_order_slip_vue_vue_type_style_index_0_id_3a4eeb9f_lang_scss__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! !!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss */ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss");

            

var options = {};

options.insert = "head";
options.singleton = false;

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_order_slip_vue_vue_type_style_index_0_id_3a4eeb9f_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"], options);



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_order_slip_vue_vue_type_style_index_0_id_3a4eeb9f_lang_scss__WEBPACK_IMPORTED_MODULE_1__["default"].locals || {});

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/order_slip.vue":
/*!********************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/order_slip.vue ***!
  \********************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _order_slip_vue_vue_type_template_id_3a4eeb9f__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./order_slip.vue?vue&type=template&id=3a4eeb9f */ "./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=template&id=3a4eeb9f");
/* harmony import */ var _order_slip_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./order_slip.vue?vue&type=script&lang=js */ "./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=script&lang=js");
/* harmony import */ var _order_slip_vue_vue_type_style_index_0_id_3a4eeb9f_lang_scss__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss */ "./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss");
/* harmony import */ var _node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! !../../../../../../node_modules/vue-loader/lib/runtime/componentNormalizer.js */ "./node_modules/vue-loader/lib/runtime/componentNormalizer.js");



;


/* normalize component */

var component = (0,_node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _order_slip_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__["default"],
  _order_slip_vue_vue_type_template_id_3a4eeb9f__WEBPACK_IMPORTED_MODULE_0__.render,
  _order_slip_vue_vue_type_template_id_3a4eeb9f__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* hot reload */
if (false) { var api; }
component.options.__file = "resources/src/views/app/pages/manual_orders/order_slip.vue"
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (component.exports);

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=script&lang=js":
/*!********************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=script&lang=js ***!
  \********************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_order_slip_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./order_slip.vue?vue&type=script&lang=js */ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=script&lang=js");
 /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_order_slip_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__["default"]); 

/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss":
/*!*****************************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss ***!
  \*****************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _node_modules_style_loader_dist_cjs_js_node_modules_css_loader_dist_cjs_js_clonedRuleSet_11_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_11_use_2_node_modules_sass_loader_dist_cjs_js_clonedRuleSet_11_use_3_node_modules_vue_loader_lib_index_js_vue_loader_options_order_slip_vue_vue_type_style_index_0_id_3a4eeb9f_lang_scss__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/style-loader/dist/cjs.js!../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!../../../../../../node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss */ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-11.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-11.use[2]!./node_modules/sass-loader/dist/cjs.js??clonedRuleSet-11.use[3]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=style&index=0&id=3a4eeb9f&lang=scss");


/***/ }),

/***/ "./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=template&id=3a4eeb9f":
/*!**************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=template&id=3a4eeb9f ***!
  \**************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "render": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_order_slip_vue_vue_type_template_id_3a4eeb9f__WEBPACK_IMPORTED_MODULE_0__.render),
/* harmony export */   "staticRenderFns": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_order_slip_vue_vue_type_template_id_3a4eeb9f__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns)
/* harmony export */ });
/* harmony import */ var _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_order_slip_vue_vue_type_template_id_3a4eeb9f__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./order_slip.vue?vue&type=template&id=3a4eeb9f */ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=template&id=3a4eeb9f");


/***/ }),

/***/ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=template&id=3a4eeb9f":
/*!*****************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/manual_orders/order_slip.vue?vue&type=template&id=3a4eeb9f ***!
  \*****************************************************************************************************************************************************************************************************************************************/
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
    { staticClass: "main-content mo-page mo-print-page" },
    [
      _c("breadcumb", {
        attrs: { page: "Order Slip", folder: "Manual Orders" },
      }),
      _vm._v(" "),
      _vm.isLoading
        ? _c("div", { staticClass: "mo-loading" }, [
            _c("div", { staticClass: "spinner spinner-primary" }),
          ])
        : !_vm.order
        ? _c("div", { staticClass: "mo-empty" }, [
            _c("i", { staticClass: "i-Box-Full" }),
            _c("p", [_vm._v("Order not found.")]),
          ])
        : _c("div", [
            _c(
              "div",
              { staticClass: "mo-print-actions no-print" },
              [
                _c(
                  "b-button",
                  {
                    attrs: {
                      variant: "light",
                      to: "/app/manual-orders/" + _vm.order.id,
                    },
                  },
                  [_c("i", { staticClass: "i-Arrow-Left" }), _vm._v(" Back")]
                ),
                _vm._v(" "),
                _c(
                  "b-button",
                  {
                    attrs: { variant: "outline-primary" },
                    on: { click: _vm.printPage },
                  },
                  [_c("i", { staticClass: "i-Printer" }), _vm._v(" Print")]
                ),
                _vm._v(" "),
                _c(
                  "b-button",
                  {
                    attrs: { variant: "outline-primary" },
                    on: { click: _vm.downloadPdf },
                  },
                  [
                    _c("i", { staticClass: "i-File-ClipboardFileText" }),
                    _vm._v(" Download PDF"),
                  ]
                ),
                _vm._v(" "),
                _c(
                  "b-button",
                  {
                    attrs: { variant: "outline-primary" },
                    on: { click: _vm.downloadImage },
                  },
                  [
                    _c("i", { staticClass: "i-Picture" }),
                    _vm._v(" Download Image"),
                  ]
                ),
              ],
              1
            ),
            _vm._v(" "),
            _c(
              "div",
              {
                staticClass: "mo-print-sheet",
                attrs: { id: "mo-print-sheet" },
              },
              [
                _c("div", { staticClass: "mo-print-header" }, [
                  _vm.settings.logo
                    ? _c("img", {
                        staticClass: "mo-print-logo",
                        attrs: { src: "/images/" + _vm.settings.logo },
                      })
                    : _vm._e(),
                  _vm._v(" "),
                  _c("div", { staticClass: "mo-print-company" }, [
                    _c("strong", [_vm._v(_vm._s(_vm.settings.CompanyName))]),
                    _vm._v(" "),
                    _c("div", [_vm._v(_vm._s(_vm.settings.CompanyAdress))]),
                    _vm._v(" "),
                    _c("div", [
                      _vm._v(_vm._s(_vm.settings.CompanyPhone) + " "),
                      _vm.settings.email
                        ? _c("span", [
                            _vm._v("· " + _vm._s(_vm.settings.email)),
                          ])
                        : _vm._e(),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("div", { staticClass: "mo-print-title" }, [
                    _c("h2", [_vm._v("Order Slip")]),
                    _vm._v(" "),
                    _c("div", [_vm._v(_vm._s(_vm.order.order_number))]),
                    _vm._v(" "),
                    _c("div", [
                      _vm._v(_vm._s(_vm.formatDate(_vm.order.order_date))),
                    ]),
                  ]),
                ]),
                _vm._v(" "),
                _c("div", { staticClass: "mo-print-parties" }, [
                  _c("div", [
                    _c("h4", [_vm._v("Customer")]),
                    _vm._v(" "),
                    _c("div", [_vm._v(_vm._s(_vm.order.customer_name))]),
                    _vm._v(" "),
                    _c("div", [_vm._v(_vm._s(_vm.order.customer_phone))]),
                    _vm._v(" "),
                    _vm.order.client_email
                      ? _c("div", [_vm._v(_vm._s(_vm.order.client_email))])
                      : _vm._e(),
                    _vm._v(" "),
                    _c("div", [_vm._v(_vm._s(_vm.order.shipping_address))]),
                  ]),
                  _vm._v(" "),
                  _c("div", [
                    _c("h4", [_vm._v("Order Info")]),
                    _vm._v(" "),
                    _c("div", [
                      _vm._v(
                        "Status: " + _vm._s(_vm.label(_vm.order.order_status))
                      ),
                    ]),
                    _vm._v(" "),
                    _c("div", [
                      _vm._v(
                        "Payment: " +
                          _vm._s(_vm.label(_vm.order.payment_status))
                      ),
                    ]),
                    _vm._v(" "),
                    _vm.order.payment_method
                      ? _c("div", [
                          _vm._v(
                            "Method: " +
                              _vm._s(_vm.label(_vm.order.payment_method))
                          ),
                        ])
                      : _vm._e(),
                  ]),
                ]),
                _vm._v(" "),
                _c("table", { staticClass: "mo-print-table" }, [
                  _vm._m(0),
                  _vm._v(" "),
                  _c(
                    "tbody",
                    _vm._l(_vm.order.items, function (item) {
                      return _c("tr", { key: item.id }, [
                        _c("td", [
                          _vm._v(_vm._s(item.name) + " "),
                          _c("small", [_vm._v("(" + _vm._s(item.code) + ")")]),
                        ]),
                        _vm._v(" "),
                        _c("td", { staticClass: "text-right" }, [
                          _vm._v(_vm._s(_vm.formatNumber(item.unit_price))),
                        ]),
                        _vm._v(" "),
                        _c("td", { staticClass: "text-center" }, [
                          _vm._v(_vm._s(_vm.formatNumber(item.quantity))),
                        ]),
                        _vm._v(" "),
                        _c("td", { staticClass: "text-right" }, [
                          _vm._v(
                            _vm._s(_vm.formatNumber(item.discount_amount))
                          ),
                        ]),
                        _vm._v(" "),
                        _c("td", { staticClass: "text-right" }, [
                          _vm._v(_vm._s(_vm.formatNumber(item.tax_amount))),
                        ]),
                        _vm._v(" "),
                        _c("td", { staticClass: "text-right" }, [
                          _vm._v(_vm._s(_vm.formatNumber(item.line_total))),
                        ]),
                      ])
                    }),
                    0
                  ),
                ]),
                _vm._v(" "),
                _c("div", { staticClass: "mo-print-totals" }, [
                  _c("div", [
                    _c("span", [_vm._v("Subtotal")]),
                    _c("strong", [
                      _vm._v(
                        _vm._s(_vm.symbol) +
                          " " +
                          _vm._s(_vm.formatNumber(_vm.order.subtotal))
                      ),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("div", [
                    _c("span", [_vm._v("Discount")]),
                    _c("strong", [
                      _vm._v(
                        _vm._s(_vm.symbol) +
                          " " +
                          _vm._s(_vm.formatNumber(_vm.order.discount_amount))
                      ),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("div", [
                    _c("span", [_vm._v("Tax")]),
                    _c("strong", [
                      _vm._v(
                        _vm._s(_vm.symbol) +
                          " " +
                          _vm._s(_vm.formatNumber(_vm.order.tax_amount))
                      ),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("div", [
                    _c("span", [_vm._v("Shipping")]),
                    _c("strong", [
                      _vm._v(
                        _vm._s(_vm.symbol) +
                          " " +
                          _vm._s(_vm.formatNumber(_vm.order.shipping_charges))
                      ),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("div", { staticClass: "mo-print-grand" }, [
                    _c("span", [_vm._v("Grand Total")]),
                    _c("strong", [
                      _vm._v(
                        _vm._s(_vm.symbol) +
                          " " +
                          _vm._s(_vm.formatNumber(_vm.order.grand_total))
                      ),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("div", [
                    _c("span", [_vm._v("Paid Amount")]),
                    _c("strong", [
                      _vm._v(
                        _vm._s(_vm.symbol) +
                          " " +
                          _vm._s(_vm.formatNumber(_vm.order.paid_amount))
                      ),
                    ]),
                  ]),
                  _vm._v(" "),
                  _c("div", [
                    _c("span", [_vm._v("Due / COD")]),
                    _c("strong", [
                      _vm._v(
                        _vm._s(_vm.symbol) +
                          " " +
                          _vm._s(_vm.formatNumber(_vm.order.due_amount))
                      ),
                    ]),
                  ]),
                ]),
                _vm._v(" "),
                _vm.order.order_notes
                  ? _c("div", { staticClass: "mo-print-notes" }, [
                      _c("strong", [_vm._v("Notes:")]),
                      _vm._v(" " + _vm._s(_vm.order.order_notes)),
                    ])
                  : _vm._e(),
                _vm._v(" "),
                _c("div", { staticClass: "mo-print-footer" }, [
                  _vm._v(
                    "\n        Generated by " +
                      _vm._s(_vm.currentUser.username) +
                      " on " +
                      _vm._s(_vm.generatedAt) +
                      "\n      "
                  ),
                ]),
              ]
            ),
          ]),
    ],
    1
  )
}
var staticRenderFns = [
  function () {
    var _vm = this
    var _h = _vm.$createElement
    var _c = _vm._self._c || _h
    return _c("thead", [
      _c("tr", [
        _c("th", [_vm._v("Product")]),
        _vm._v(" "),
        _c("th", { staticClass: "text-right" }, [_vm._v("Unit Price")]),
        _vm._v(" "),
        _c("th", { staticClass: "text-center" }, [_vm._v("Qty")]),
        _vm._v(" "),
        _c("th", { staticClass: "text-right" }, [_vm._v("Discount")]),
        _vm._v(" "),
        _c("th", { staticClass: "text-right" }, [_vm._v("Tax")]),
        _vm._v(" "),
        _c("th", { staticClass: "text-right" }, [_vm._v("Total")]),
      ]),
    ])
  },
]
render._withStripped = true



/***/ })

}]);