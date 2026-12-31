<template>
  <div class="main-content record-book-page">
    <breadcumb page="Digital Record Book" folder="Apps" />

    <div
      v-if="currentUserPermissions && currentUserPermissions.includes('record_book_view')"
      class="record-book-shell"
    >
      <div class="record-book-toolbar">
        <div class="record-book-header-copy">
          <p class="record-book-kicker">Warehouse ledger</p>
          <h2>Digital Record Book</h2>
          <p class="record-book-support">
            Track customer balances, receivables, payments, and warehouse ledger activity in one place.
          </p>
        </div>
        <div class="record-book-toolbar-actions">
          <b-form-group label="Warehouse" label-for="record-book-warehouse" class="mb-0">
            <v-select
              id="record-book-warehouse"
              v-model="warehouse_id"
              :reduce="warehouse => warehouse.value"
              :options="warehouses.map(warehouse => ({ label: warehouse.name, value: warehouse.id }))"
              placeholder="Choose Warehouse"
              @input="Selected_Warehouse"
            />
          </b-form-group>
          <b-button
            v-if="can('create_customer')"
            variant="light"
            class="record-book-neutral-action"
            @click="openCustomerModal()"
          >
            <i class="i-Add"></i>
            Enter Customer
          </b-button>
        </div>
      </div>

      <div class="record-book-summary-grid record-book-main-summary">
        <button
          class="record-book-summary-card record-book-status-card summary-red"
          type="button"
          @click="filterEntriesByType('you_get')"
        >
          <span class="record-book-summary-icon"><i class="i-Arrow-Up"></i></span>
          <span class="record-book-summary-label">Total You Get</span>
          <strong>{{ formatMoney(summary.you_get_total) }}</strong>
          <small>Across {{ summary.total_customers }} customers</small>
        </button>
        <button
          class="record-book-summary-card record-book-status-card summary-green"
          type="button"
          @click="filterEntriesByType('you_gave')"
        >
          <span class="record-book-summary-icon"><i class="i-Arrow-Down"></i></span>
          <span class="record-book-summary-label">Total You Gave</span>
          <strong>{{ formatMoney(summary.you_gave_total) }}</strong>
          <small>Across {{ summary.total_customers }} customers</small>
        </button>
        <div :class="['record-book-summary-card', 'record-book-mini-card', netCardClass(summary.net_balance)]">
          <span class="record-book-summary-label">Net Balance</span>
          <strong :class="balanceClass(summary.net_balance)">
            {{ formatMoney(Math.abs(summary.net_balance)) }}
          </strong>
          <small>{{ summary.balance_status }}</small>
        </div>
        <div class="record-book-summary-card record-book-mini-card">
          <span class="record-book-summary-label">Total Customers</span>
          <strong>{{ summary.total_customers }}</strong>
          <small>Active warehouse ledger</small>
        </div>
      </div>

      <b-row>
        <b-col xl="5" lg="12" class="mb-30">
          <div class="record-book-card">
            <div class="record-book-card-header">
              <div>
                <h3>Customers</h3>
                <p>{{ customerTotalRows }} customers in this warehouse.</p>
              </div>
              <b-button
                v-if="can('create_customer')"
                variant="light"
                class="record-book-neutral-icon-btn"
                size="sm"
                @click="openCustomerModal()"
              >
                <i class="i-Add"></i>
              </b-button>
            </div>

            <div class="record-book-filter-row">
              <b-form-input
                v-model="customerSearch"
                placeholder="Search name, phone, shop, or nickname"
                aria-label="Search customers"
                @input="debouncedCustomers"
              />
              <b-form-select v-model="customerStatus" :options="statusOptions" @change="fetchCustomers(1)" />
            </div>

            <div v-if="loadingCustomers" class="record-book-skeleton-list">
              <div v-for="index in 4" :key="'customer-skeleton-' + index" class="record-book-skeleton"></div>
            </div>

            <vue-good-table
              v-else
              mode="remote"
              :columns="customerColumns"
              :rows="customers"
              :totalRows="customerTotalRows"
              :pagination-options="customerPagination"
              :row-style-class="customerRowClass"
              compactMode
              @on-page-change="onCustomerPageChange"
              @on-per-page-change="onCustomerPerPageChange"
              @on-sort-change="onCustomerSortChange"
              @on-row-click="onCustomerRowClick"
            >
              <template slot="emptystate">
                <div class="record-book-empty">
                  <i class="i-Books"></i>
                  <p>No customers found for this warehouse.</p>
                </div>
              </template>

              <template slot="table-row" slot-scope="props">
                <div v-if="props.column.field === 'name'" class="record-book-customer-cell">
                  <button type="button" @click.stop="viewCustomer(props.row)">
                    {{ props.row.name }}
                  </button>
                  <small>{{ props.row.phone }}</small>
                </div>
                <span v-else-if="props.column.field === 'shop_nickname'">
                  {{ props.row.shop_name || props.row.nickname || '-' }}
                </span>
                <span v-else-if="props.column.field === 'you_get_total'" class="record-book-amount red">
                  {{ formatMoney(props.row.you_get_total) }}
                </span>
                <span v-else-if="props.column.field === 'you_gave_total'" class="record-book-amount green">
                  {{ formatMoney(props.row.you_gave_total) }}
                </span>
                <span v-else-if="props.column.field === 'current_balance'" :class="['record-book-amount', balanceClass(props.row.current_balance)]">
                  {{ formatMoney(Math.abs(props.row.current_balance)) }}
                </span>
                <span v-else-if="props.column.field === 'balance_status'" :class="['record-book-badge', statusClass(props.row.balance_status)]">
                  {{ props.row.balance_status }}
                </span>
                <span v-else-if="props.column.field === 'status'" :class="['record-book-status-pill', props.row.status]">
                  {{ props.row.status }}
                </span>
                <div v-else-if="props.column.field === 'actions'" class="record-book-actions">
                  <b-dropdown size="sm" variant="link" class="record-book-action-menu" no-caret right @click.stop>
                    <template v-slot:button-content>
                      <i class="i-Gear"></i>
                    </template>
                    <b-dropdown-item @click.stop="viewCustomer(props.row)">
                      <i class="i-Eye mr-2"></i> View Ledger
                    </b-dropdown-item>
                    <b-dropdown-item v-if="can('edit_customer')" @click.stop="openCustomerModal(props.row)">
                      <i class="i-Edit mr-2"></i> Edit Customer
                    </b-dropdown-item>
                    <b-dropdown-item v-if="can('edit_customer')" @click.stop="toggleCustomerStatus(props.row)">
                      <i class="i-Reload mr-2"></i>
                      {{ props.row.status === 'active' ? 'Deactivate' : 'Activate' }}
                    </b-dropdown-item>
                    <b-dropdown-item v-if="can('delete_customer')" @click.stop="removeCustomer(props.row.id)">
                      <i class="i-Close-Window mr-2"></i> Delete Customer
                    </b-dropdown-item>
                  </b-dropdown>
                </div>
                <span v-else>{{ props.formattedRow[props.column.field] || '-' }}</span>
              </template>
            </vue-good-table>
          </div>
        </b-col>

        <b-col xl="7" lg="12" class="mb-30">
          <div class="record-book-card">
            <div class="record-book-card-header">
              <div>
                <h3>Combined Transactions</h3>
                <p>All record-book entries for the selected warehouse.</p>
              </div>
              <div class="record-book-tabs" role="tablist" aria-label="Entry type filters">
                <button :class="filterTabClass('')" type="button" @click="filterEntriesByType('')">All Entries</button>
                <button :class="filterTabClass('you_get')" type="button" @click="filterEntriesByType('you_get')">You Get</button>
                <button :class="filterTabClass('you_gave')" type="button" @click="filterEntriesByType('you_gave')">You Gave</button>
              </div>
            </div>

            <b-row class="record-book-filter-grid">
              <b-col md="4" sm="12">
                <b-form-input
                  v-model="entrySearch"
                  placeholder="Search entries"
                  aria-label="Search entries"
                  @input="debouncedEntries"
                />
              </b-col>
              <b-col md="3" sm="6">
                <b-form-input v-model="entryFilters.date_from" type="date" @change="fetchEntries(1)" />
              </b-col>
              <b-col md="3" sm="6">
                <b-form-input v-model="entryFilters.date_to" type="date" @change="fetchEntries(1)" />
              </b-col>
              <b-col md="2" sm="12">
                <b-button variant="light" class="record-book-neutral-action" block @click="resetEntryFilters">
                  <i class="i-Reload"></i>
                </b-button>
              </b-col>
            </b-row>

            <div v-if="loadingEntries" class="record-book-skeleton-list">
              <div v-for="index in 5" :key="'entry-skeleton-' + index" class="record-book-skeleton"></div>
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
                  <p>No transactions found for this warehouse.</p>
                </div>
              </template>

              <template slot="table-row" slot-scope="props">
                <router-link
                  v-if="props.column.field === 'customer'"
                  :to="'/app/digital-record-book/customers/' + props.row.record_book_customer_id"
                  class="record-book-table-link"
                >
                  {{ props.row.customer }}
                </router-link>
                <span v-else-if="props.column.field === 'entry_type'" :class="['record-book-badge', props.row.entry_type]">
                  {{ props.row.entry_type_label }}
                </span>
                <span v-else-if="props.column.field === 'amount'" :class="['record-book-amount', props.row.entry_type === 'you_get' ? 'red' : 'green']">
                  {{ formatMoney(props.row.amount) }}
                </span>
                <span v-else-if="props.column.field === 'current_customer_balance'" :class="['record-book-amount', balanceClass(props.row.current_customer_balance)]">
                  {{ formatMoney(Math.abs(props.row.current_customer_balance)) }}
                </span>
                <div v-else-if="props.column.field === 'actions'" class="record-book-actions">
                  <b-button size="sm" variant="light" class="record-book-neutral-icon-btn" :to="'/app/digital-record-book/customers/' + props.row.record_book_customer_id">
                    <i class="i-Eye"></i>
                  </b-button>
                  <b-button v-if="can('edit_entry')" size="sm" variant="light" class="record-book-neutral-icon-btn" @click="openEntryModal(props.row)">
                    <i class="i-Edit"></i>
                  </b-button>
                </div>
                <span v-else>{{ props.formattedRow[props.column.field] || '-' }}</span>
              </template>
            </vue-good-table>
          </div>
        </b-col>
      </b-row>
    </div>

    <div v-else>
      <not-authorize />
    </div>

    <validation-observer ref="customerFormObserver">
      <b-modal
        hide-footer
        size="lg"
        id="record-book-customer-modal"
        modal-class="record-book-modal"
        :title="customerEditMode ? 'Edit Customer' : 'Enter Customer'"
      >
        <b-form @submit.prevent="submitCustomer">
          <div class="record-book-modal-intro">
            <p>Keep customer profile details complete so ledger search, filters, and balance history stay easy to scan.</p>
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
            <b-col v-if="!customerEditMode" md="6" sm="12">
              <b-form-group label="Opening balance">
                <b-form-input
                  v-model.number="customerForm.opening_balance"
                  type="number"
                  min="0"
                  step="0.01"
                  @input="handleOpeningBalanceChange"
                />
              </b-form-group>
            </b-col>
            <b-col v-if="!customerEditMode" md="6" sm="12">
              <b-form-group label="Opening balance type">
                <div
                  class="record-book-type-toggle"
                  :class="{ disabled: Number(customerForm.opening_balance) <= 0 }"
                  role="group"
                  aria-label="Opening balance type"
                >
                  <button
                    type="button"
                    :disabled="Number(customerForm.opening_balance) <= 0"
                    :class="entryTypeOptionClass('you_get', customerForm.opening_balance_type)"
                    @click="setOpeningBalanceType('you_get')"
                  >
                    You Get
                  </button>
                  <button
                    type="button"
                    :disabled="Number(customerForm.opening_balance) <= 0"
                    :class="entryTypeOptionClass('you_gave', customerForm.opening_balance_type)"
                    @click="setOpeningBalanceType('you_gave')"
                  >
                    You Gave
                  </button>
                </div>
              </b-form-group>
            </b-col>
            <b-col v-if="customerEditMode" md="6" sm="12">
              <b-form-group label="Status">
                <b-form-select v-model="customerForm.status" :options="statusOptions.filter(option => option.value)" />
              </b-form-group>
            </b-col>
          </b-row>
          <div class="modal-footer px-0 pb-0">
            <b-button variant="light" @click="$bvModal.hide('record-book-customer-modal')">Cancel</b-button>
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
        id="record-book-entry-modal"
        modal-class="record-book-modal"
        title="Edit Entry"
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
                  <b-form-select v-model="entryForm.entry_type" :options="entryTypeOptions.filter(option => option.value)" :state="errors[0] ? false : valid ? true : null" />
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
            <b-button variant="light" @click="$bvModal.hide('record-book-entry-modal')">Cancel</b-button>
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
    title: "Digital Record Book"
  },
  components: {
    NotAuthorize
  },
  data() {
    return {
      warehouses: [],
      warehouse_id: "",
      permissions: {},
      summary: {
        you_get_total: 0,
        you_gave_total: 0,
        net_balance: 0,
        balance_status: "Settled",
        total_customers: 0
      },
      customers: [],
      entries: [],
      customerTotalRows: 0,
      entryTotalRows: 0,
      customerSearch: "",
      entrySearch: "",
      customerStatus: "",
      customerServerParams: {
        page: 1,
        perPage: 10,
        sort: { field: "id", type: "desc" }
      },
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
      loadingCustomers: false,
      loadingEntries: false,
      loadingSummary: false,
      submitProcessing: false,
      customerSearchTimer: null,
      entrySearchTimer: null,
      customerEditMode: false,
      customerForm: this.emptyCustomerForm(),
      entryForm: this.emptyEntryForm(),
      entryFile: null,
      statusOptions: [
        { value: "", text: "All Statuses" },
        { value: "active", text: "Active" },
        { value: "inactive", text: "Inactive" }
      ],
      entryTypeOptions: [
        { value: "", text: "Select type" },
        { value: "you_get", text: "You Get" },
        { value: "you_gave", text: "You Gave" }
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
    customerColumns() {
      return [
        { label: "Customer", field: "name" },
        { label: "Shop/Nickname", field: "shop_nickname", sortable: false },
        { label: "You Get", field: "you_get_total", type: "decimal" },
        { label: "You Gave", field: "you_gave_total", type: "decimal" },
        { label: "Balance", field: "current_balance", type: "decimal" },
        { label: "Status", field: "balance_status", sortable: false },
        { label: "Last Entry", field: "last_entry_date" },
        { label: "Active", field: "status" },
        { label: "Actions", field: "actions", sortable: false, width: "90px" }
      ];
    },
    entryColumns() {
      return [
        { label: "Date", field: "date" },
        { label: "Customer", field: "customer" },
        { label: "Phone", field: "phone" },
        { label: "Description", field: "description", sortable: false },
        { label: "Type", field: "entry_type" },
        { label: "Amount", field: "amount", type: "decimal" },
        { label: "Customer Balance", field: "current_customer_balance", sortable: false },
        { label: "Actions", field: "actions", sortable: false, width: "110px" }
      ];
    },
    customerPagination() {
      return {
        enabled: true,
        mode: "records",
        perPage: this.customerServerParams.perPage,
        perPageDropdown: [10, 25, 50]
      };
    },
    entryPagination() {
      return {
        enabled: true,
        mode: "records",
        perPage: this.entryServerParams.perPage,
        perPageDropdown: [10, 25, 50]
      };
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
    entryTypeOptionClass(type, selectedType) {
      return {
        "record-book-type-option": true,
        active: selectedType === type,
        "is-you-get": type === "you_get",
        "is-you-gave": type === "you_gave"
      };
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
    customerRowClass(row) {
      return row && row.status === "inactive" ? "record-book-muted-row" : "";
    },
    entryRowClass(row) {
      if (!row || !row.entry_type) {
        return "";
      }
      return row.entry_type === "you_get" ? "record-book-row-you-get" : "record-book-row-you-gave";
    },
    setOpeningBalanceType(type) {
      if (Number(this.customerForm.opening_balance) <= 0) {
        return;
      }
      this.customerForm.opening_balance_type = type;
    },
    handleOpeningBalanceChange() {
      if (Number(this.customerForm.opening_balance) <= 0) {
        this.customerForm.opening_balance_type = "";
      }
    },
    Selected_Warehouse(value) {
      this.warehouse_id = value || "";
      this.loadAll();
    },
    loadAll() {
      if (!this.warehouse_id) {
        return;
      }
      this.fetchSummary();
      this.fetchCustomers(1);
      this.fetchEntries(1);
    },
    fetchBootstrap() {
      NProgress.start();
      axios
        .get("digital_record_book/bootstrap")
        .then(response => {
          this.warehouses = response.data.warehouses || [];
          this.permissions = response.data.permissions || {};
          this.warehouse_id = response.data.defaultWarehouse || "";
          this.loadAll();
        })
        .catch(() => {
          this.makeToast("danger", "Unable to load Digital Record Book.", "Failed");
        })
        .finally(() => {
          NProgress.done();
        });
    },
    fetchSummary() {
      this.loadingSummary = true;
      axios
        .get("digital_record_book/summary", {
          params: { warehouse_id: this.warehouse_id }
        })
        .then(response => {
          this.summary = response.data.summary;
        })
        .finally(() => {
          this.loadingSummary = false;
        });
    },
    fetchCustomers(page) {
      this.customerServerParams.page = page || this.customerServerParams.page;
      this.loadingCustomers = true;
      axios
        .get("digital_record_book/customers", {
          params: {
            warehouse_id: this.warehouse_id,
            page: this.customerServerParams.page,
            limit: this.customerServerParams.perPage,
            SortField: this.customerServerParams.sort.field,
            SortType: this.customerServerParams.sort.type,
            search: this.customerSearch,
            status: this.customerStatus
          }
        })
        .then(response => {
          this.customers = response.data.customers;
          this.customerTotalRows = response.data.totalRows;
        })
        .finally(() => {
          this.loadingCustomers = false;
        });
    },
    fetchEntries(page) {
      this.entryServerParams.page = page || this.entryServerParams.page;
      this.loadingEntries = true;
      axios
        .get("digital_record_book/entries", {
          params: {
            warehouse_id: this.warehouse_id,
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
    debouncedCustomers() {
      clearTimeout(this.customerSearchTimer);
      this.customerSearchTimer = setTimeout(() => this.fetchCustomers(1), 350);
    },
    debouncedEntries() {
      clearTimeout(this.entrySearchTimer);
      this.entrySearchTimer = setTimeout(() => this.fetchEntries(1), 350);
    },
    filterEntriesByType(type) {
      this.entryFilters.entry_type = type;
      this.fetchEntries(1);
    },
    resetEntryFilters() {
      this.entrySearch = "";
      this.entryFilters = { entry_type: "", date_from: "", date_to: "" };
      this.fetchEntries(1);
    },
    onCustomerPageChange(params) {
      this.fetchCustomers(params.currentPage);
    },
    onCustomerPerPageChange(params) {
      this.customerServerParams.perPage = params.currentPerPage;
      this.fetchCustomers(1);
    },
    onCustomerSortChange(params) {
      this.customerServerParams.sort = params[0];
      this.fetchCustomers(this.customerServerParams.page);
    },
    onCustomerRowClick(params) {
      this.viewCustomer(params.row);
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
    openCustomerModal(customer) {
      this.customerEditMode = !!customer;
      this.customerForm = customer ? Object.assign({}, customer) : this.emptyCustomerForm();
      this.$nextTick(() => {
        if (this.$refs.customerFormObserver) {
          this.$refs.customerFormObserver.reset();
        }
      });
      this.$bvModal.show("record-book-customer-modal");
    },
    submitCustomer() {
      this.$refs.customerFormObserver.validate().then(success => {
        if (!success) {
          this.makeToast("danger", "Please fill the form correctly.", "Failed");
          return;
        }

        if (!this.customerEditMode && Number(this.customerForm.opening_balance) > 0 && !this.customerForm.opening_balance_type) {
          this.makeToast("danger", "Choose the opening balance type.", "Failed");
          return;
        }

        this.submitProcessing = true;
        const payload = Object.assign({}, this.customerForm, {
          warehouse_id: this.warehouse_id
        });
        const request = this.customerEditMode
          ? axios.put("digital_record_book/customers/" + this.customerForm.id, payload)
          : axios.post("digital_record_book/customers", payload);

        request
          .then(() => {
            this.$bvModal.hide("record-book-customer-modal");
            this.makeToast("success", "Customer saved successfully.", "Success");
            this.fetchSummary();
            this.fetchCustomers(this.customerServerParams.page);
          })
          .catch(error => {
            this.makeToast("danger", this.errorMessage(error), "Failed");
          })
          .finally(() => {
            this.submitProcessing = false;
          });
      });
    },
    toggleCustomerStatus(customer) {
      const status = customer.status === "active" ? "inactive" : "active";
      axios
        .put("digital_record_book/customers/" + customer.id + "/status", { status: status })
        .then(() => {
          this.makeToast("success", "Customer status updated.", "Success");
          this.fetchCustomers(this.customerServerParams.page);
        })
        .catch(error => {
          this.makeToast("danger", this.errorMessage(error), "Failed");
        });
    },
    removeCustomer(id, confirmed) {
      this.$swal({
        title: confirmed ? "Archive customer and keep records?" : "Delete customer?",
        text: confirmed
          ? "The customer will be archived while financial entries remain preserved."
          : "This action will ask again if the customer has entries.",
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Confirm"
      }).then(result => {
        if (!result.value) {
          return;
        }
        axios
          .delete("digital_record_book/customers/" + id, {
            params: { force_with_entries: confirmed ? 1 : 0 }
          })
          .then(() => {
            this.makeToast("success", "Customer archived successfully.", "Success");
            this.fetchSummary();
            this.fetchCustomers(this.customerServerParams.page);
          })
          .catch(error => {
            if (error && error.requires_confirmation) {
              this.removeCustomer(id, true);
              return;
            }
            this.makeToast("danger", this.errorMessage(error), "Failed");
          });
      });
    },
    viewCustomer(customer) {
      this.$router.push("/app/digital-record-book/customers/" + customer.id);
    },
    openEntryModal(entry) {
      this.entryForm = Object.assign(this.emptyEntryForm(), entry);
      this.entryForm.entry_date = entry.entry_date || entry.date;
      this.entryFile = null;
      this.$nextTick(() => {
        if (this.$refs.entryFormObserver) {
          this.$refs.entryFormObserver.reset();
        }
      });
      this.$bvModal.show("record-book-entry-modal");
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
        data.append("_method", "PUT");
        data.append("entry_type", this.entryForm.entry_type);
        data.append("amount", this.entryForm.amount);
        data.append("entry_date", this.entryForm.entry_date);
        data.append("description", this.entryForm.description || "");
        data.append("reference_number", this.entryForm.reference_number || "");
        data.append("payment_method", this.entryForm.payment_method || "");
        if (this.entryFile) {
          data.append("attachment", this.entryFile);
        }

        axios
          .post("digital_record_book/entries/" + this.entryForm.id, data)
          .then(() => {
            this.$bvModal.hide("record-book-entry-modal");
            this.makeToast("success", "Entry saved successfully.", "Success");
            this.fetchSummary();
            this.fetchEntries(this.entryServerParams.page);
            this.fetchCustomers(this.customerServerParams.page);
          })
          .catch(error => {
            this.makeToast("danger", this.errorMessage(error), "Failed");
          })
          .finally(() => {
            this.submitProcessing = false;
          });
      });
    },
    emptyCustomerForm() {
      return {
        id: "",
        name: "",
        phone: "",
        shop_name: "",
        nickname: "",
        address: "",
        notes: "",
        opening_balance: 0,
        opening_balance_type: "",
        status: "active"
      };
    },
    emptyEntryForm() {
      return {
        id: "",
        entry_type: "you_get",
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
    statusClass(status) {
      if (status === "You Get") {
        return "you_get";
      }
      if (status === "You Gave") {
        return "you_gave";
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
      this.fetchBootstrap();
    }
  },
  beforeDestroy() {
    clearTimeout(this.customerSearchTimer);
    clearTimeout(this.entrySearchTimer);
  }
};
</script>

<style lang="scss">
.record-book-page {
  background: #f8f7fb;
}

.record-book-shell {
  color: #1f2937;
}

.record-book-toolbar,
.record-book-card,
.record-book-summary-card {
  background: #ffffff;
  border: 1px solid rgba(17, 24, 39, 0.08);
  border-radius: 8px;
  box-shadow: 0 12px 28px rgba(31, 41, 55, 0.06);
}

.record-book-toolbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 20px 22px;
  margin-bottom: 18px;
}

.record-book-toolbar h2,
.record-book-card h3 {
  margin: 0;
  color: #1f2937;
  font-weight: 700;
}

.record-book-kicker,
.record-book-card p {
  margin: 0;
  color: #6b7280;
  font-size: 13px;
}

.record-book-toolbar-actions {
  display: grid;
  grid-template-columns: minmax(220px, 300px) auto;
  gap: 12px;
  align-items: end;
}

.record-book-neutral-action {
  min-height: 38px;
}

.record-book-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.record-book-summary-card {
  padding: 16px;
  text-align: left;
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}

button.record-book-summary-card {
  cursor: pointer;
}

.record-book-summary-card:hover,
.record-book-summary-card:focus {
  transform: translateY(-1px);
  border-color: #d1d5db;
  box-shadow: 0 16px 34px rgba(31, 41, 55, 0.09);
  outline: none;
}

.record-book-summary-card span {
  display: block;
  color: #6b7280;
  font-size: 13px;
  margin-bottom: 8px;
}

.record-book-summary-card strong {
  display: block;
  font-size: 22px;
  line-height: 1.15;
  color: #1f2937;
}

.record-book-card {
  padding: 18px;
  min-height: 100%;
}

.record-book-card-header,
.record-book-filter-row,
.record-book-tabs,
.record-book-actions {
  display: flex;
  align-items: center;
}

.record-book-card-header {
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.record-book-filter-row {
  gap: 10px;
  margin-bottom: 14px;
}

.record-book-filter-row .custom-select {
  max-width: 150px;
}

.record-book-filter-grid {
  margin-bottom: 14px;
}

.record-book-tabs {
  gap: 6px;
  flex-wrap: wrap;
}

.record-book-tabs button {
  border: 1px solid #e5e7eb;
  border-radius: 999px;
  background: #fff;
  color: #4b5563;
  font-size: 12px;
  padding: 6px 10px;
}

.record-book-tabs button.active {
  background: #111827;
  border-color: #111827;
  color: #fff;
}

.record-book-customer-cell button,
.record-book-table-link {
  border: 0;
  background: transparent;
  color: #111827;
  padding: 0;
  font-weight: 700;
}

.record-book-customer-cell small {
  display: block;
  color: #6b7280;
  margin-top: 2px;
}

.record-book-amount {
  font-weight: 700;
  white-space: nowrap;
}

/* the theme has its own .red / .green colour swatches with a filled background: keep only the text colour here */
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

.record-book-badge {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 4px 9px;
  font-size: 12px;
  font-weight: 700;
}

.record-book-badge.you_get {
  background: #fee2e2;
  color: #b91c1c;
}

.record-book-badge.you_gave {
  background: #dcfce7;
  color: #15803d;
}

.record-book-badge.settled {
  background: #f3f4f6;
  color: #4b5563;
}

.record-book-actions {
  gap: 6px;
  justify-content: flex-end;
}

.record-book-empty {
  text-align: center;
  padding: 28px 12px;
  color: #6b7280;
}

.record-book-empty i {
  display: block;
  font-size: 28px;
  color: #111827;
  margin-bottom: 6px;
}

.record-book-skeleton-list {
  display: grid;
  gap: 10px;
}

.record-book-skeleton {
  min-height: 46px;
  border-radius: 8px;
  background: linear-gradient(90deg, #f3f4f6 25%, #eceef2 37%, #f3f4f6 63%);
  background-size: 400% 100%;
  animation: recordBookSkeleton 1.1s ease infinite;
}

@keyframes recordBookSkeleton {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}

@media (max-width: 991.98px) {
  .record-book-toolbar,
  .record-book-toolbar-actions {
    grid-template-columns: 1fr;
    display: grid;
    width: 100%;
  }

  .record-book-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 575.98px) {
  .record-book-toolbar,
  .record-book-card {
    padding: 14px;
  }

  .record-book-summary-grid {
    grid-template-columns: 1fr;
  }

  .record-book-filter-row,
  .record-book-card-header {
    align-items: stretch;
    flex-direction: column;
  }

  .record-book-filter-row .custom-select {
    max-width: none;
  }
}
</style>
