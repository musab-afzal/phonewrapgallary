"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([["product_purchase_lists_form"],{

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

/***/ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=script&lang=js":
/*!****************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=script&lang=js ***!
  \****************************************************************************************************************************************************************************************************************************/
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
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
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
  metaInfo: function metaInfo() {
    return {
      title: this.pageTitle
    };
  },
  components: {
    NotAuthorize: _NotAuthorize__WEBPACK_IMPORTED_MODULE_1__["default"]
  },
  data: function data() {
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
  computed: _objectSpread(_objectSpread({}, (0,vuex__WEBPACK_IMPORTED_MODULE_2__.mapGetters)(["currentUserPermissions"])), {}, {
    isEdit: function isEdit() {
      return !!this.$route.params.id;
    },
    pageTitle: function pageTitle() {
      return this.isEdit ? "Edit Product Purchase List" : "Create Product Purchase List";
    },
    isAuthorized: function isAuthorized() {
      var permission = this.isEdit ? "product_purchase_lists_edit" : "product_purchase_lists_add";
      return this.currentUserPermissions && this.currentUserPermissions.includes(permission);
    },
    supplierOptions: function supplierOptions() {
      return this.suppliers.map(function (supplier) {
        return {
          label: supplier.name + (supplier.phone ? " - " + supplier.phone : ""),
          value: supplier.id
        };
      });
    },
    totalQuantity: function totalQuantity() {
      return this.items.reduce(function (sum, item) {
        return sum + Number(item.quantity || 0);
      }, 0);
    },
    productNameState: function productNameState() {
      if (!this.touchedProduct) {
        return null;
      }
      return this.productForm.product_name.trim() !== "";
    },
    quantityState: function quantityState() {
      if (!this.touchedQuantity) {
        return null;
      }
      return Number(this.productForm.quantity) > 0;
    }
  }),
  created: function created() {
    if (!this.isAuthorized) {
      this.isLoading = false;
      return;
    }
    this.fetchFormData();
  },
  beforeDestroy: function beforeDestroy() {
    clearTimeout(this.suggestionTimer);
    if (this.suggestionCancelSource) {
      this.suggestionCancelSource.cancel("Component destroyed");
    }
  },
  methods: {
    today: function today() {
      return new Date().toISOString().slice(0, 10);
    },
    fetchFormData: function fetchFormData() {
      var _this = this;
      nprogress__WEBPACK_IMPORTED_MODULE_0___default().start();
      var url = this.isEdit ? "product_purchase_lists/" + this.$route.params.id + "/edit" : "product_purchase_lists/create";
      axios.get(url).then(function (response) {
        _this.suppliers = response.data.suppliers || [];
        _this.listNumberPreview = response.data.list_number_preview || "";
        if (_this.isEdit && response.data.list) {
          _this.hydrateList(response.data.list);
        }
      })["catch"](function (error) {
        return _this.makeToast("danger", _this.errorMessage(error), "Failed");
      })["finally"](function () {
        _this.isLoading = false;
        nprogress__WEBPACK_IMPORTED_MODULE_0___default().done();
      });
    },
    hydrateList: function hydrateList(list) {
      this.list = {
        id: list.id,
        list_number: list.list_number,
        list_date: list.list_date,
        provider_id: list.provider_id,
        title: list.title || "",
        notes: list.notes || ""
      };
      this.items = (list.items || []).map(function (item) {
        return {
          product_name: item.product_name,
          category_name: item.category_name || "",
          quantity: item.quantity,
          color_name: item.color_name || "",
          notes: item.notes || "",
          sort_order: item.sort_order
        };
      });
      this.reindexItems();
    },
    onProductNameInput: function onProductNameInput() {
      var _this2 = this;
      this.touchedProduct = true;
      clearTimeout(this.suggestionTimer);
      var search = this.productForm.product_name.trim();
      if (search === "") {
        this.suggestions = [];
        return;
      }
      this.suggestionTimer = setTimeout(function () {
        return _this2.fetchSuggestions(search);
      }, 300);
    },
    fetchSuggestions: function fetchSuggestions(search) {
      var _this3 = this;
      if (this.suggestionCancelSource) {
        this.suggestionCancelSource.cancel("New product suggestion search");
      }
      var requestId = ++this.suggestionRequestId;
      this.suggestionCancelSource = axios.CancelToken.source();
      this.suggestionsLoading = true;
      axios.get("product_purchase_lists/product_search", {
        params: {
          search: search,
          limit: 10
        },
        cancelToken: this.suggestionCancelSource.token
      }).then(function (response) {
        if (requestId !== _this3.suggestionRequestId) {
          return;
        }
        _this3.suggestions = response.data.products || [];
      })["catch"](function (error) {
        if (!axios.isCancel(error)) {
          _this3.suggestions = [];
        }
      })["finally"](function () {
        if (requestId === _this3.suggestionRequestId) {
          _this3.suggestionsLoading = false;
        }
      });
    },
    selectSuggestion: function selectSuggestion(suggestion) {
      this.productForm.product_name = suggestion.name;
      this.suggestions = [];
      this.suggestionsFocused = false;
    },
    handleSuggestionBlur: function handleSuggestionBlur() {
      var _this4 = this;
      setTimeout(function () {
        _this4.suggestionsFocused = false;
      }, 150);
    },
    addOrUpdateItem: function addOrUpdateItem() {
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
      var item = {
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
    resetProductForm: function resetProductForm() {
      this.productForm = {
        product_name: "",
        category_name: "",
        quantity: 1,
        color_name: "",
        notes: ""
      };
      this.editingIndex = null;
      this.touchedProduct = false;
      this.touchedQuantity = false;
      this.suggestions = [];
    },
    editItem: function editItem(index) {
      var _this5 = this;
      this.editingIndex = index;
      this.productForm = Object.assign({}, this.items[index]);
      this.$nextTick(function () {
        if (_this5.$refs.productNameInput) {
          _this5.$refs.productNameInput.focus();
        }
      });
    },
    removeItem: function removeItem(index) {
      this.items.splice(index, 1);
      if (this.editingIndex === index) {
        this.resetProductForm();
      }
      this.reindexItems();
    },
    moveItem: function moveItem(index, direction) {
      var target = index + direction;
      if (target < 0 || target >= this.items.length) {
        return;
      }
      var current = this.items.splice(index, 1)[0];
      this.items.splice(target, 0, current);
      this.reindexItems();
    },
    reindexItems: function reindexItems() {
      this.items = this.items.map(function (item, index) {
        return Object.assign({}, item, {
          sort_order: index + 1
        });
      });
    },
    clearList: function clearList() {
      var _this6 = this;
      this.$swal({
        title: "Clear current list?",
        text: "All unsaved product rows will be removed.",
        type: "warning",
        showCancelButton: true,
        confirmButtonText: "Clear"
      }).then(function (result) {
        if (result.value) {
          _this6.items = [];
          _this6.resetProductForm();
        }
      });
    },
    validateBeforeSubmit: function validateBeforeSubmit() {
      var messages = [];
      if (!this.list.list_date) {
        messages.push("List date is required.");
      }
      if (!this.list.notes || !this.list.notes.trim()) {
        messages.push("Additional note is required.");
      }
      if (this.items.length === 0) {
        messages.push("Add at least one product before saving.");
      }
      this.items.forEach(function (item, index) {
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
    submitList: function submitList() {
      var _this7 = this;
      if (!this.validateBeforeSubmit()) {
        return;
      }
      this.submitting = true;
      var payload = {
        list_date: this.list.list_date,
        provider_id: this.list.provider_id || null,
        title: this.list.title,
        notes: this.list.notes,
        items: this.items
      };
      var request = this.isEdit ? axios.put("product_purchase_lists/" + this.$route.params.id, payload) : axios.post("product_purchase_lists", payload);
      request.then(function (response) {
        var list = response.data.list;
        _this7.makeToast("success", "Product purchase list " + list.list_number + " saved.", "Success");
        _this7.$router.push("/app/products/purchase-lists/" + list.id);
      })["catch"](function (error) {
        _this7.validationMessages = _this7.validationErrors(error);
        _this7.makeToast("danger", _this7.errorMessage(error), "Failed");
      })["finally"](function () {
        _this7.submitting = false;
      });
    },
    fieldState: function fieldState(field) {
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
    },
    validationErrors: function validationErrors(error) {
      if (!error.response || !error.response.data || !error.response.data.errors) {
        return [this.errorMessage(error)];
      }
      return Object.keys(error.response.data.errors).reduce(function (messages, key) {
        return messages.concat(error.response.data.errors[key]);
      }, []);
    }
  }
});

/***/ }),

/***/ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=style&index=0&id=093ab4ae&lang=css":
/*!************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=style&index=0&id=093ab4ae&lang=css ***!
  \************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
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
___CSS_LOADER_EXPORT___.push([module.id, "\n.ppl-page .ppl-loading {\n  min-height: 220px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n.ppl-card {\n  background: #fff;\n  border: 1px solid #e8e8ef;\n  border-radius: 8px;\n  padding: 18px;\n  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);\n}\n.ppl-card-title {\n  margin: 0 0 16px;\n  font-size: 16px;\n  font-weight: 700;\n  color: #2f243d;\n}\n.ppl-card-head {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n}\n.ppl-count-chip {\n  background: rgba(102, 51, 153, 0.1);\n  color: #663399;\n  border-radius: 999px;\n  padding: 4px 10px;\n  font-weight: 700;\n  font-size: 12px;\n}\n.ppl-entry-row {\n  align-items: flex-end;\n}\n.ppl-add-col {\n  padding-bottom: 1rem;\n}\n.ppl-autocomplete {\n  position: relative;\n}\n.ppl-mini-spinner {\n  position: absolute;\n  right: 10px;\n  top: 10px;\n  width: 16px;\n  height: 16px;\n  border: 2px solid rgba(102, 51, 153, 0.2);\n  border-top-color: #663399;\n  border-radius: 50%;\n  animation: ppl-spin 0.75s linear infinite;\n}\n.ppl-suggestions {\n  position: absolute;\n  left: 0;\n  right: 0;\n  top: calc(100% + 4px);\n  z-index: 20;\n  list-style: none;\n  margin: 0;\n  padding: 6px;\n  background: #fff;\n  border: 1px solid #ddd7e8;\n  border-radius: 8px;\n  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.14);\n  max-height: 260px;\n  overflow-y: auto;\n}\n.ppl-suggestions li {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  padding: 9px 10px;\n  border-radius: 6px;\n  cursor: pointer;\n}\n.ppl-suggestions li:hover {\n  background: #f5f0fa;\n}\n.ppl-suggestions small {\n  color: #6b7280;\n}\n.ppl-items-table th {\n  white-space: nowrap;\n  color: #4b5563;\n  border-top: 0;\n}\n.ppl-items-table td {\n  vertical-align: middle;\n}\n.ppl-empty-row {\n  text-align: center;\n  color: #6b7280;\n  padding: 26px !important;\n}\n.ppl-qty-input {\n  min-width: 92px;\n}\n.ppl-summary-panel {\n  position: sticky;\n  top: 90px;\n}\n.ppl-summary-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 10px 0;\n  border-bottom: 1px solid #eeeaf4;\n}\n.ppl-summary-row span {\n  color: #6b7280;\n}\n.ppl-summary-actions {\n  margin-top: 18px;\n}\n.ppl-summary-actions .btn + .btn {\n  margin-top: 10px;\n}\n@keyframes ppl-spin {\nto { transform: rotate(360deg);\n}\n}\n@media (max-width: 991px) {\n.ppl-summary-panel {\n    position: static;\n}\n}\n@media (max-width: 767px) {\n.ppl-add-col {\n    padding-bottom: 0;\n}\n.ppl-card {\n    padding: 14px;\n}\n}\n", ""]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=style&index=0&id=093ab4ae&lang=css":
/*!****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=style&index=0&id=093ab4ae&lang=css ***!
  \****************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! !../../../../../../../node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js */ "./node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_clonedRuleSet_8_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_8_use_2_node_modules_vue_loader_lib_index_js_vue_loader_options_form_vue_vue_type_style_index_0_id_093ab4ae_lang_css__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! !!../../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!../../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!../../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./form.vue?vue&type=style&index=0&id=093ab4ae&lang=css */ "./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=style&index=0&id=093ab4ae&lang=css");

            

var options = {};

options.insert = "head";
options.singleton = false;

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_clonedRuleSet_8_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_8_use_2_node_modules_vue_loader_lib_index_js_vue_loader_options_form_vue_vue_type_style_index_0_id_093ab4ae_lang_css__WEBPACK_IMPORTED_MODULE_1__["default"], options);



/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_clonedRuleSet_8_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_8_use_2_node_modules_vue_loader_lib_index_js_vue_loader_options_form_vue_vue_type_style_index_0_id_093ab4ae_lang_css__WEBPACK_IMPORTED_MODULE_1__["default"].locals || {});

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

