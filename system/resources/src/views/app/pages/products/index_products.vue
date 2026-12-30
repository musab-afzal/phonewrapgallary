<template>
  <div class="main-content">
    <breadcumb :page="$t('productsList')" :folder="$t('Products')"/>
    <page-stats module="products"/>
    <div v-if="isLoading" class="loading_page spinner spinner-primary mr-3"></div>
    <div v-else>
      <vue-good-table
        mode="remote"
        :columns="columns"
        :totalRows="totalRows"
        :rows="products"
        @on-page-change="onPageChange"
        @on-per-page-change="onPerPageChange"
        @on-sort-change="onSortChange"
        @on-search="onSearch"
        :select-options="{ 
          enabled: true ,
          clearSelectionText: '',
        }"
        @on-selected-rows-change="selectionChanged"
        :search-options="{
          enabled: true,
          placeholder: $t('Search_this_table'),  
        }"
        :pagination-options="{
        enabled: true,
        mode: 'records',
        nextLabel: 'next',
        prevLabel: 'prev',
      }"
        styleClass="tableOne vgt-table"
      >
        <div slot="selected-row-actions">
          <button class="btn btn-danger" @click="delete_by_selected()">{{$t('Del')}}</button>
        </div>
        <div slot="table-actions" class="mt-2 mb-3">
          <b-button variant="outline-info m-1" size="sm" v-b-toggle.sidebar-right>
            <i class="i-Filter-2"></i>
            {{ $t("Filter") }}
          </b-button>
          <b-button @click="Product_PDF()" size="sm" variant="outline-success m-1">
            <i class="i-File-Copy"></i> PDF
          </b-button>
          <vue-excel-xlsx
              class="btn btn-sm btn-outline-danger ripple m-1"
              :data="products"
              :columns="columns"
              :file-name="'products'"
              :file-type="'xlsx'"
              :sheet-name="'products'"
              >
              <i class="i-File-Excel"></i> EXCEL
          </vue-excel-xlsx>
          <b-button
            @click="Show_import_products()"
            size="sm"
            variant="info m-1"
            v-if="currentUserPermissions && currentUserPermissions.includes('product_import')"
          >
            <i class="i-Download"></i>
            {{ $t("import_products") }}
          </b-button>
          <router-link
            class="btn-sm btn btn-primary btn-icon m-1"
            v-if="currentUserPermissions && currentUserPermissions.includes('products_add')"
            to="/app/products/store"
          >
            <span class="ul-btn__icon">
              <i class="i-Add"></i>
            </span>
            <span class="ul-btn__text ml-1">{{$t('Add')}}</span>
          </router-link>
        </div>

        <template slot="table-row" slot-scope="props">
          <span v-if="props.column.field == 'actions'">
            <router-link
              v-if="currentUserPermissions && currentUserPermissions.includes('products_view')"
              v-b-tooltip.hover
              title="View"
              :to="{ name:'detail_product', params: { id: props.row.id} }"
            >
              <i class="i-Eye text-25 text-info"></i>
            </router-link>
            <router-link
              v-if="currentUserPermissions && currentUserPermissions.includes('products_edit')"
              v-b-tooltip.hover
              title="Edit"
              :to="{ name:'edit_product', params: { id: props.row.id } }"
            >
              <i class="i-Edit text-25 text-success"></i>
            </router-link>
            <a
              v-if="currentUserPermissions && currentUserPermissions.includes('products_delete')"
              @click="Remove_Product(props.row.id)"
              v-b-tooltip.hover
              title="Delete"
              class="cursor-pointer"
            >
              <i class="i-Close-Window text-25 text-danger"></i>
            </a>
          </span>
          <span v-else-if="props.column.field == 'image'">
            <b-img
              thumbnail
              height="50"
              width="50"
              fluid
              :src="'/images/products/' + props.row.image"
              alt="image"
            ></b-img>
          </span>
        </template>
      </vue-good-table>

      <!-- Multiple filter -->
      <b-sidebar id="sidebar-right" :title="$t('Filter')" bg-variant="white" right shadow>
        <div class="px-3 py-2">
          <b-row>
            <!-- Code Product  -->
            <b-col md="12">
              <b-form-group :label="$t('CodeProduct')">
                <b-form-input
                  label="Code Product"
                  :placeholder="$t('SearchByCode')"
                  v-model="Filter_code"
                ></b-form-input>
              </b-form-group>
            </b-col>

            <!-- Name  -->
            <b-col md="12">
              <b-form-group :label="$t('ProductName')">
                <b-form-input
                  label="Name Product"
                  :placeholder="$t('SearchByName')"
                  v-model="Filter_name"
                ></b-form-input>
              </b-form-group>
            </b-col>

            <!-- Category  -->
            <b-col md="12">
              <b-form-group :label="$t('Categorie')">
                <v-select
                  :reduce="label => label.value"
                  :placeholder="$t('Choose_Category')"
                  v-model="Filter_category"
                  :options="categories.map(categories => ({label: categories.name, value: categories.id}))"
                />
              </b-form-group>
            </b-col>

            <!-- Brand  -->
            <b-col md="12">
              <b-form-group :label="$t('Brand')">
                <v-select
                  :reduce="label => label.value"
                  :placeholder="$t('Choose_Brand')"
                  v-model="Filter_brand"
                  :options="brands.map(brands => ({label: brands.name, value: brands.id}))"
                />
              </b-form-group>
            </b-col>

            <b-col md="6" sm="12">
              <b-button
                @click="Get_Products(serverParams.page)"
                variant="primary m-1"
                size="sm"
                block
              >
                <i class="i-Filter-2"></i>
                {{ $t("Filter") }}
              </b-button>
            </b-col>

            <b-col md="6" sm="12">
              <b-button @click="Reset_Filter()" variant="danger m-1" size="sm" block>
                <i class="i-Power-2"></i>
                {{ $t("Reset") }}
              </b-button>
            </b-col>
          </b-row>
        </div>
      </b-sidebar>

      <!-- Modal Show Import Products (Excel / CSV) -->
      <b-modal
        hide-footer
        size="lg"
        id="importProducts"
        :title="$t('import_products')"
        @hidden="resetImport"
      >
        <b-form @submit.prevent="Submit_import" enctype="multipart/form-data">
          <b-row>
            <b-col md="12" class="mb-3">
              <p class="mb-2">{{$t('Import_Products_Intro')}}</p>
              <b-button
                href="/import/exemples/import_products.xlsx"
                variant="outline-success"
                size="sm"
                class="mr-2"
              >
                <i class="i-File-Excel mr-1"></i> {{ $t("Download_Excel_Sample") }}
              </b-button>
              <b-button
                href="/import/exemples/import_products.csv"
                variant="outline-info"
                size="sm"
              >
                <i class="i-File-CSV mr-1"></i> {{ $t("Download_CSV_Sample") }}
              </b-button>
            </b-col>

            <!-- File -->
            <b-col md="12" class="mb-3">
              <b-form-group :label="$t('Choose_Excel_File') + ' *'" :description="$t('Import_File_Types')">
                <input
                  type="file"
                  ref="import_file"
                  accept=".xlsx,.xls,.csv"
                  @change="onFileSelected"
                  class="form-control-file"
                >
              </b-form-group>
            </b-col>

            <b-col md="6" class="mb-3" v-if="warehouses.length > 1">
              <b-form-group :label="$t('Opening_Stock_Warehouse')" :description="$t('Opening_Stock_Warehouse_Hint')">
                <b-form-select v-model="import_warehouse_id">
                  <option v-for="warehouse in warehouses" :key="warehouse.id" :value="warehouse.id">{{ warehouse.name }}</option>
                </b-form-select>
              </b-form-group>
            </b-col>

            <b-col md="12" class="mb-3">
              <label class="switch switch-primary mr-3">
                {{$t('Update_Existing_Products')}}
                <input type="checkbox" v-model="import_update_existing">
                <span class="slider"></span>
              </label>
              <small class="d-block text-muted mt-1">{{$t('Update_Existing_Products_Hint')}}</small>
            </b-col>

            <b-col md="12" class="mb-3">
              <b-button type="submit" variant="primary" :disabled="ImportProcessing || !import_products">
                <span v-if="ImportProcessing" class="spinner sm spinner-white mr-2 align-middle d-inline-block"></span>
                <i v-else class="i-Upload mr-1"></i>
                {{ $t("Import") }}
              </b-button>
            </b-col>

            <!-- result of the last import -->
            <b-col md="12" v-if="import_result">
              <b-alert show :variant="import_result.status ? 'success' : 'danger'" class="mb-2">
                <template v-if="import_result.status">
                  <strong>{{$t('Import_Finished')}}</strong>
                  &mdash; {{$t('Import_New')}}: <strong>{{import_result.created}}</strong>,
                  {{$t('Import_Updated')}}: <strong>{{import_result.updated}}</strong>,
                  {{$t('Import_Skipped')}}: <strong>{{import_result.skipped}}</strong>
                </template>
                <template v-else>{{ import_result.msg }}</template>
              </b-alert>
              <ul v-if="import_result.errors && import_result.errors.length" class="text-danger small pl-3 mb-3">
                <li v-for="(row_error, index) in import_result.errors" :key="index">
                  {{$t('Row')}} {{row_error.row}}: {{row_error.message}}
                </li>
              </ul>
            </b-col>

            <b-col md="12">
              <h6 class="font-weight-bold">{{$t('Import_Columns')}}</h6>
              <table class="table table-bordered table-sm mt-2 mb-0">
                <tbody>
                  <tr>
                    <td><code>name</code></td>
                    <td><span class="badge badge-outline-success">{{$t('Field_is_required')}}</span></td>
                    <td>{{$t('Import_Col_Name')}}</td>
                  </tr>
                  <tr>
                    <td><code>code</code></td>
                    <td><span class="badge badge-outline-info">{{$t('Field_optional')}}</span></td>
                    <td>{{$t('Import_Col_Code')}}</td>
                  </tr>
                  <tr>
                    <td><code>category</code></td>
                    <td><span class="badge badge-outline-info">{{$t('Field_optional')}}</span></td>
                    <td>{{$t('Import_Col_Category')}}</td>
                  </tr>
                  <tr>
                    <td><code>unit</code></td>
                    <td><span class="badge badge-outline-info">{{$t('Field_optional')}}</span></td>
                    <td>{{$t('Import_Col_Unit')}}</td>
                  </tr>
                  <tr>
                    <td><code>cost</code>, <code>price</code></td>
                    <td><span class="badge badge-outline-info">{{$t('Field_optional')}}</span></td>
                    <td>{{$t('Import_Col_Prices')}}</td>
                  </tr>
                  <tr>
                    <td><code>stock</code></td>
                    <td><span class="badge badge-outline-info">{{$t('Field_optional')}}</span></td>
                    <td>{{$t('Import_Col_Stock')}}</td>
                  </tr>
                  <tr>
                    <td><code>brand</code>, <code>stock_alert</code>, <code>note</code></td>
                    <td><span class="badge badge-outline-info">{{$t('Field_optional')}}</span></td>
                    <td>{{$t('Import_Col_Other')}}</td>
                  </tr>
                </tbody>
              </table>
            </b-col>
          </b-row>
        </b-form>
      </b-modal>
    </div>
  </div>
