<template>
  <div class="main-content record-book-page">
    <breadcumb page="Customer Ledger" folder="Digital Record Book" />

    <div
      v-if="currentUserPermissions && currentUserPermissions.includes('record_book_view')"
      class="record-book-shell"
    >
      <div v-if="isLoading" class="record-book-page-loader">
        <div class="record-book-skeleton"></div>
        <div class="record-book-skeleton"></div>
        <div class="record-book-skeleton"></div>
      </div>

      <div v-else>
        <div class="record-book-ledger-hero">
          <div class="record-book-ledger-profile">
            <div class="record-book-avatar" aria-hidden="true">{{ customerInitials }}</div>
            <div>
              <p class="record-book-kicker">Customer ledger</p>
              <h2>{{ customer.name }}</h2>
              <p class="record-book-support">
                {{ customer.phone }}
                <span v-if="customer.shop_name"> &middot; {{ customer.shop_name }}</span>
                <span v-if="customer.nickname"> &middot; {{ customer.nickname }}</span>
              </p>
              <span :class="['record-book-badge', statusClass(customer.balance_status)]">
                {{ customer.balance_status }}
              </span>
            </div>
          </div>
          <div class="record-book-toolbar-actions ledger-actions">
            <b-button variant="light" class="record-book-neutral-action" to="/app/digital-record-book">
              <i class="i-Back"></i>
              Back
            </b-button>
            <b-button v-if="can('edit_customer')" variant="light" class="record-book-neutral-action" @click="openCustomerModal">
              <i class="i-Edit"></i>
              Edit Customer
            </b-button>
          </div>
        </div>

        <div class="record-book-customer-header">
          <div class="record-book-customer-meta">
            <div>
              <span>Warehouse</span>
              <strong>{{ customer.warehouse_name || '-' }}</strong>
            </div>
            <div>
              <span>Address</span>
              <strong>{{ customer.address || '-' }}</strong>
            </div>
            <div>
              <span>Notes</span>
              <strong>{{ customer.notes || '-' }}</strong>
            </div>
          </div>
          <div class="record-book-summary-grid ledger-summary">
            <div class="record-book-summary-card record-book-status-card summary-red">
              <span class="record-book-summary-icon"><i class="i-Arrow-Up"></i></span>
              <span class="record-book-summary-label">Total You Get</span>
              <strong>{{ formatMoney(customer.you_get_total) }}</strong>
            </div>
            <div class="record-book-summary-card record-book-status-card summary-green">
              <span class="record-book-summary-icon"><i class="i-Arrow-Down"></i></span>
              <span class="record-book-summary-label">Total You Gave</span>
              <strong>{{ formatMoney(customer.you_gave_total) }}</strong>
            </div>
            <div :class="['record-book-summary-card', 'record-book-mini-card', netCardClass(customer.current_balance)]">
              <span class="record-book-summary-label">Current Net Balance</span>
              <strong :class="balanceClass(customer.current_balance)">
                {{ formatMoney(Math.abs(customer.current_balance)) }}
              </strong>
              <small>{{ customer.balance_status }}</small>
            </div>
          </div>
        </div>

        <div class="record-book-entry-buttons">
          <b-button
            v-if="can('create_entry')"
            variant="light"
            class="record-book-entry-button you_get"
            @click="openEntryModal(null, 'you_get')"
          >
            <i class="i-Add"></i>
            You Get
          </b-button>
          <b-button
            v-if="can('create_entry')"
            variant="light"
            class="record-book-entry-button you_gave"
            @click="openEntryModal(null, 'you_gave')"
          >
            <i class="i-Add"></i>
            You Gave
          </b-button>
        </div>

        <div class="record-book-card">
          <div class="record-book-card-header">
            <div>
              <h3>Entry History</h3>
              <p>Chronological ledger entries with running balance.</p>
            </div>
            <div class="record-book-actions">
              <b-button v-if="can('print_export')" variant="light" class="record-book-neutral-action record-book-inline-btn" size="sm" @click="printLedger">
                <i class="i-File-Copy"></i>
                Print
              </b-button>
              <vue-excel-xlsx
                v-if="can('print_export')"
                class="btn btn-sm record-book-neutral-action record-book-inline-btn"
                :data="exportRows"
                :columns="exportColumns"
                :file-name="'record-book-ledger-' + customer.id"
                :file-type="'xlsx'"
                :sheet-name="'ledger'"
              >
                <i class="i-File-Excel"></i>
                Excel
              </vue-excel-xlsx>
            </div>
          </div>

          <b-row class="record-book-filter-grid">
            <b-col md="3" sm="12">
              <b-form-input
                v-model="entrySearch"
                placeholder="Search entries"
                aria-label="Search entries"
                @input="debouncedEntries"
              />
            </b-col>
            <b-col md="3" sm="12">
              <div class="record-book-tabs record-book-tabs-compact" role="tablist" aria-label="Ledger entry type filters">
                <button :class="filterTabClass('')" type="button" @click="filterEntriesByType('')">All Entries</button>
                <button :class="filterTabClass('you_get')" type="button" @click="filterEntriesByType('you_get')">You Get</button>
                <button :class="filterTabClass('you_gave')" type="button" @click="filterEntriesByType('you_gave')">You Gave</button>
              </div>
            </b-col>
            <b-col md="2" sm="6">
              <b-form-input v-model="entryFilters.date_from" type="date" @change="fetchEntries(1)" />
            </b-col>
            <b-col md="2" sm="6">
              <b-form-input v-model="entryFilters.date_to" type="date" @change="fetchEntries(1)" />
            </b-col>
            <b-col md="1" sm="6">
              <b-form-select v-model="entryServerParams.sort.type" :options="sortOptions" @change="fetchEntries(1)" />
            </b-col>
            <b-col md="1" sm="12">
              <b-button variant="light" class="record-book-neutral-action" block @click="resetEntryFilters">
                <i class="i-Reload"></i>
              </b-button>
            </b-col>
          </b-row>

          <div v-if="loadingEntries" class="record-book-skeleton-list">
            <div v-for="index in 6" :key="'ledger-skeleton-' + index" class="record-book-skeleton"></div>
          </div>

          <vue-good-table
            v-else
            mode="remote"
            :columns="entryColumns"
            :rows="entries"
            :totalRows="entryTotalRows"
            :pagination-options="entryPagination"
            :row-style-class="entryRowClass"
            compactMode
            @on-page-change="onEntryPageChange"
            @on-per-page-change="onEntryPerPageChange"
            @on-sort-change="onEntrySortChange"
          >
            <template slot="emptystate">
              <div class="record-book-empty">
                <i class="i-Receipt"></i>
                <p>No entries found for this customer.</p>
              </div>
            </template>

            <template slot="table-row" slot-scope="props">
              <span v-if="props.column.field === 'entry_type'" :class="['record-book-badge', props.row.entry_type]">
                {{ props.row.entry_type_label }}
              </span>
              <span v-else-if="props.column.field === 'you_get_amount'" class="record-book-amount red">
                {{ props.row.you_get_amount ? formatMoney(props.row.you_get_amount) : '-' }}
              </span>
              <span v-else-if="props.column.field === 'you_gave_amount'" class="record-book-amount green">
                {{ props.row.you_gave_amount ? formatMoney(props.row.you_gave_amount) : '-' }}
              </span>
              <span v-else-if="props.column.field === 'running_balance'" :class="['record-book-amount', balanceClass(props.row.running_balance)]">
                {{ props.row.running_balance === null ? '-' : formatMoney(Math.abs(props.row.running_balance)) }}
              </span>
              <span v-else-if="props.column.field === 'attachment'">
                <a v-if="props.row.attachment" :href="props.row.attachment" target="_blank" rel="noopener">Open</a>
                <span v-else>-</span>
              </span>
              <div v-else-if="props.column.field === 'actions'" class="record-book-actions">
                <b-button v-if="can('edit_entry')" size="sm" variant="light" class="record-book-neutral-icon-btn" @click="openEntryModal(props.row)">
                  <i class="i-Edit"></i>
                </b-button>
                <b-button v-if="can('delete_entry')" size="sm" variant="light" class="record-book-delete-icon-btn" @click="removeEntry(props.row.id)">
                  <i class="i-Close-Window"></i>
                </b-button>
              </div>
              <span v-else>{{ props.formattedRow[props.column.field] || '-' }}</span>
            </template>
          </vue-good-table>
        </div>
      </div>
    </div>

    <div v-else>
      <not-authorize />
    </div>

    <div id="record-book-ledger-print" class="record-book-print-area">
      <h2>{{ customer.name }}</h2>
      <p>{{ customer.phone }} &middot; {{ customer.warehouse_name }}</p>
      <p>
        Total You Get: {{ formatMoney(customer.you_get_total) }} |
        Total You Gave: {{ formatMoney(customer.you_gave_total) }} |
        Balance: {{ formatMoney(Math.abs(customer.current_balance)) }} {{ customer.balance_status }}
      </p>
      <table class="table table-bordered table-sm">
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Description</th>
            <th>Reference</th>
            <th>You Get</th>
            <th>You Gave</th>
            <th>Running Balance</th>
            <th>Created By</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in entries" :key="'print-' + entry.id">
            <td>{{ entry.date }}</td>
            <td>{{ entry.entry_type_label }}</td>
            <td>{{ entry.description }}</td>
            <td>{{ entry.reference_number }}</td>
            <td>{{ entry.you_get_amount ? formatMoney(entry.you_get_amount) : '-' }}</td>
            <td>{{ entry.you_gave_amount ? formatMoney(entry.you_gave_amount) : '-' }}</td>
            <td>{{ entry.running_balance === null ? '-' : formatMoney(Math.abs(entry.running_balance)) + ' ' + entry.running_balance_status }}</td>
            <td>{{ entry.created_by }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <validation-observer ref="customerFormObserver">
      <b-modal
        hide-footer
        size="lg"
        id="record-book-ledger-customer-modal"
        modal-class="record-book-modal"
        title="Edit Customer"
      >
        <b-form @submit.prevent="submitCustomer">
          <div class="record-book-modal-intro">
            <p>Update customer profile details without changing the existing ledger history.</p>
          </div>
          <b-row class="record-book-form-grid">
            <b-col md="6" sm="12">
              <validation-provider name="Customer name" rules="required" v-slot="{ valid, errors }">
                <b-form-group label="Customer name">
                  <b-form-input v-model="customerForm.name" :state="errors[0] ? false : valid ? true : null" />
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>
            <b-col md="6" sm="12">
              <validation-provider name="Phone number" rules="required" v-slot="{ valid, errors }">
                <b-form-group label="Phone number">
                  <b-form-input v-model="customerForm.phone" :state="errors[0] ? false : valid ? true : null" />
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Shop name">
                <b-form-input v-model="customerForm.shop_name" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Nickname">
                <b-form-input v-model="customerForm.nickname" />
              </b-form-group>
            </b-col>
            <b-col md="12">
              <b-form-group label="Address">
                <b-form-textarea v-model="customerForm.address" rows="2" />
              </b-form-group>
            </b-col>
            <b-col md="12">
              <b-form-group label="Notes">
                <b-form-textarea v-model="customerForm.notes" rows="2" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Status">
                <b-form-select v-model="customerForm.status" :options="statusOptions" />
              </b-form-group>
            </b-col>
          </b-row>
          <div class="modal-footer px-0 pb-0">
            <b-button variant="light" @click="$bvModal.hide('record-book-ledger-customer-modal')">Cancel</b-button>
            <b-button type="submit" variant="light" class="record-book-save-neutral" :disabled="submitProcessing">
              <span v-if="submitProcessing" class="spinner-border spinner-border-sm mr-2"></span>
              Save Customer
            </b-button>
          </div>
        </b-form>
      </b-modal>
    </validation-observer>

    <validation-observer ref="entryFormObserver">
      <b-modal
        hide-footer
        size="lg"
        id="record-book-ledger-entry-modal"
        modal-class="record-book-modal"
        :title="entryEditMode ? 'Edit Entry' : 'New Entry'"
      >
        <b-form @submit.prevent="submitEntry">
          <div :class="['record-book-entry-status', entryForm.entry_type]">
            <span>{{ entryForm.entry_type === 'you_get' ? 'You Get' : 'You Gave' }}</span>
            <strong>{{ formatMoney(entryForm.amount) }}</strong>
          </div>
          <b-row class="record-book-form-grid">
            <b-col md="4" sm="12">
              <validation-provider name="Entry type" rules="required" v-slot="{ valid, errors }">
                <b-form-group label="Entry type">
                  <b-form-select v-model="entryForm.entry_type" :options="entryTypeOptions" :state="errors[0] ? false : valid ? true : null" />
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>
            <b-col md="4" sm="12">
              <validation-provider name="Amount" rules="required|min_value:0.01" v-slot="{ valid, errors }">
                <b-form-group label="Amount" class="record-book-amount-field">
                  <b-form-input v-model.number="entryForm.amount" type="number" step="0.01" min="0.01" :state="errors[0] ? false : valid ? true : null" />
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>
            <b-col md="4" sm="12">
              <validation-provider name="Entry date" rules="required" v-slot="{ valid, errors }">
                <b-form-group label="Entry date">
                  <b-form-input v-model="entryForm.entry_date" type="date" :state="errors[0] ? false : valid ? true : null" />
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Reference number">
                <b-form-input v-model="entryForm.reference_number" />
              </b-form-group>
            </b-col>
            <b-col md="6" sm="12">
              <b-form-group label="Payment method">
                <b-form-select v-model="entryForm.payment_method" :options="paymentMethodOptions" />
              </b-form-group>
            </b-col>
            <b-col md="12">
              <b-form-group label="Description">
                <b-form-textarea v-model="entryForm.description" rows="3" />
              </b-form-group>
            </b-col>
            <b-col md="12">
              <b-form-group label="Attachment">
                <b-form-file
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  browse-text="Choose"
                  @change="onEntryFileChange"
                />
                <small v-if="entryForm.attachment" class="text-muted d-block mt-1">Current attachment: {{ entryForm.attachment }}</small>
              </b-form-group>
            </b-col>
          </b-row>
          <div class="modal-footer px-0 pb-0">
            <b-button variant="light" @click="$bvModal.hide('record-book-ledger-entry-modal')">Cancel</b-button>
            <b-button type="submit" variant="light" :class="['record-book-save-entry', entryForm.entry_type]" :disabled="submitProcessing">
              <span v-if="submitProcessing" class="spinner-border spinner-border-sm mr-2"></span>
              Save Entry
            </b-button>
          </div>
        </b-form>
      </b-modal>
    </validation-observer>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import NProgress from "nprogress";
import NotAuthorize from "../NotAuthorize";

export default {
  metaInfo: {
    title: "Customer Ledger"
  },
  components: {
    NotAuthorize
  },
  data() {
    return {
      isLoading: true,
      loadingEntries: false,
      submitProcessing: false,
      permissions: {},
      customer: this.emptyCustomer(),
      customerForm: this.emptyCustomer(),
      entries: [],
      entryTotalRows: 0,
      entrySearch: "",
      entrySearchTimer: null,
      entryEditMode: false,
      entryForm: this.emptyEntryForm("you_get"),
      entryFile: null,
      entryServerParams: {
        page: 1,
        perPage: 10,
        sort: { field: "entry_date", type: "desc" }
      },
      entryFilters: {
        entry_type: "",
        date_from: "",
        date_to: ""
      },
      statusOptions: [
        { value: "active", text: "Active" },
        { value: "inactive", text: "Inactive" }
      ],
      entryTypeOptions: [
        { value: "you_get", text: "You Get" },
        { value: "you_gave", text: "You Gave" }
      ],
      entryTypeFilterOptions: [
        { value: "", text: "All" },
        { value: "you_get", text: "You Get" },
        { value: "you_gave", text: "You Gave" }
      ],
      sortOptions: [
        { value: "desc", text: "Newest" },
        { value: "asc", text: "Oldest" }
      ],
      paymentMethodOptions: [
        { value: "", text: "Select method" },
        { value: "Cash", text: "Cash" },
        { value: "credit card", text: "Credit card" },
        { value: "tpe", text: "TPE" },
        { value: "cheque", text: "Cheque" },
        { value: "bank transfer", text: "Bank transfer" },
        { value: "other", text: "Other" }
      ]
    };
  },
  computed: {
    ...mapGetters(["currentUserPermissions", "currentUser"]),
    customerId() {
      return this.$route.params.id;
    },
    customerInitials() {
      const name = this.customer && this.customer.name ? this.customer.name : "";
      const initials = name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part.charAt(0))
        .join("")
        .toUpperCase();

      return initials || "RB";
    },
    entryColumns() {
      return [
        { label: "Date", field: "date" },
        { label: "Entry Type", field: "entry_type" },
        { label: "Description", field: "description", sortable: false },
        { label: "Reference", field: "reference_number" },
        { label: "You Get", field: "you_get_amount", type: "decimal" },
        { label: "You Gave", field: "you_gave_amount", type: "decimal" },
        { label: "Running Balance", field: "running_balance", sortable: false },
        { label: "Created By", field: "created_by", sortable: false },
        { label: "Attachment", field: "attachment", sortable: false },
        { label: "Actions", field: "actions", sortable: false, width: "110px" }
      ];
    },
    entryPagination() {
      return {
        enabled: true,
        mode: "records",
        perPage: this.entryServerParams.perPage,
        perPageDropdown: [10, 25, 50]
      };
    },
    exportRows() {
      return this.entries.map(entry => {
        return {
          date: entry.date,
          entry_type: entry.entry_type_label,
          description: entry.description,
          reference_number: entry.reference_number,
          you_get_amount: entry.you_get_amount,
          you_gave_amount: entry.you_gave_amount,
          running_balance: entry.running_balance,
          created_by: entry.created_by
        };
      });
    },
    exportColumns() {
      return [
        { label: "Date", field: "date" },
        { label: "Entry Type", field: "entry_type" },
        { label: "Description", field: "description" },
        { label: "Reference", field: "reference_number" },
        { label: "You Get", field: "you_get_amount" },
        { label: "You Gave", field: "you_gave_amount" },
        { label: "Running Balance", field: "running_balance" },
        { label: "Created By", field: "created_by" }
      ];
    }
  },
  methods: {
    can(permission) {
      return !!this.permissions[permission];
    },
    filterTabClass(type) {
      return {
        "record-book-tab": true,
        active: this.entryFilters.entry_type === type,
        "is-you-get": type === "you_get",
        "is-you-gave": type === "you_gave",
        "is-all": type === ""
      };
    },
    filterEntriesByType(type) {
      this.entryFilters.entry_type = type;
      this.fetchEntries(1);
    },
    netCardClass(balance) {
      if (Number(balance) > 0) {
        return "net-you-get";
      }
      if (Number(balance) < 0) {
        return "net-you-gave";
      }
      return "net-settled";
    },
    entryRowClass(row) {
      if (!row || !row.entry_type) {
        return "";
      }
      return row.entry_type === "you_get" ? "record-book-row-you-get" : "record-book-row-you-gave";
    },
    statusClass(status) {
      if (status === "You Get") {
        return "you_get";
      }
      if (status === "You Gave") {
        return "you_gave";
      }
      return "settled";
    },
    fetchBootstrap() {
      return axios.get("digital_record_book/bootstrap").then(response => {
        this.permissions = response.data.permissions || {};
      });
    },
    fetchCustomer() {
      return axios.get("digital_record_book/customers/" + this.customerId).then(response => {
        this.customer = response.data.customer;
      });
    },
    fetchEntries(page) {
      this.entryServerParams.page = page || this.entryServerParams.page;
      this.loadingEntries = true;
      return axios
        .get("digital_record_book/customers/" + this.customerId + "/entries", {
          params: {
            page: this.entryServerParams.page,
            limit: this.entryServerParams.perPage,
            SortType: this.entryServerParams.sort.type,
            search: this.entrySearch,
            entry_type: this.entryFilters.entry_type,
            date_from: this.entryFilters.date_from,
            date_to: this.entryFilters.date_to
          }
        })
        .then(response => {
          this.entries = response.data.entries;
          this.entryTotalRows = response.data.totalRows;
        })
        .finally(() => {
          this.loadingEntries = false;
        });
    },
    loadLedger() {
      NProgress.start();
      this.isLoading = true;
      Promise.all([this.fetchBootstrap(), this.fetchCustomer(), this.fetchEntries(1)])
        .catch(() => {
          this.makeToast("danger", "Unable to load the customer ledger.", "Failed");
        })
        .finally(() => {
          this.isLoading = false;
          NProgress.done();
        });
    },
    debouncedEntries() {
      clearTimeout(this.entrySearchTimer);
      this.entrySearchTimer = setTimeout(() => this.fetchEntries(1), 350);
    },
    resetEntryFilters() {
      this.entrySearch = "";
      this.entryFilters = { entry_type: "", date_from: "", date_to: "" };
      this.entryServerParams.sort.type = "desc";
      this.fetchEntries(1);
    },
    onEntryPageChange(params) {
      this.fetchEntries(params.currentPage);
    },
    onEntryPerPageChange(params) {
      this.entryServerParams.perPage = params.currentPerPage;
      this.fetchEntries(1);
    },
    onEntrySortChange(params) {
      this.entryServerParams.sort = params[0];
      this.fetchEntries(this.entryServerParams.page);
    },
    openCustomerModal() {
      this.customerForm = Object.assign({}, this.customer);
      this.$nextTick(() => {
        if (this.$refs.customerFormObserver) {
          this.$refs.customerFormObserver.reset();
        }
      });
      this.$bvModal.show("record-book-ledger-customer-modal");
    },
    submitCustomer() {
      this.$refs.customerFormObserver.validate().then(success => {
        if (!success) {
          this.makeToast("danger", "Please fill the form correctly.", "Failed");
          return;
        }

        this.submitProcessing = true;
        axios
          .put("digital_record_book/customers/" + this.customerId, this.customerForm)
          .then(() => {
            this.$bvModal.hide("record-book-ledger-customer-modal");
            this.makeToast("success", "Customer saved successfully.", "Success");
            this.fetchCustomer();
          })
          .catch(error => {
            this.makeToast("danger", this.errorMessage(error), "Failed");
          })
          .finally(() => {
            this.submitProcessing = false;
          });
      });
    },
    openEntryModal(entry, type) {
      this.entryEditMode = !!entry;
      this.entryForm = entry ? Object.assign(this.emptyEntryForm(entry.entry_type), entry) : this.emptyEntryForm(type || "you_get");
      this.entryForm.entry_date = entry ? entry.entry_date || entry.date : this.today();
      this.entryFile = null;
      this.$nextTick(() => {
        if (this.$refs.entryFormObserver) {
          this.$refs.entryFormObserver.reset();
        }
      });
      this.$bvModal.show("record-book-ledger-entry-modal");
    },
    onEntryFileChange(event) {
      this.entryFile = event.target.files && event.target.files.length ? event.target.files[0] : null;
    },
    submitEntry() {
      this.$refs.entryFormObserver.validate().then(success => {
        if (!success) {
          this.makeToast("danger", "Please fill the entry form correctly.", "Failed");
          return;
        }

        this.submitProcessing = true;
        const data = new FormData();
        data.append("entry_type", this.entryForm.entry_type);
        data.append("amount", this.entryForm.amount);
        data.append("entry_date", this.entryForm.entry_date);
        data.append("description", this.entryForm.description || "");
        data.append("reference_number", this.entryForm.reference_number || "");
        data.append("payment_method", this.entryForm.payment_method || "");
        if (this.entryFile) {
          data.append("attachment", this.entryFile);
        }

        let request;
        if (this.entryEditMode) {
          data.append("_method", "PUT");
          request = axios.post("digital_record_book/entries/" + this.entryForm.id, data);
        } else {
          request = axios.post("digital_record_book/customers/" + this.customerId + "/entries", data);
        }

        request
          .then(() => {
            this.$bvModal.hide("record-book-ledger-entry-modal");
            this.makeToast("success", "Entry saved successfully.", "Success");
            this.fetchCustomer();
            this.fetchEntries(this.entryServerParams.page);
          })
          .catch(error => {
            this.makeToast("danger", this.errorMessage(error), "Failed");
          })
          .finally(() => {
            this.submitProcessing = false;
          });
      });
    },
    removeEntry(id) {
      this.$swal({
        title: "Delete entry?",
        text: "The entry will be removed from active ledger totals.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Delete"
      }).then(result => {
        if (!result.value) {
          return;
        }
        axios
          .delete("digital_record_book/entries/" + id)
          .then(() => {
            this.makeToast("success", "Entry deleted successfully.", "Success");
            this.fetchCustomer();
            this.fetchEntries(this.entryServerParams.page);
          })
          .catch(error => {
            this.makeToast("danger", this.errorMessage(error), "Failed");
          });
      });
    },
    printLedger() {
      this.$htmlToPaper("record-book-ledger-print");
    },
    emptyCustomer() {
      return {
        id: "",
        warehouse_id: "",
        warehouse_name: "",
        name: "",
        phone: "",
        shop_name: "",
        nickname: "",
        address: "",
        notes: "",
        status: "active",
        you_get_total: 0,
        you_gave_total: 0,
        current_balance: 0,
        balance_status: "Settled"
      };
    },
    emptyEntryForm(type) {
      return {
        id: "",
        entry_type: type || "you_get",
        amount: 0,
        entry_date: this.today(),
        description: "",
        reference_number: "",
        payment_method: "",
        attachment: ""
      };
    },
    today() {
      return new Date().toISOString().slice(0, 10);
    },
    formatMoney(value) {
      const amount = Number(value || 0);
      return (this.currentUser && this.currentUser.currency ? this.currentUser.currency + " " : "") + amount.toFixed(2);
    },
    balanceClass(balance) {
      if (Number(balance) > 0) {
        return "red";
      }
      if (Number(balance) < 0) {
        return "green";
      }
      return "settled";
    },
    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, {
        title: title,
        variant: variant,
        solid: true
      });
    },
    errorMessage(error) {
      if (error && error.errors) {
        const firstKey = Object.keys(error.errors)[0];
        if (firstKey && error.errors[firstKey] && error.errors[firstKey][0]) {
          return error.errors[firstKey][0];
        }
      }
      return error && error.message ? error.message : "Something went wrong.";
    }
  },
  created() {
    if (this.currentUserPermissions && this.currentUserPermissions.includes("record_book_view")) {
      this.loadLedger();
    }
  },
  beforeDestroy() {
    clearTimeout(this.entrySearchTimer);
  }
};
</script>