/***/ "./resources/src/views/app/pages/products/purchase_lists/form.vue":
/*!************************************************************************!*\
  !*** ./resources/src/views/app/pages/products/purchase_lists/form.vue ***!
  \************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _form_vue_vue_type_template_id_093ab4ae__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./form.vue?vue&type=template&id=093ab4ae */ "./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=template&id=093ab4ae");
/* harmony import */ var _form_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./form.vue?vue&type=script&lang=js */ "./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=script&lang=js");
/* harmony import */ var _form_vue_vue_type_style_index_0_id_093ab4ae_lang_css__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./form.vue?vue&type=style&index=0&id=093ab4ae&lang=css */ "./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=style&index=0&id=093ab4ae&lang=css");
/* harmony import */ var _node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! !../../../../../../../node_modules/vue-loader/lib/runtime/componentNormalizer.js */ "./node_modules/vue-loader/lib/runtime/componentNormalizer.js");



;


/* normalize component */

var component = (0,_node_modules_vue_loader_lib_runtime_componentNormalizer_js__WEBPACK_IMPORTED_MODULE_3__["default"])(
  _form_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_1__["default"],
  _form_vue_vue_type_template_id_093ab4ae__WEBPACK_IMPORTED_MODULE_0__.render,
  _form_vue_vue_type_template_id_093ab4ae__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns,
  false,
  null,
  null,
  null
  
)

