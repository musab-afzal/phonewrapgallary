<template>
  <div class="main-content">
    <breadcumb :page="$t('pos_settings')" :folder="$t('Settings')"/>
    <div v-if="isLoading" class="loading_page spinner spinner-primary mr-3"></div>

    <b-form v-if="!isLoading" @submit.prevent="Update_Pos_Settings">
      <b-row class="mt-4">
        <!-- ============================== editor ============================== -->
        <b-col lg="7" md="12">
          <!-- Printer -->
          <b-card no-body :header="$t('Printer_and_Paper')" class="mb-3">
            <b-card-body>
              <b-row>
                <b-col md="12" class="mb-3">
                  <label class="d-block font-weight-bold">{{$t('Printer_Type')}}</label>
                  <div class="invoice-editor__choices">
                    <button
                      type="button"
                      class="invoice-editor__choice"
                      :class="{'is-active': pos_settings.printer_type === 'thermal'}"
                      @click="setPrinter('thermal')"
                    >
                      <i class="i-Billing"></i>
                      <strong>{{$t('Thermal_Printer')}}</strong>
                      <small>{{$t('Thermal_Printer_Hint')}}</small>
                    </button>
                    <button
                      type="button"
                      class="invoice-editor__choice"
                      :class="{'is-active': pos_settings.printer_type === 'standard'}"
                      @click="setPrinter('standard')"
                    >
                      <i class="i-Printer"></i>
                      <strong>{{$t('Standard_Printer')}}</strong>
                      <small>{{$t('Standard_Printer_Hint')}}</small>
                    </button>
                  </div>
                </b-col>

                <b-col md="6">
                  <b-form-group :label="$t('Paper_Size')">
                    <b-form-select v-model="pos_settings.paper_size" :options="paperOptions"></b-form-select>
                  </b-form-group>
                </b-col>

                <b-col md="6">
                  <b-form-group :label="$t('Font_Size')">
                    <b-form-select v-model="pos_settings.font_size" :options="fontOptions"></b-form-select>
                  </b-form-group>
                </b-col>

                <b-col md="12">
                  <label class="switch switch-primary mr-3">
                    {{$t('Enable_Print_Invoice')}}
                    <input type="checkbox" v-model="pos_settings.is_printable">
                    <span class="slider"></span>
                  </label>
                  <small class="d-block text-muted mt-1">{{$t('Enable_Print_Invoice_Hint')}}</small>
                </b-col>
              </b-row>
            </b-card-body>
          </b-card>

          <!-- Invoice text -->
          <b-card no-body :header="$t('Invoice_Details')" class="mb-3">
            <b-card-body>
              <p class="text-muted mb-3">{{$t('Invoice_Details_Hint')}}</p>
              <b-row>
                <b-col md="6">
                  <b-form-group :label="$t('Invoice_Title')">
                    <b-form-input
                      v-model="pos_settings.invoice_title"
                      maxlength="190"
                      :placeholder="pos_settings.printer_type === 'standard' ? $t('Invoice') : $t('Sale_Receipt')"
                    ></b-form-input>
                  </b-form-group>
                </b-col>

                <b-col md="6">
                  <b-form-group :label="$t('Shop_Name')">
                    <b-form-input
                      v-model="pos_settings.invoice_company_name"
                      maxlength="190"
                      :placeholder="company.CompanyName"
                    ></b-form-input>
                  </b-form-group>
                </b-col>

                <b-col md="6">
                  <b-form-group :label="$t('Phone')">
                    <b-form-input
                      v-model="pos_settings.invoice_phone"
                      maxlength="190"
                      :placeholder="company.CompanyPhone"
                    ></b-form-input>
                  </b-form-group>
                </b-col>

                <b-col md="6">
                  <b-form-group :label="$t('Email')">
                    <b-form-input
                      v-model="pos_settings.invoice_email"
                      maxlength="190"
                      :placeholder="company.email"
                    ></b-form-input>
                  </b-form-group>
                </b-col>

                <b-col md="12">
                  <b-form-group :label="$t('Adress')">
                    <b-form-input
                      v-model="pos_settings.invoice_address"
                      maxlength="500"
                      :placeholder="company.CompanyAdress"
                    ></b-form-input>
                  </b-form-group>
                </b-col>

                <b-col md="12">
                  <b-form-group :label="$t('Invoice_Header_Text')" :description="$t('Invoice_Header_Text_Hint')">
                    <b-form-textarea v-model="pos_settings.invoice_header" rows="2" maxlength="1000"></b-form-textarea>
                  </b-form-group>
                </b-col>

                <b-col md="12">
                  <b-form-group :label="$t('Invoice_Terms')" :description="$t('Invoice_Terms_Hint')">
                    <b-form-textarea v-model="pos_settings.invoice_terms" rows="3" maxlength="2000"></b-form-textarea>
                  </b-form-group>
                </b-col>

                <b-col md="12">
                  <b-form-group :label="$t('Note_to_customer')">
                    <b-form-input v-model="pos_settings.note_customer" maxlength="190"></b-form-input>
                  </b-form-group>
                </b-col>
              </b-row>
            </b-card-body>
          </b-card>

          <!-- What to show -->
          <b-card no-body :header="$t('Show_On_Invoice')" class="mb-3">
            <b-card-body>
              <b-row>
                <b-col v-for="item in switches" :key="item.key" md="6" class="mb-3">
                  <label class="switch switch-primary mr-3">
                    {{ item.label }}
                    <input type="checkbox" v-model="pos_settings[item.key]">
                    <span class="slider"></span>
                  </label>
                </b-col>
              </b-row>
              <small class="text-muted">{{$t('Show_Tax_and_Discount_Hint')}}</small>
            </b-card-body>
          </b-card>

          <b-button variant="primary" type="submit" :disabled="saving">
            <i class="i-Yes me-2 font-weight-bold"></i> {{$t('submit')}}
          </b-button>
        </b-col>

        <!-- ============================== live preview ============================== -->
        <b-col lg="5" md="12" class="mt-3 mt-lg-0">
          <b-card no-body class="invoice-editor__preview-card">
            <template #header>
              <div class="d-flex align-items-center justify-content-between">
                <span>{{$t('Invoice_Preview')}}</span>
                <b-button size="sm" variant="outline-primary" @click="printPreview">
                  <i class="i-Billing mr-1"></i> {{$t('Test_Print')}}
                </b-button>
              </div>
            </template>
            <b-card-body class="invoice-editor__preview">
              <div
                class="invoice-editor__paper"
                :class="'invoice-editor__paper--' + pos_settings.printer_type"
                ref="preview"
              >
                <pos-invoice
                  :sale="sample.sale"
                  :details="sample.details"
                  :payments="sample.payments"
                  :setting="company"
                  :options="pos_settings"
                  :symbol="symbol"
                />
              </div>
            </b-card-body>
          </b-card>
        </b-col>
      </b-row>
    </b-form>
  </div>