<style lang="scss">
/* amounts: text colour only (the theme's .red / .green swatches would fill the background) */
.record-book-amount {
  font-weight: 700;
  white-space: nowrap;
}

.record-book-amount.red,
.record-book-summary-card .red {
  color: #dc2626;
  background: transparent;
}

.record-book-amount.green,
.record-book-summary-card .green {
  color: #16a34a;
  background: transparent;
}

.record-book-amount.settled,
.record-book-summary-card .settled {
  color: #4b5563;
  background: transparent;
}

.record-book-customer-header {
  display: grid;
  grid-template-columns: minmax(280px, 0.8fr) 1.2fr;
  gap: 16px;
  margin-bottom: 18px;
}

.record-book-customer-meta {
  display: grid;
  gap: 10px;
  background: #fff;
  border: 1px solid rgba(17, 24, 39, 0.08);
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.06);
}

.record-book-customer-meta span {
  display: block;
  color: #6b7280;
  font-size: 12px;
  margin-bottom: 3px;
}

.record-book-customer-meta strong {
  display: block;
  color: #1f2937;
  font-weight: 700;
  word-break: break-word;
}

.ledger-summary {
  margin-bottom: 0;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.ledger-actions {
  grid-template-columns: auto auto;
}

.record-book-entry-buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.record-book-entry-button {
  min-width: 140px;
  min-height: 42px;
}

.record-book-print-area {
  position: fixed;
  left: -9999px;
  top: 0;
  width: 960px;
  background: #fff;
  padding: 20px;
}

@media (max-width: 991.98px) {
  .record-book-customer-header {
    grid-template-columns: 1fr;
  }

  .ledger-summary {
    grid-template-columns: 1fr;
  }

  .ledger-actions {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 575.98px) {
  .record-book-entry-buttons {
    display: grid;
  }

  .record-book-entry-button {
    width: 100%;
  }
}
</style>