/* hot reload */
if (false) { var api; }
component.options.__file = "resources/src/views/app/pages/products/purchase_lists/form.vue"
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

/***/ "./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=script&lang=js":
/*!************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=script&lang=js ***!
  \************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_form_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../../node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!../../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./form.vue?vue&type=script&lang=js */ "./node_modules/babel-loader/lib/index.js??clonedRuleSet-5.use[0]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=script&lang=js");
 /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_babel_loader_lib_index_js_clonedRuleSet_5_use_0_node_modules_vue_loader_lib_index_js_vue_loader_options_form_vue_vue_type_script_lang_js__WEBPACK_IMPORTED_MODULE_0__["default"]); 

/***/ }),

/***/ "./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=style&index=0&id=093ab4ae&lang=css":
/*!********************************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=style&index=0&id=093ab4ae&lang=css ***!
  \********************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _node_modules_style_loader_dist_cjs_js_node_modules_css_loader_dist_cjs_js_clonedRuleSet_8_use_1_node_modules_vue_loader_lib_loaders_stylePostLoader_js_node_modules_postcss_loader_dist_cjs_js_clonedRuleSet_8_use_2_node_modules_vue_loader_lib_index_js_vue_loader_options_form_vue_vue_type_style_index_0_id_093ab4ae_lang_css__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../../node_modules/style-loader/dist/cjs.js!../../../../../../../node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!../../../../../../../node_modules/vue-loader/lib/loaders/stylePostLoader.js!../../../../../../../node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!../../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./form.vue?vue&type=style&index=0&id=093ab4ae&lang=css */ "./node_modules/style-loader/dist/cjs.js!./node_modules/css-loader/dist/cjs.js??clonedRuleSet-8.use[1]!./node_modules/vue-loader/lib/loaders/stylePostLoader.js!./node_modules/postcss-loader/dist/cjs.js??clonedRuleSet-8.use[2]!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=style&index=0&id=093ab4ae&lang=css");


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

