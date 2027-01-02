<template>
  <div class="main-content">
    <breadcumb :page="$t('Printbarcode')" :folder="$t('Products')"/>
    <div v-if="isLoading" class="loading_page spinner spinner-primary mr-3"></div>
    <!-- <b-card v-if="!isLoading"> -->
      <b-row v-if="!isLoading">
        <!-- Warehouse -->
        <b-col md="6" class="mb-3">
          <validation-observer ref="show_Barcode">
            <validation-provider name="warehouse" :rules="{ required: true}">
              <b-form-group slot-scope="{ valid, errors }" :label="$t('warehouse') + ' ' + '*'">
                <v-select
                  :class="{'is-invalid': !!errors.length}"
                  :state="errors[0] ? false : (valid ? true : null)"
                  @input="Selected_Warehouse"
                  v-model="barcode.warehouse_id"
                  :reduce="label => label.value"
                  :placeholder="$t('Choose_Warehouse')"
                  :options="warehouses.map(warehouses => ({label: warehouses.name, value: warehouses.id}))"
                />
                <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
              </b-form-group>
            </validation-provider>
          </validation-observer>
        </b-col>

          <!-- Product Search -->
          <b-col md="12" class="mb-3">
            <h6>{{$t('ProductName')}}</h6>
            <div id="autocomplete" class="autocomplete">
              <input
                :placeholder="$t('Scan_Search_Product_by_Code_Name')"
                v-model="search_input"
                @input="search"
                ref="product_autocomplete"
                class="autocomplete-input" />
            </div>
          </b-col>

        <!-- Products List  -->
        <b-col md="12">
          <div class="table-responsive">
            <table class="table table-hover table-md">
              <thead>
                <tr>
                  <th scope="col">{{$t('ProductName')}}</th>
                  <th scope="col">{{$t('CodeProduct')}}</th>
                  <th scope="col">{{$t('Categorie')}}</th>
                  <th scope="col">{{$t('Barcode')}}</th>
                  <th scope="col">{{$t('Quantity')}}</th>
                  <th scope="col">{{$t('Action')}}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!barcode.warehouse_id">
                  <td colspan="6">{{$t('SelectWarehouse')}}</td>
                </tr>
                <tr v-else-if="productsLoading">
                  <td colspan="6" class="text-center">
                    <div class="spinner spinner-primary mr-3"></div>
                  </td>
                </tr>
                <tr v-else-if="products.length === 0">
                  <td colspan="6">{{$t('NodataAvailable')}}</td>
                </tr>
                <template v-else>
                  <tr
                    v-for="product_item in products"
                    :key="productKey(product_item)"
                    :class="{'table-active': isSelectedProduct(product_item)}"
                  >
                    <td>{{product_item.name}}</td>
                    <td>{{product_item.code}}</td>
                    <td>{{product_item.category || '-'}}</td>
                    <td>{{product_item.barcode}}</td>
                    <td>{{product_item.qte}} {{product_item.unitSale}}</td>
                    <td>
                      <button
                        type="button"
                        class="btn btn-outline-primary btn-sm"
                        @click="SearchProduct(product_item)"
                      >
                        {{$t('ChooseProduct')}}
                      </button>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
          <b-pagination
            v-if="product_pagination.total > product_pagination.per_page"
            v-model="product_pagination.current_page"
            :total-rows="product_pagination.total"
            :per-page="product_pagination.per_page"
            align="center"
            first-text=""
            last-text=""
            @change="Product_onPageChanged"
          >
            <p class="list-arrow m-0" slot="prev-text">
              <i class="i-Arrow-Left text-40"></i>
            </p>
            <p class="list-arrow m-0" slot="next-text">
              <i class="i-Arrow-Right text-40"></i>
            </p>
          </b-pagination>
        </b-col>

        <!-- Details Product  -->
        <b-col md="12">
          <div class="table-responsive">
            <table class="table table-hover table-md">
              <thead>
                <tr>
                  <th scope="col">{{$t('ProductName')}}</th>
                  <th scope="col">{{$t('CodeProduct')}}</th>
                  <th scope="col">{{$t('Quantity')}}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="product.code === ''">
                  <td colspan="3">{{$t('NodataAvailable')}}</td>
                </tr>
                <tr v-else>
                  <td>{{product.name}}</td>
                  <td>{{product.code}}</td>
                  <td>
                    <input
                      v-model.number="barcode.qte"
                      class="form-control w-50 h-25"
                      id="qte"
                      type="number"
                      name="qte"
                    >
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </b-col>

         <!-- Paper_size  -->
          <b-col md="12">
            <b-form-group :label="$t('Paper_size')">
              <v-select
                v-model="paper_size"
                :clearable="false"
                :reduce="label => label.value"
                :placeholder="$t('Paper_size')"
                :options="paper_sizes"
              ></v-select>
            </b-form-group>
          </b-col>

        <!-- What is printed on the label -->
        <b-col md="12" class="mb-3">
          <b-card :title="$t('Label_Options')">
            <b-row>
              <b-col md="6">
                <b-form-group :label="$t('Shop_Name')" label-for="label_shop_name" :description="$t('Label_Shop_Name_Hint')">
                  <b-form-input
                    id="label_shop_name"
                    v-model="shop_name"
                    maxlength="60"
                    :placeholder="$t('Shop_Name')"
                  ></b-form-input>
                </b-form-group>
              </b-col>
              <b-col md="6">
                <label class="switch switch-primary d-block mb-3">
                  {{$t('Label_Show_Product_Name')}}
                  <input type="checkbox" v-model="label.show_name">
                  <span class="slider"></span>
                </label>
                <label class="switch switch-primary d-block mb-3">
                  {{$t('Label_Show_Price')}}
                  <input type="checkbox" v-model="label.show_price">
                  <span class="slider"></span>
                </label>
                <label class="switch switch-primary d-block mb-3">
                  {{$t('Label_Show_Category')}}
                  <input type="checkbox" v-model="label.show_category">
                  <span class="slider"></span>
                </label>
                <small class="text-muted">{{$t('Label_Always_Printed')}}</small>
              </b-col>
            </b-row>
          </b-card>
        </b-col>

        <b-col md="12">
          <button @click="submit()" type="submit" class="btn btn-primary btn-sm m-1">
            <i class="i-Edit"></i>
            {{$t('Updat')}}
          </button>
          <button @click="reset()" type="submit" class="btn btn-danger btn-sm m-1">
            <i class="i-Power-2"></i>
            {{$t('Reset')}}
          </button>
          <button
            @click="print_all_Barcode()"
            value="Print"
            type="submit"
            class="btn btn-light btn-sm pull-right m-1"
          >
            <i class="i-Billing"></i>
            {{$t('print')}}
          </button>
        </b-col>

        <b-col md="12" v-if="ShowCard" class="overflow-auto">
          <component :is="'style'">{{ label_css }}</component>
          <div ref="labels">
            <div class="label-page" v-for="(labels, page) in pages" :key="page">
              <div class="label-grid">
                <div class="label-item" v-for="item in labels" :key="item">
                  <div class="label-line" v-if="shop_name">{{shop_name}}</div>
                  <div class="label-name" v-if="label.show_name" :style="{'-webkit-line-clamp': name_lines}">{{product.name}}</div>
                  <div class="label-line label-category" v-if="show_category">{{product.category}}</div>
                  <div class="label-line" v-if="label.show_price">{{currentUser.currency}} {{product.Net_price}}</div>
                  <div class="label-barcode" v-html="barcode_svg"></div>
                  <div class="label-line">{{product.code}}</div>
                </div>
              </div>
            </div>
          </div>
        </b-col>
          </b-row>
          </div>
      