</template>


<script>
import { mapActions, mapGetters } from "vuex";
import NProgress from "nprogress";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default {
  metaInfo: {
    title: "Products"
  },

  data() {
    return {
      serverParams: {
        sort: {
          field: "id",
          type: "desc"
        },
        page: 1,
        perPage: 10
      },
      selectedIds: [],
      ImportProcessing:false,
      data: new FormData(),
      import_products: "",
      import_update_existing: true,
      import_warehouse_id: "",
      import_result: null,
      search: "",
      totalRows: "",
      isLoading: true,
      spinner: false,
      limit: "10",
      Filter_brand: "",
      Filter_code: "",
      Filter_name: "",
      Filter_category: "",
      categories: [],
      brands: [],
      products: {},
      warehouses: []
    };
  },

  computed: {
    ...mapGetters(["currentUserPermissions"]),
    columns() {
      return [
        {
          label: this.$t("image"),
          field: "image",
          type: "image",
          html: true,
          tdClass: "text-left",
          thClass: "text-left"
        },
        {
          label: this.$t("type"),
          field: "type",
          tdClass: "text-left",
          thClass: "text-left"
        },
        {
          label: this.$t("Name_product"),
          field: "name",
          tdClass: "text-left",
          thClass: "text-left"
        },
        {
          label: this.$t("Code"),
          field: "code",
          tdClass: "text-left",
          thClass: "text-left"
        },

        {
          label: this.$t("Brand"),
          field: "brand",
          tdClass: "text-left",
          thClass: "text-left"
        },
        {
          label: this.$t("Categorie"),
          field: "category",
          tdClass: "text-left",
          thClass: "text-left"
        },
       
        {
          label: this.$t("Cost"),
          field: "cost",
          // type: "decimal",
          html: true,
          tdClass: "text-left",
          thClass: "text-left"
        },
        {
          label: this.$t("Price"),
          field: "price",
          // type: "decimal",
          html: true,
          tdClass: "text-left",
          thClass: "text-left"
        },
        {
          label: this.$t("Unit"),
          field: "unit",
          tdClass: "text-left",
          thClass: "text-left"
        },
        {
          label: this.$t("Quantity"),
          field: "quantity",
          // type: "decimal",
          tdClass: "text-left",
          thClass: "text-left"
        },
        {
          label: this.$t("Action"),
          field: "actions",
          html: true,
          tdClass: "text-right",
          thClass: "text-right",
          sortable: false
        }
      ];
    }
  },
  methods: {
    //-------------------------------------- Products PDF ------------------------------\\
    Product_PDF() {
      var self = this;

      let pdf = new jsPDF("p", "pt");
      let columns = [
        { title: "type", dataKey: "type" },
        { title: "name", dataKey: "name" },
        { title: "code", dataKey: "code" },
        { title: "category", dataKey: "category" },
        { title: "cost", dataKey: "cost" },
        { title: "price", dataKey: "price" },
        { title: "unit", dataKey: "unit" },
        { title: "quantity", dataKey: "quantity" }
      ];
      pdf.autoTable(columns, self.products);
      pdf.text("Product List", 40, 25);
      pdf.save("Product_List.pdf");
    },

    //----------------------------------- Show import products -------------------------------\\
    Show_import_products() {
      this.resetImport();
      if (!this.import_warehouse_id && this.warehouses.length) {
        this.import_warehouse_id = this.warehouses[0].id;
      }
      this.$bvModal.show("importProducts");
    },

    resetImport() {
      this.import_products = "";
      this.import_result = null;
      if (this.$refs.import_file) {
        this.$refs.import_file.value = "";
      }
    },

    //------------------------------ Event Import products -------------------------------\\
    onFileSelected(e) {
      this.import_products = "";
      this.import_result = null;
      const file = e.target.files[0];
      if (!file) {
        return;
      }

      const extension = file.name.split(".").pop().toLowerCase();
      if (["xlsx", "xls", "csv"].indexOf(extension) === -1) {
        this.makeToast("danger", this.$t("Import_File_Types"), this.$t("Failed"));
        e.target.value = "";
        return;
      }

      // 5 MB is plenty for a product sheet
      if (file.size > 5 * 1048576) {
        this.makeToast("danger", this.$t("Import_File_Too_Big"), this.$t("Failed"));
        e.target.value = "";
        return;
      }

      this.import_products = file;
    },

    //----------------------------------------Submit  import products-----------------\\
    Submit_import() {
      if (!this.import_products) {
        return;
      }

      NProgress.start();
      NProgress.set(0.1);
      this.ImportProcessing = true;
      this.import_result = null;

      const data = new FormData();
      data.append("products", this.import_products);
      data.append("update_existing", this.import_update_existing ? "1" : "0");
      if (this.import_warehouse_id) {
        data.append("warehouse_id", this.import_warehouse_id);
      }

      axios
        .post("products/import/file", data)
        .then(response => {
          this.import_result = response.data;
          if (response.data.status === true) {
            this.makeToast("success", this.$t("Successfully_Imported"), this.$t("Success"));
            // the list behind the window is refreshed; the window stays open to show the result
            this.Get_Products(this.serverParams.page);
          } else {
            this.makeToast("danger", response.data.msg || this.$t("InvalidData"), this.$t("Failed"));
          }
        })
        .catch(error => {
          const data = error.response && error.response.data;
          this.import_result = {
            status: false,
            msg: (data && (data.msg || data.message)) || this.$t("InvalidData")
          };
          this.makeToast("danger", this.import_result.msg, this.$t("Failed"));
        })
        .finally(() => {
          this.ImportProcessing = false;
          NProgress.done();
        });
    },

    //------ Toast
    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, {
        title: title,
        variant: variant,
        solid: true
      });
    },

    //----Update Params Table
    updateParams(newProps) {
      this.serverParams = Object.assign({}, this.serverParams, newProps);
    },

    //---- Event Page Change
    onPageChange({ currentPage }) {
      if (this.serverParams.page !== currentPage) {
        this.updateParams({ page: currentPage });
        this.Get_Products(currentPage);
      }
    },

    //---- Event Per Page Change
    onPerPageChange({ currentPerPage }) {
      if (this.limit !== currentPerPage) {
        this.limit = currentPerPage;
        this.updateParams({ page: 1, perPage: currentPerPage });
        this.Get_Products(1);
      }
    },

    //---- Event Select Rows
    selectionChanged({ selectedRows }) {
      this.selectedIds = [];
      selectedRows.forEach((row, index) => {
        this.selectedIds.push(row.id);
      });
    },

    //---- Event Sort Change
    onSortChange(params) {
      let field = "";
      if (params[0].field == "brand") {
        field = "brand_id";
      } else if (params[0].field == "category") {
        field = "category_id";
      } else {
        field = params[0].field;
      }
      this.updateParams({
        sort: {
          type: params[0].type,
          field: field
        }
      });
      this.Get_Products(this.serverParams.page);
    },

    //---- Event Search
    onSearch(value) {
      this.search = value.searchTerm;
      this.Get_Products(this.serverParams.page);
    },

    //------ Reset Filter
    Reset_Filter() {
      this.search = "";
      this.Filter_brand = "";
      this.Filter_code = "";
      this.Filter_name = "";
      this.Filter_category = "";
      this.Get_Products(this.serverParams.page);
    },

    // Simply replaces null values with strings=''
    setToStrings() {
      if (this.Filter_category === null) {
        this.Filter_category = "";
      } else if (this.Filter_brand === null) {
        this.Filter_brand = "";
      }
    },

    //----------------------------------- Get All Products ------------------------------\\
    Get_Products(page) {
      // Start the progress bar.
      NProgress.start();
      NProgress.set(0.1);
      this.setToStrings();
      axios
        .get(
          "products?page=" +
            page +
            "&code=" +
            this.Filter_code +
            "&name=" +
            this.Filter_name +
            "&category_id=" +
            this.Filter_category +
            "&brand_id=" +
            this.Filter_brand +
            "&SortField=" +
            this.serverParams.sort.field +
            "&SortType=" +
            this.serverParams.sort.type +
            "&search=" +
            this.search +
            "&limit=" +
            this.limit
        )
        .then(response => {
          this.products = response.data.products;
          this.warehouses = response.data.warehouses;
          this.categories = response.data.categories;
          this.brands = response.data.brands;
          this.totalRows = response.data.totalRows;

          // Complete the animation of theprogress bar.
          NProgress.done();
          this.isLoading = false;
        })
        .catch(response => {
          // Complete the animation of theprogress bar.
          NProgress.done();
          setTimeout(() => {
            this.isLoading = false;
          }, 500);
        });
    },

    //----------------------------------- Remove Product ------------------------------\\
    Remove_Product(id) {
      this.$swal({
        title: this.$t("Delete.Title"),
        text: this.$t("Delete.Text"),
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        cancelButtonText: this.$t("Delete.cancelButtonText"),
        confirmButtonText: this.$t("Delete.confirmButtonText")
      }).then(result => {
        if (result.value) {
          // Start the progress bar.
          NProgress.start();
          NProgress.set(0.1);
          axios
            .delete("products/" + id)
            .then(() => {
              this.$swal(
                this.$t("Delete.Deleted"),
                this.$t("Delete.ProductDeleted"),
                "success"
              );

              Fire.$emit("Delete_Product");
            })
            .catch(() => {
              // Complete the animation of theprogress bar.
              setTimeout(() => NProgress.done(), 500);
              this.$swal(
                this.$t("Delete.Failed"),
                this.$t("Delete.AlreadyLinked"),
                "warning"
              );
            });
        }
      });
    },

    //---- Delete products by selection
    delete_by_selected() {
      this.$swal({
        title: this.$t("Delete.Title"),
        text: this.$t("Delete.Text"),
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        cancelButtonText: this.$t("Delete.cancelButtonText"),
        confirmButtonText: this.$t("Delete.confirmButtonText")
      }).then(result => {
        if (result.value) {
          // Start the progress bar.
          NProgress.start();
          NProgress.set(0.1);
          axios
            .post("products/delete/by_selection", {
              selectedIds: this.selectedIds
            })
            .then(() => {
              this.$swal(
                this.$t("Delete.Deleted"),
                this.$t("Delete.ProductDeleted"),
                "success"
              );

              Fire.$emit("Delete_Product");
            })
            .catch(() => {
              // Complete the animation of theprogress bar.
              setTimeout(() => NProgress.done(), 500);
              this.$swal(
                this.$t("Delete.Failed"),
                this.$t("Delete.Therewassomethingwronge"),
                "warning"
              );
            });
        }
      });
    }
  }, //end Methods

  //-----------------------------Created function-------------------

  created: function() {
    this.Get_Products(1);

    Fire.$on("Delete_Product", () => {
      this.Get_Products(this.serverParams.page);
      // Complete the animation of theprogress bar.
      setTimeout(() => NProgress.done(), 500);
    });

    Fire.$on("Event_import", () => {
      setTimeout(() => {
        this.Get_Products(this.serverParams.page);
        this.$bvModal.hide("importProducts");
      }, 500);
    });
  }
};
</script>