/***/ "./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=template&id=093ab4ae":
/*!******************************************************************************************************!*\
  !*** ./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=template&id=093ab4ae ***!
  \******************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "render": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_form_vue_vue_type_template_id_093ab4ae__WEBPACK_IMPORTED_MODULE_0__.render),
/* harmony export */   "staticRenderFns": () => (/* reexport safe */ _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_form_vue_vue_type_template_id_093ab4ae__WEBPACK_IMPORTED_MODULE_0__.staticRenderFns)
/* harmony export */ });
/* harmony import */ var _node_modules_vue_loader_lib_loaders_templateLoader_js_vue_loader_options_node_modules_vue_loader_lib_index_js_vue_loader_options_form_vue_vue_type_template_id_093ab4ae__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! -!../../../../../../../node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!../../../../../../../node_modules/vue-loader/lib/index.js??vue-loader-options!./form.vue?vue&type=template&id=093ab4ae */ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=template&id=093ab4ae");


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

/***/ "./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=template&id=093ab4ae":
/*!*********************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/vue-loader/lib/loaders/templateLoader.js??vue-loader-options!./node_modules/vue-loader/lib/index.js??vue-loader-options!./resources/src/views/app/pages/products/purchase_lists/form.vue?vue&type=template&id=093ab4ae ***!
  \*********************************************************************************************************************************************************************************************************************************************/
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
    { staticClass: "main-content ppl-page" },
    [
      _c("breadcumb", { attrs: { page: _vm.pageTitle, folder: "Products" } }),
      _vm._v(" "),
      !_vm.isAuthorized
        ? _c("div", [_c("not-authorize")], 1)
        : _vm.isLoading
        ? _c("div", { staticClass: "ppl-loading" }, [
            _c("div", { staticClass: "spinner spinner-primary" }),
          ])
        : _c(
            "b-row",
            { staticClass: "ppl-form-shell" },
            [
              _c("b-col", { attrs: { lg: "8", md: "12" } }, [
                _c(
                  "div",
                  { staticClass: "ppl-card mb-30" },
                  [
                    _c("h3", { staticClass: "ppl-card-title" }, [
                      _vm._v("List Details"),
                    ]),
                    _vm._v(" "),
                    _c(
                      "b-row",
                      [
                        _c(
                          "b-col",
                          { attrs: { md: "4", sm: "12" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "List date *" } },
                              [
                                _c("b-form-input", {
                                  attrs: {
                                    type: "date",
                                    state: _vm.fieldState("list_date"),
                                  },
                                  model: {
                                    value: _vm.list.list_date,
                                    callback: function ($$v) {
                                      _vm.$set(_vm.list, "list_date", $$v)
                                    },
                                    expression: "list.list_date",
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
                          { attrs: { md: "4", sm: "12" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Supplier" } },
                              [
                                _c("v-select", {
                                  attrs: {
                                    reduce: function (supplier) {
                                      return supplier.value
                                    },
                                    options: _vm.supplierOptions,
                                    placeholder: "Optional supplier",
                                  },
                                  model: {
                                    value: _vm.list.provider_id,
                                    callback: function ($$v) {
                                      _vm.$set(_vm.list, "provider_id", $$v)
                                    },
                                    expression: "list.provider_id",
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
                          { attrs: { md: "4", sm: "12" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Title / reference" } },
                              [
                                _c("b-form-input", {
                                  attrs: { placeholder: "Optional reference" },
                                  model: {
                                    value: _vm.list.title,
                                    callback: function ($$v) {
                                      _vm.$set(_vm.list, "title", $$v)
                                    },
                                    expression: "list.title",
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
                          { attrs: { cols: "12" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Additional note *" } },
                              [
                                _c("b-form-textarea", {
                                  attrs: {
                                    rows: "3",
                                    state: _vm.fieldState("notes"),
                                  },
                                  model: {
                                    value: _vm.list.notes,
                                    callback: function ($$v) {
                                      _vm.$set(_vm.list, "notes", $$v)
                                    },
                                    expression: "list.notes",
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
                _vm._v(" "),
                _c(
                  "div",
                  { staticClass: "ppl-card mb-30" },
                  [
                    _c("div", { staticClass: "ppl-card-head" }, [
                      _c("h3", { staticClass: "ppl-card-title" }, [
                        _vm._v("Products"),
                      ]),
                      _vm._v(" "),
                      _c("span", { staticClass: "ppl-count-chip" }, [
                        _vm._v(_vm._s(_vm.items.length) + " products"),
                      ]),
                    ]),
                    _vm._v(" "),
                    _c(
                      "b-row",
                      { staticClass: "ppl-entry-row" },
                      [
                        _c(
                          "b-col",
                          { attrs: { lg: "3", md: "6", sm: "12" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Product name *" } },
                              [
                                _c(
                                  "div",
                                  { staticClass: "ppl-autocomplete" },
                                  [
                                    _c("b-form-input", {
                                      ref: "productNameInput",
                                      attrs: {
                                        placeholder:
                                          "Type product name, SKU or code",
                                        autocomplete: "off",
                                        state: _vm.productNameState,
                                      },
                                      on: {
                                        input: _vm.onProductNameInput,
                                        focus: function ($event) {
                                          _vm.suggestionsFocused = true
                                        },
                                        blur: _vm.handleSuggestionBlur,
                                      },
                                      model: {
                                        value: _vm.productForm.product_name,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            _vm.productForm,
                                            "product_name",
                                            $$v
                                          )
                                        },
                                        expression: "productForm.product_name",
                                      },
                                    }),
                                    _vm._v(" "),
                                    _vm.suggestionsLoading
                                      ? _c("span", {
                                          staticClass: "ppl-mini-spinner",
                                        })
                                      : _vm._e(),
                                    _vm._v(" "),
                                    _vm.suggestionsFocused &&
                                    _vm.suggestions.length
                                      ? _c(
                                          "ul",
                                          { staticClass: "ppl-suggestions" },
                                          _vm._l(
                                            _vm.suggestions,
                                            function (suggestion) {
                                              return _c(
                                                "li",
                                                {
                                                  key:
                                                    suggestion.id +
                                                    "-" +
                                                    (suggestion.product_variant_id ||
                                                      0),
                                                  on: {
                                                    mousedown: function (
                                                      $event
                                                    ) {
                                                      $event.preventDefault()
                                                      return _vm.selectSuggestion(
                                                        suggestion
                                                      )
                                                    },
                                                  },
                                                },
                                                [
                                                  _c("strong", [
                                                    _vm._v(
                                                      _vm._s(suggestion.name)
                                                    ),
                                                  ]),
                                                  _vm._v(" "),
                                                  _c("small", [
                                                    _vm._v(
                                                      _vm._s(suggestion.code)
                                                    ),
                                                  ]),
                                                ]
                                              )
                                            }
                                          ),
                                          0
                                        )
                                      : _vm._e(),
                                  ],
                                  1
                                ),
                              ]
                            ),
                          ],
                          1
                        ),
                        _vm._v(" "),
                        _c(
                          "b-col",
                          { attrs: { lg: "2", md: "3", sm: "6" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Category" } },
                              [
                                _c("b-form-input", {
                                  attrs: { placeholder: "Optional" },
                                  model: {
                                    value: _vm.productForm.category_name,
                                    callback: function ($$v) {
                                      _vm.$set(
                                        _vm.productForm,
                                        "category_name",
                                        $$v
                                      )
                                    },
                                    expression: "productForm.category_name",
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
                          { attrs: { lg: "2", md: "3", sm: "6" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Quantity *" } },
                              [
                                _c("b-form-input", {
                                  attrs: {
                                    type: "number",
                                    min: "0.01",
                                    step: "0.01",
                                    state: _vm.quantityState,
                                  },
                                  model: {
                                    value: _vm.productForm.quantity,
                                    callback: function ($$v) {
                                      _vm.$set(
                                        _vm.productForm,
                                        "quantity",
                                        _vm._n($$v)
                                      )
                                    },
                                    expression: "productForm.quantity",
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
                          { attrs: { lg: "2", md: "3", sm: "6" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Colour" } },
                              [
                                _c("b-form-input", {
                                  attrs: { placeholder: "Optional" },
                                  model: {
                                    value: _vm.productForm.color_name,
                                    callback: function ($$v) {
                                      _vm.$set(
                                        _vm.productForm,
                                        "color_name",
                                        $$v
                                      )
                                    },
                                    expression: "productForm.color_name",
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
                          { attrs: { lg: "2", md: "9", sm: "12" } },
                          [
                            _c(
                              "b-form-group",
                              { attrs: { label: "Item note" } },
                              [
                                _c("b-form-input", {
                                  attrs: { placeholder: "Optional" },
                                  model: {
                                    value: _vm.productForm.notes,
                                    callback: function ($$v) {
                                      _vm.$set(_vm.productForm, "notes", $$v)
                                    },
                                    expression: "productForm.notes",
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
                          {
                            staticClass: "ppl-add-col",
                            attrs: { lg: "1", md: "3", sm: "12" },
                          },
                          [
                            _c(
                              "b-button",
                              {
                                attrs: { variant: "primary", block: "" },
                                on: { click: _vm.addOrUpdateItem },
                              },
                              [
                                _vm._v(
                                  "\n              " +
                                    _vm._s(
                                      _vm.editingIndex === null
                                        ? "Add"
                                        : "Update"
                                    ) +
                                    "\n            "
                                ),
                              ]
                            ),
                          ],
                          1
                        ),
                      ],
                      1
                    ),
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
                            _c("th", { staticClass: "text-center" }, [
                              _vm._v("Quantity"),
                            ]),
                            _vm._v(" "),
                            _c("th", [_vm._v("Item Note")]),
                            _vm._v(" "),
                            _c("th", { staticClass: "text-center" }, [
                              _vm._v("Order"),
                            ]),
                            _vm._v(" "),
                            _c("th", { staticClass: "text-center" }, [
                              _vm._v("Actions"),
                            ]),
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
                                      staticClass: "ppl-empty-row",
                                      attrs: { colspan: "8" },
                                    },
                                    [_vm._v("No products added yet.")]
                                  ),
                                ])
                              : _vm._e(),
                            _vm._v(" "),
                            _vm._l(_vm.items, function (item, index) {
                              return _c("tr", { key: "item-" + index }, [
                                _c("td", [_vm._v(_vm._s(index + 1))]),
                                _vm._v(" "),
                                _c(
                                  "td",
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: item.product_name,
                                        callback: function ($$v) {
                                          _vm.$set(item, "product_name", $$v)
                                        },
                                        expression: "item.product_name",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                                _vm._v(" "),
                                _c(
                                  "td",
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: item.category_name,
                                        callback: function ($$v) {
                                          _vm.$set(item, "category_name", $$v)
                                        },
                                        expression: "item.category_name",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                                _vm._v(" "),
                                _c(
                                  "td",
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: item.color_name,
                                        callback: function ($$v) {
                                          _vm.$set(item, "color_name", $$v)
                                        },
                                        expression: "item.color_name",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                                _vm._v(" "),
                                _c(
                                  "td",
                                  [
                                    _c("b-form-input", {
                                      staticClass: "ppl-qty-input",
                                      attrs: {
                                        type: "number",
                                        min: "0.01",
                                        step: "0.01",
                                      },
                                      model: {
                                        value: item.quantity,
                                        callback: function ($$v) {
                                          _vm.$set(
                                            item,
                                            "quantity",
                                            _vm._n($$v)
                                          )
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
                                  [
                                    _c("b-form-input", {
                                      model: {
                                        value: item.notes,
                                        callback: function ($$v) {
                                          _vm.$set(item, "notes", $$v)
                                        },
                                        expression: "item.notes",
                                      },
                                    }),
                                  ],
                                  1
                                ),
                                _vm._v(" "),
                                _c(
                                  "td",
                                  { staticClass: "text-center" },
                                  [
                                    _c(
                                      "b-button-group",
                                      { attrs: { size: "sm" } },
                                      [
                                        _c(
                                          "b-button",
                                          {
                                            attrs: {
                                              variant: "light",
                                              disabled: index === 0,
                                            },
                                            on: {
                                              click: function ($event) {
                                                return _vm.moveItem(index, -1)
                                              },
                                            },
                                          },
                                          [_c("i", { staticClass: "i-Up" })]
                                        ),
                                        _vm._v(" "),
                                        _c(
                                          "b-button",
                                          {
                                            attrs: {
                                              variant: "light",
                                              disabled:
                                                index === _vm.items.length - 1,
                                            },
                                            on: {
                                              click: function ($event) {
                                                return _vm.moveItem(index, 1)
                                              },
                                            },
                                          },
                                          [_c("i", { staticClass: "i-Down" })]
                                        ),
                                      ],
                                      1
                                    ),
                                  ],
                                  1
                                ),
                                _vm._v(" "),
                                _c(
                                  "td",
                                  { staticClass: "text-center" },
                                  [
                                    _c(
                                      "b-button",
                                      {
                                        staticClass: "mr-1",
                                        attrs: {
                                          size: "sm",
                                          variant: "outline-primary",
                                        },
                                        on: {
                                          click: function ($event) {
                                            return _vm.editItem(index)
                                          },
                                        },
                                      },
                                      [_c("i", { staticClass: "i-Edit" })]
                                    ),
                                    _vm._v(" "),
                                    _c(
                                      "b-button",
                                      {
                                        attrs: {
                                          size: "sm",
                                          variant: "outline-danger",
                                        },
                                        on: {
                                          click: function ($event) {
                                            return _vm.removeItem(index)
                                          },
                                        },
                                      },
                                      [
                                        _c("i", {
                                          staticClass: "i-Close-Window",
                                        }),
                                      ]
                                    ),
                                  ],
                                  1
                                ),
                              ])
                            }),
                          ],
                          2
                        ),
                      ]),
                    ]),
                  ],
                  1
                ),
              ]),
              _vm._v(" "),
              _c("b-col", { attrs: { lg: "4", md: "12" } }, [
                _c(
                  "div",
                  { staticClass: "ppl-card ppl-summary-panel" },
                  [
                    _c("h3", { staticClass: "ppl-card-title" }, [
                      _vm._v("Summary"),
                    ]),
                    _vm._v(" "),
                    _c("div", { staticClass: "ppl-summary-row" }, [
                      _c("span", [_vm._v("List number")]),
                      _vm._v(" "),
                      _c("strong", [
                        _vm._v(
                          _vm._s(_vm.list.list_number || _vm.listNumberPreview)
                        ),
                      ]),
                    ]),
                    _vm._v(" "),
                    _c("div", { staticClass: "ppl-summary-row" }, [
                      _c("span", [_vm._v("Total products")]),
                      _vm._v(" "),
                      _c("strong", [_vm._v(_vm._s(_vm.items.length))]),
                    ]),
                    _vm._v(" "),
                    _c("div", { staticClass: "ppl-summary-row" }, [
                      _c("span", [_vm._v("Total quantity")]),
                      _vm._v(" "),
                      _c("strong", [
                        _vm._v(_vm._s(_vm.formatNumber(_vm.totalQuantity))),
                      ]),
                    ]),
                    _vm._v(" "),
                    _vm.validationMessages.length
                      ? _c(
                          "b-alert",
                          {
                            staticClass: "mt-3",
                            attrs: { show: "", variant: "danger" },
                          },
                          _vm._l(
                            _vm.validationMessages,
                            function (message, index) {
                              return _c("div", { key: "validation-" + index }, [
                                _vm._v(_vm._s(message)),
                              ])
                            }
                          ),
                          0
                        )
                      : _vm._e(),
                    _vm._v(" "),
                    _c(
                      "div",
                      { staticClass: "ppl-summary-actions" },
                      [
                        _c(
                          "b-button",
                          {
                            attrs: {
                              variant: "light",
                              block: "",
                              disabled:
                                _vm.submitting || _vm.items.length === 0,
                            },
                            on: { click: _vm.clearList },
                          },
                          [
                            _c("i", { staticClass: "i-Reload" }),
                            _vm._v(" Clear Current List\n          "),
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
                            on: { click: _vm.submitList },
                          },
                          [
                            _vm.submitting
                              ? _c("span", {
                                  staticClass:
                                    "spinner-border spinner-border-sm mr-2",
                                })
                              : _vm._e(),
                            _vm._v(
                              "\n            " +
                                _vm._s(
                                  _vm.isEdit ? "Update List" : "Save List"
                                ) +
                                "\n          "
                            ),
                          ]
                        ),
                        _vm._v(" "),
                        _c(
                          "b-button",
                          {
                            attrs: {
                              variant: "outline-secondary",
                              block: "",
                              disabled: _vm.submitting,
                              to: "/app/products/purchase-lists",
                            },
                          },
                          [_vm._v("\n            Cancel\n          ")]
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
    ],
    1
  )
}
var staticRenderFns = []
render._withStripped = true



/***/ })

}]);