</template>

<script>
import NProgress from "nprogress";
import PosInvoice from "./../../../../components/PosInvoice.vue";
import { printInvoice } from "./../../../../utils/printDocument";

const SWITCH_KEYS = [
  "show_logo",
  "show_company_name",
  "show_address",
  "show_phone",
  "show_email",
  "show_invoice_no",
  "show_date",
  "show_customer",
  "show_cashier",
  "show_Warehouse",
  "show_item_code",
  "show_discount",
  "show_payments",
  "show_note",
  "show_barcode",
  "is_printable"
];

export default {
  metaInfo: {
    title: "POS Settings"
  },
  components: { "pos-invoice": PosInvoice },
  data() {
    return {
      isLoading: true,
      saving: false,
      symbol: "",
      company: {},
      pos_settings: {
        id: "",
        note_customer: "",
        printer_type: "thermal",
        paper_size: "80mm",
        font_size: "normal",
        invoice_title: "",
        invoice_company_name: "",
        invoice_phone: "",
        invoice_email: "",
        invoice_address: "",
        invoice_header: "",
        invoice_terms: "",
        show_logo: true,
        show_company_name: true,
        show_address: true,
        show_phone: true,
        show_email: true,
        show_invoice_no: true,
        show_date: true,
        show_customer: true,
        show_cashier: false,
        show_Warehouse: true,
        show_item_code: false,
        show_discount: true,
        show_payments: true,
        show_note: true,
        show_barcode: true,
        is_printable: true
      }
    };
  },

  computed: {
    paperOptions() {
      return this.pos_settings.printer_type === "standard"
        ? [
            { value: "A4", text: "A4 (210 x 297 mm)" },
            { value: "A5", text: "A5 (148 x 210 mm)" }
          ]
        : [
            { value: "80mm", text: "80 mm (3 inch roll)" },
            { value: "58mm", text: "58 mm (2 inch roll)" }
          ];
    },
    fontOptions() {
      return [
        { value: "small", text: this.$t("Small") },
        { value: "normal", text: this.$t("Normal") },
        { value: "large", text: this.$t("Large") }
      ];
    },
    switches() {
      return [
        { key: "show_logo", label: this.$t("Show_Logo") },
        { key: "show_company_name", label: this.$t("Show_Shop_Name") },
        { key: "show_address", label: this.$t("Show_Address") },
        { key: "show_phone", label: this.$t("Show_Phone") },
        { key: "show_email", label: this.$t("Show_Email") },
        { key: "show_invoice_no", label: this.$t("Show_Invoice_Number") },
        { key: "show_date", label: this.$t("Show_Date") },
        { key: "show_customer", label: this.$t("Show_Customer") },
        { key: "show_cashier", label: this.$t("Show_Cashier") },
        { key: "show_Warehouse", label: this.$t("Show_Warehouse") },
        { key: "show_item_code", label: this.$t("Show_Item_Code") },
        { key: "show_discount", label: this.$t("Show_Tax_and_Discount") },
        { key: "show_payments", label: this.$t("Show_Payment_Method") },
        { key: "show_note", label: this.$t("Show_Note_to_customer") },
        { key: "show_barcode", label: this.$t("Show_barcode") }
      ];
    },
    // a made-up bill, only for the preview
    sample() {
      return {
        sale: {
          Ref: "SL_1111",
          date: new Date().toISOString().slice(0, 10),
          client_name: "Walk-in Customer",
          warehouse_name: "Main Shop",
          cashier: "Admin",
          taxe: 0,
          tax_rate: 0,
          discount: 100,
          shipping: 0,
          GrandTotal: 2300,
          paid_amount: 2300
        },
        details: [
          { name: "Phone Wrap - Matte Black", code: "PW-1001", quantity: 2, unit_sale: "pc", price: 750, total: 1500 },
          { name: "Tempered Glass 9H", code: "TG-2040", quantity: 1, unit_sale: "pc", price: 400, total: 400 },
          { name: "Installation charges", code: "", quantity: 1, unit_sale: "", price: 500, total: 500 }
        ],
        payments: [{ Reglement: "Cash", montant: 2500, change: 200 }]
      };
    }
  },

  methods: {
    //------ Toast
    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, {
        title: title,
        variant: variant,
        solid: true
      });
    },

    setPrinter(type) {
      if (this.pos_settings.printer_type === type) return;
      this.pos_settings.printer_type = type;
      // each printer type has its own paper sizes
      this.pos_settings.paper_size = type === "standard" ? "A4" : "80mm";
    },

    printPreview() {
      const holder = this.$refs.preview;
      if (holder && holder.firstElementChild) {
        printInvoice(holder.firstElementChild, this.pos_settings);
      }
    },

    //---------------------------------- Update_Pos_Settings ----------------\\
    Update_Pos_Settings() {
      this.saving = true;
      NProgress.start();
      NProgress.set(0.1);

      const payload = Object.assign({}, this.pos_settings);
      SWITCH_KEYS.forEach(key => {
        payload[key] = payload[key] ? 1 : 0;
      });

      axios
        .put("pos_settings/" + this.pos_settings.id, payload)
        .then(() => {
          this.makeToast("success", this.$t("Successfully_Updated"), this.$t("Success"));
          this.get_pos_Settings();
        })
        .catch(() => {
          this.makeToast("danger", this.$t("InvalidData"), this.$t("Failed"));
        })
        .finally(() => {
          this.saving = false;
          NProgress.done();
        });
    },

    //---------------------------------- Get_pos_Settings ----------------\\
    get_pos_Settings() {
      axios
        .get("get_pos_Settings")
        .then(response => {
          const saved = response.data.pos_settings || {};
          const settings = Object.assign({}, this.pos_settings);

          Object.keys(settings).forEach(key => {
            if (saved[key] !== undefined && saved[key] !== null) {
              settings[key] = saved[key];
            }
          });
          // switches come back as 1 / 0
          SWITCH_KEYS.forEach(key => {
            settings[key] = settings[key] === true || settings[key] === 1 || settings[key] === "1";
          });

          this.pos_settings = settings;
          this.company = response.data.setting || {};
          this.symbol = response.data.symbol || "";
          this.isLoading = false;
        })
        .catch(() => {
          this.isLoading = false;
        });
    }
  },

  created: function() {
    this.get_pos_Settings();
  }
};
</script>

<style>
.invoice-editor__choices {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.invoice-editor__choice {
  flex: 1 1 200px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 12px 14px;
  border: 2px solid #dfe3ea;
  border-radius: 8px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.invoice-editor__choice i {
  font-size: 22px;
  color: #6b7280;
}
.invoice-editor__choice small {
  color: #6b7280;
}
.invoice-editor__choice.is-active {
  border-color: #663399;
  background: #f6f1fb;
}
.invoice-editor__choice.is-active i {
  color: #663399;
}
.invoice-editor__preview-card {
  position: sticky;
  top: 90px;
}
.invoice-editor__preview {
  max-height: calc(100vh - 190px);
  overflow: auto;
  background: #eceef2;
}
.invoice-editor__paper {
  margin: 0 auto;
  background: #fff;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.12);
}
.invoice-editor__paper--thermal {
  width: fit-content;
  max-width: 100%;
}
.invoice-editor__paper--thermal .pwg-invoice {
  width: 80mm;
  max-width: 100%;
}
.invoice-editor__paper--thermal .pwg-invoice.pwg-invoice--58mm {
  width: 58mm;
}
.invoice-editor__paper--standard {
  padding: 6mm;
}
</style>