</template>

<script>
import NProgress from "nprogress";
import { defaultWarehouse } from "../../../../utils/shopDefaults";
import { PAPER_SIZES, barcodeSvg, labelCss, labelPages, nameLines } from "../../../../utils/labelSheet";
import { mapGetters } from "vuex";

export default {
  data() {
    return {
      focused: false,
      timer:null,
      search_input:'',
      product_filter:[],
      isLoading: true,
      productsLoading: false,
      ShowCard: false,
      barcode: {
        product_id: "",
        warehouse_id: "",
        qte: 10
      },
      // labels in the preview
      count: 0,
      paper_sizes: PAPER_SIZES,
      // a paper size is always selected, so "Update" works straight away
      paper_size: PAPER_SIZES[0].value,
      // what is printed on the label; remembered in this browser for the signed-in user
      label: {
        shop_name: null, // null: never typed here, so the name of the settings is used
        show_name: true,
        show_price: true,
        show_category: false
      },
      default_shop_name: "",
      warehouses: [],
      submitStatus: null,
      products: [],
      product_pagination: {
        current_page: 1,
        per_page: 10,
        last_page: 1,
        total: 0
      },
      product: {
        name: "",
        code: "",
        category: "",
        Type_barcode: "",
        barcode:"",
        Net_price:"",
      }
    };
  },

  computed: {
    ...mapGetters(["currentUser"]),
    shop_name: {
      get() {
        return this.label.shop_name === null ? this.default_shop_name : this.label.shop_name;
      },
      set(name) {
        this.label.shop_name = name;
      }
    },
    paper() {
      return this.paper_sizes.find(paper => paper.value === this.paper_size);
    },
    pages() {
      return labelPages(this.count, this.paper);
    },
    show_category() {
      return this.label.show_category && !!this.product.category;
    },
    name_lines() {
      // the product code is always there
      const others = [true, this.shop_name, this.show_category, this.label.show_price];
      return nameLines(this.paper, others.filter(Boolean).length);
    },
    barcode_svg() {
      return barcodeSvg(this.product.barcode, this.product.Type_barcode, this.paper);
    },
    label_css() {
      return labelCss(this.paper);
    },
    label_options_key() {
      return this.currentUser.username ? "label_options_" + this.currentUser.username : "";
    }
  },

  watch: {
    label_options_key: {
      immediate: true,
      handler: "loadLabelOptions"
    },
    label: {
      deep: true,
      handler: "saveLabelOptions"
    }
  },

  methods: {
    //------ Label options, kept in the browser
    loadLabelOptions() {
      if (!this.label_options_key) return;
      try {
        Object.assign(this.label, JSON.parse(localStorage.getItem(this.label_options_key)));
      } catch (e) {
        // blocked or damaged browser storage: start with the normal options
      }
    },
    saveLabelOptions() {
      if (!this.label_options_key) return;
      try {
        localStorage.setItem(this.label_options_key, JSON.stringify(this.label));
      } catch (e) {
        // the options still work, they are only not remembered
      }
    },
    //------ Validate Form
    submit() {
      this.$refs.show_Barcode.validate().then(success => {
        if (!success) {
          return;
        } else if (!this.product.code) {
          this.makeToast("warning", this.$t("ChooseProduct"), this.$t("Warning"));
        } else {
          this.showBarcode();
        }
      });
    },
    //---Validate State Fields
    getValidationState({ dirty, validated, valid = null }) {
      return dirty || validated ? valid : null;
    },
      handleFocus() {
      this.focused = true
    },
    handleBlur() {
      this.focused = false
    },
    
   // Search Products
    search(){
      if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
      }
      if (this.barcode.warehouse_id != "" &&  this.barcode.warehouse_id != null) {
          this.timer = setTimeout(() => {
            this.Get_Products_By_Warehouse(this.barcode.warehouse_id, 1);
        }, 500);
      } else if (this.search_input !== '') {
        this.makeToast(
          "warning",
          this.$t("SelectWarehouse"),
          this.$t("Warning")
        );
      }
    },
    //------ Search Result value
    getResultValue(result) {
      return result.code + " " + "(" + result.name + ")";
    },
    //------ Submit Search Product
    SearchProduct(result) {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
      if (this.isSelectedProduct(result)) {
        this.makeToast("warning", this.$t("AlreadyAdd"), this.$t("Warning"));
      } else {
        this.product = {};
        this.product.code = result.code;
        this.product.barcode = result.barcode;
        this.product.name = result.name;
        this.product.category = result.category;
        this.product.Type_barcode = result.Type_barcode;
        this.product.Net_price = result.Net_price;
        this.ShowCard = false;
      }
      const hadSearch = this.search_input !== '';
      this.search_input = '';
      this.product_filter = [];
      if (hadSearch) {
        this.Get_Products_By_Warehouse(this.barcode.warehouse_id, 1);
      }
    },
    //------ Toast
    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, {
        title: title,
        variant: variant,
        solid: true
      });
    },
    //------------------------------------ Get Products By Warehouse -------------------------\\
    Get_Products_By_Warehouse(id, page = 1) {
      if (!id) {
        return;
      }
      // Start the progress bar.
        NProgress.start();
        NProgress.set(0.1);
        this.productsLoading = true;
      axios
        .get("barcode_create_page", {
          params: {
            warehouse_id: id,
            search: this.search_input,
            page: page
          }
        })
         .then(response => {
            this.products = response.data.products;
            this.product_pagination = response.data.pagination;
            this.productsLoading = false;
             NProgress.done();
            })
          .catch(error => {
            this.productsLoading = false;
            NProgress.done();
          });
    },
    Product_onPageChanged(page) {
      this.Get_Products_By_Warehouse(this.barcode.warehouse_id, page);
    },
    productKey(product) {
      return product.id + '-' + (product.product_variant_id || 'single');
    },
    isSelectedProduct(product) {
      return this.product.code === product.code && this.product.barcode === product.barcode;
    },
    //-------------------------------------- Print Barcode -------------------------\\
    print_all_Barcode() {
      if (!this.product.code) {
        this.submit();
        return;
      }
      // print the number of labels that is typed now, also when "Update" was not pressed
      this.showBarcode();
      if (!this.pages.length) return;

      const printWindow = window.open("", "", "height=700, width=900");
      if (!printWindow) {
        this.makeToast("warning", this.$t("Allow_Popups_To_Print"), this.$t("Warning"));
        return;
      }
      this.$nextTick(() => {
        printWindow.document.write(
          `<!DOCTYPE html><html><head><title>${this.$t("Printbarcode")}</title><style>${this.label_css}</style></head>` +
          `<body>${this.$refs.labels.innerHTML}</body></html>`
        );
        printWindow.document.close();
        setTimeout(() => {
          printWindow.focus();
          printWindow.print();
        }, 300);
      });
    },
    //-------------------------------------- Show Barcode -------------------------\\
    showBarcode() {
      this.count = this.barcode.qte;
      this.ShowCard = true;
    },
    //---------------------- Event Select Warehouse ------------------------------\\
    Selected_Warehouse(value) {
      this.search_input= '';
      this.product_filter = [];
      this.products = [];
      this.product_pagination = {
        current_page: 1,
        per_page: 10,
        last_page: 1,
        total: 0
      };
      this.ShowCard = false;
      this.product.name = "";
      this.product.code = "";
      this.product.category = "";
      this.product.barcode = "";
      this.product.Type_barcode = "";
      this.product.Net_price = "";
      this.Get_Products_By_Warehouse(value, 1);
    },
    //------ start with the default warehouse, so nobody has to choose it
    selectDefaultWarehouse() {
      defaultWarehouse().then(id => {
        if (id && !this.barcode.warehouse_id) {
          this.barcode.warehouse_id = id;
          this.Selected_Warehouse(id);
        }
      });
    },

    //----------------------------------- GET Barcode Elements -------------------------\\
    Get_Elements: function() {
      axios
        .get("barcode_create_page")
        .then(response => {
          this.warehouses = response.data.warehouses;
          this.default_shop_name = response.data.shop_name || "";
          this.selectDefaultWarehouse();
          this.isLoading = false;
        })
        .catch(response => {
          setTimeout(() => {
            this.isLoading = false;
          }, 500);
        });
    },
    //----------------------------------- Reset Data -------------------------\\
    reset() {
      this.ShowCard = false;
      this.products = [];
      this.product_pagination = {
        current_page: 1,
        per_page: 10,
        last_page: 1,
        total: 0
      };
      this.product.name = "";
      this.product.code = "";
      this.product.category = "";
      this.product.barcode = "";
      this.product.Type_barcode = "";
      this.product.Net_price = "";
      this.barcode.qte = 10;
      this.barcode.warehouse_id = "";
      this.search_input= '';
      this.product_filter = [];
      this.selectDefaultWarehouse();
    }
  }, //end Methods
  //-----------------------------Created function-------------------
  created: function() {
    this.Get_Elements();
  }
};
</script>
