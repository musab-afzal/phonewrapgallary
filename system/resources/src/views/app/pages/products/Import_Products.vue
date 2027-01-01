<template>
  <div class="main-content">
    <breadcumb :page="$t('Bulk_Upload_Products')" :folder="$t('Products')"/>

    <b-card>
      <b-form @submit.prevent="Submit_import" enctype="multipart/form-data">
        <b-row>
          <b-col md="12" class="mb-3">
            <p class="mb-2">{{$t('Import_Products_Intro')}}</p>
            <b-button href="/import/exemples/import_products.xlsx" variant="outline-success" size="sm" class="mr-2">
              <i class="i-File-Excel mr-1"></i> {{ $t("Download_Excel_Sample") }}
            </b-button>
            <b-button href="/import/exemples/import_products.csv" variant="outline-info" size="sm">
              <i class="i-File-CSV mr-1"></i> {{ $t("Download_CSV_Sample") }}
            </b-button>
          </b-col>

          <!-- File -->
          <b-col md="6" class="mb-3">
            <b-form-group :label="$t('Choose_Excel_File') + ' *'" label-for="import_file" :description="$t('Import_File_Types')">
              <input
                id="import_file"
                type="file"
                ref="import_file"
                accept=".xlsx,.xls,.csv"
                @change="onFileSelected"
                class="form-control-file"
              >
            </b-form-group>
          </b-col>

          <b-col md="6" class="mb-3">
            <b-form-group
              :label="$t('Opening_Stock_Warehouse')"
              label-for="import_warehouse"
              :description="$t('Opening_Stock_Warehouse_Hint')"
            >
              <b-form-select id="import_warehouse" v-model="warehouse_id">
                <option v-for="warehouse in warehouses" :key="warehouse.id" :value="warehouse.id">{{ warehouse.name }}</option>
              </b-form-select>
            </b-form-group>
          </b-col>

          <b-col md="12" class="mb-3">
            <label class="switch switch-primary mr-3">
              {{$t('Update_Existing_Products')}}
              <input type="checkbox" v-model="update_existing">
              <span class="slider"></span>
            </label>
            <small class="d-block text-muted mt-1">{{$t('Update_Existing_Products_Hint')}}</small>
          </b-col>

          <b-col md="12" class="mb-3">
            <b-button type="submit" variant="primary" class="mr-2" :disabled="ImportProcessing || !file">
              <span v-if="ImportProcessing" class="spinner sm spinner-white mr-2 align-middle d-inline-block"></span>
              <i v-else class="i-Upload mr-1"></i>
              {{ $t("Import") }}
            </b-button>
            <router-link
              v-if="currentUserPermissions && currentUserPermissions.includes('products_view')"
              to="/app/products/list"
              class="btn btn-outline-primary"
            >{{$t('productsList')}}</router-link>
          </b-col>

          <!-- result of the last import -->
          <b-col md="12" v-if="result">
            <b-alert show :variant="result.status ? 'success' : 'danger'" class="mb-2">
              <template v-if="result.status">
                <strong>{{$t('Import_Finished')}}</strong>
                &mdash; {{$t('Import_New')}}: <strong>{{result.created}}</strong>,
                {{$t('Import_Updated')}}: <strong>{{result.updated}}</strong>,
                {{$t('Import_Skipped')}}: <strong>{{result.skipped}}</strong>
              </template>
              <template v-else>{{ result.msg }}</template>
            </b-alert>
            <ul v-if="result.errors && result.errors.length" class="text-danger small pl-3 mb-3">
              <li v-for="(row_error, index) in result.errors" :key="index">
                {{$t('Row')}} {{row_error.row}}: {{row_error.message}}
              </li>
            </ul>
          </b-col>

          <b-col md="12">
            <h6 class="font-weight-bold">{{$t('Import_Columns')}}</h6>
            <div class="table-responsive">
              <table class="table table-bordered table-sm mt-2 mb-0">
                <tbody>
                  <tr v-for="column in columns" :key="column.names">
                    <td><code>{{column.names}}</code></td>
                    <td>
                      <span class="badge" :class="column.required ? 'badge-outline-success' : 'badge-outline-info'">
                        {{column.required ? $t('Field_is_required') : $t('Field_optional')}}
                      </span>
                    </td>
                    <td>{{column.about}}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </b-col>
        </b-row>
      </b-form>
    </b-card>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import NProgress from "nprogress";

export default {
  metaInfo: {
    title: "Bulk Upload Products"
  },
  data() {
    return {
      file: null,
      warehouses: [],
      warehouse_id: "",
      update_existing: true,
      ImportProcessing: false,
      result: null
    };
  },
  computed: {
    ...mapGetters(["currentUserPermissions"]),
    columns() {
      return [
        { names: "name", required: true, about: this.$t("Import_Col_Name") },
        { names: "code", about: this.$t("Import_Col_Code") },
        { names: "category", about: this.$t("Import_Col_Category") },
        { names: "cost, price", about: this.$t("Import_Col_Prices") },
        { names: "stock", about: this.$t("Import_Col_Stock") },
        { names: "brand, stock_alert, note", about: this.$t("Import_Col_Other") }
      ];
    }
  },
  methods: {
    onFileSelected(event) {
      this.file = null;
      this.result = null;
      const file = event.target.files[0];
      if (!file) {
        return;
      }

      // 5 MB is plenty for a product sheet
      const wrongType = !/\.(xlsx|xls|csv)$/i.test(file.name);
      if (wrongType || file.size > 5 * 1048576) {
        this.makeToast("danger", this.$t(wrongType ? "Import_File_Types" : "Import_File_Too_Big"), this.$t("Failed"));
        event.target.value = "";
        return;
      }
      this.file = file;
    },

    Submit_import() {
      if (!this.file) {
        return;
      }
      NProgress.start();
      NProgress.set(0.1);
      this.ImportProcessing = true;
      this.result = null;

      const data = new FormData();
      data.append("products", this.file);
      data.append("update_existing", this.update_existing ? "1" : "0");
      data.append("warehouse_id", this.warehouse_id);

      axios
        .post("products/import/file", data)
        .then(response => {
          this.result = response.data;
          if (response.data.status === true) {
            this.makeToast("success", this.$t("Successfully_Imported"), this.$t("Success"));
            // the same file must not be sent twice by accident
            this.file = null;
            this.$refs.import_file.value = "";
          } else {
            this.makeToast("danger", response.data.msg || this.$t("InvalidData"), this.$t("Failed"));
          }
        })
        .catch(error => {
          const data = error.response && error.response.data;
          this.result = {
            status: false,
            msg: (data && (data.msg || data.message)) || this.$t("InvalidData")
          };
          this.makeToast("danger", this.result.msg, this.$t("Failed"));
        })
        .finally(() => {
          this.ImportProcessing = false;
          NProgress.done();
        });
    },

    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, {
        title: title,
        variant: variant,
        solid: true
      });
    }
  },
  created() {
    axios.get("products/import/warehouses").then(({ data }) => {
      this.warehouses = data.warehouses;
      this.warehouse_id = data.default_warehouse;
    });
  }
};
</script>
