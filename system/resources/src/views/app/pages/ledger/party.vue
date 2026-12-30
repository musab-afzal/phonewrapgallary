<template>
  <div class="main-content pwg-ledger">
    <breadcumb :page="party.name || $t('Ledger')" :folder="$t('Ledger')"/>
    <div v-if="isLoading" class="loading_page spinner spinner-primary mr-3"></div>

    <div v-else>
      <!-- Party + balance -->
      <b-card class="mb-3">
        <div class="pwg-party__head">
          <div>
            <h3 class="mb-1">{{ party.name }}</h3>
            <div class="text-muted">
              <span v-if="party.phone">{{ party.phone }}</span>
              <span v-if="party.shop_name"><span v-if="party.phone"> &middot; </span>{{ party.shop_name }}</span>
              <span v-if="party.address"><span v-if="party.phone || party.shop_name"> &middot; </span>{{ party.address }}</span>
            </div>
            <small v-if="party.notes" class="d-block text-muted mt-1">{{ party.notes }}</small>
          </div>
          <div class="pwg-party__balance" :class="'pwg-party__balance--' + balanceTone(party.balance)">
            <span>{{ balanceLabel(party.balance) }}</span>
            <b>{{ currentUser.currency }} {{ money(Math.abs(party.balance || 0)) }}</b>
          </div>
        </div>

        <div class="pwg-party__actions">
          <template v-if="permissions.add">
            <b-button variant="primary" @click="newEntry('sale')">
              <i class="i-Add mr-1"></i>{{ $t('Ledger_Give_Goods') }}
            </b-button>
            <b-button variant="success" @click="newEntry('payment_in')">
              <i class="i-Money-2 mr-1"></i>{{ $t('Ledger_Receive_Money') }}
            </b-button>
            <b-button variant="outline-primary" @click="newEntry('return')">
              <i class="i-Reload mr-1"></i>{{ $t('Ledger_Goods_Returned') }}
            </b-button>
            <b-button variant="outline-success" @click="newEntry('payment_out')">
              <i class="i-Coins mr-1"></i>{{ $t('Ledger_Give_Money') }}
            </b-button>
          </template>
          <span class="pwg-party__spacer"></span>
          <b-button v-if="permissions.edit" variant="outline-secondary" size="sm" @click="$refs.partyModal.open(party)">
            <i class="i-Edit mr-1"></i>{{ $t('Edit') }}
          </b-button>
          <b-button variant="outline-secondary" size="sm" @click="printStatement">
            <i class="i-Printer mr-1"></i>{{ $t('Ledger_Print_Statement') }}
          </b-button>
          <b-button variant="outline-secondary" size="sm" :to="{ name: 'ledger_parties' }">
            <i class="i-Back mr-1"></i>{{ $t('Ledger') }}
          </b-button>
        </div>
      </b-card>

      <!-- Totals -->
      <div class="pwg-party__totals mb-3">
        <div v-for="box in boxes" :key="box.key" class="pwg-party__total">
          <span>{{ box.label }}</span>
          <b>{{ money(box.value) }}</b>
        </div>
      </div>

      <!-- Statement -->
      <b-card no-body class="mb-4">
        <div class="pwg-daily__bar">
          <div>
            <h5 class="m-0">{{ $t('Ledger_Statement') }}</h5>
            <small class="text-muted">{{ $t('Ledger_Statement_Hint') }}</small>
          </div>
          <div class="pwg-ledger__tools">
            <b-form-input type="date" size="sm" class="pwg-party__date" v-model="from" :max="to || undefined" :aria-label="$t('From_Date')" @change="load"/>
            <span class="text-muted">&ndash;</span>
            <b-form-input type="date" size="sm" class="pwg-party__date" v-model="to" :min="from || undefined" :aria-label="$t('To_Date')" @change="load"/>
            <b-button v-if="from || to" size="sm" variant="outline-secondary" @click="clearDates">{{ $t('Ledger_All_Dates') }}</b-button>
          </div>
        </div>

        <div class="table-responsive">
          <table class="table pwg-daily__table pwg-party__table mb-0">
            <thead>
              <tr>
                <th>{{ $t('Ledger_Date_Time') }}</th>
                <th>{{ $t('Reference') }}</th>
                <th>{{ $t('Entry') }}</th>
                <th class="text-right">{{ $t('Ledger_You_Gave') }}</th>
                <th class="text-right">{{ $t('Ledger_You_Got') }}</th>
                <th class="text-right">{{ $t('Balance') }}</th>
                <th class="text-right">{{ $t('Action') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in entries" :key="row.id">
                <td>
                  <span class="font-weight-bold">{{ row.date_display }}</span>
                  <small class="d-block text-muted">{{ row.time_display }}</small>
                </td>
                <td>{{ row.Ref }}</td>
                <td class="pwg-party__details">
                  <span class="badge" :class="'badge-outline-' + typeVariant(row.type)">{{ typeLabel(row.type) }}</span>
                  <span v-if="row.payment_method && !row.items.length" class="text-muted ml-1">{{ row.payment_method }}</span>
                  <div v-for="item in row.items" :key="item.id" class="pwg-party__item">
                    {{ item.name }}
                    <span class="text-muted">&times; {{ quantity(item.quantity) }} @ {{ money(item.price) }}</span>
                  </div>
                  <small v-if="row.notes" class="d-block text-muted">{{ row.notes }}</small>
                </td>
                <td class="text-right text-danger">{{ row.debit ? money(row.debit) : '' }}</td>
                <td class="text-right text-success">{{ row.credit ? money(row.credit) : '' }}</td>
                <td class="text-right">
                  <span class="font-weight-bold">{{ money(Math.abs(row.balance)) }}</span>
                  <small class="d-block" :class="'text-' + balanceText(row.balance)">{{ balanceShort(row.balance) }}</small>
                </td>
                <td class="text-right text-nowrap">
                  <b-button size="sm" variant="outline-secondary" class="mr-1" :title="$t('Ledger_Print_Slip')" @click="printSlip(row)">
                    <i class="i-Printer"></i>
                  </b-button>
                  <b-button v-if="permissions.edit" size="sm" variant="outline-success" class="mr-1" :title="$t('Edit')" @click="editEntry(row)">
                    <i class="i-Edit"></i>
                  </b-button>
                  <b-button v-if="permissions.delete" size="sm" variant="outline-danger" :title="$t('Ledger_Delete_Entry')" @click="removeEntry(row)">
                    <i class="i-Close-Window"></i>
                  </b-button>
                </td>
              </tr>

              <tr v-if="!entries.length">
                <td colspan="7" class="text-center text-muted py-4">{{ $t('Ledger_No_Entries') }}</td>
              </tr>

              <!-- newest entries are on top, so the starting balance is the last line -->
              <tr class="pwg-party__opening">
                <td colspan="5">{{ statement.has_brought_forward ? $t('Ledger_Brought_Forward') : $t('Ledger_Opening_Balance') }}</td>
                <td class="text-right">
                  <span class="font-weight-bold">{{ money(Math.abs(statement.brought_forward)) }}</span>
                  <small class="d-block" :class="'text-' + balanceText(statement.brought_forward)">{{ balanceShort(statement.brought_forward) }}</small>
                </td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>
      </b-card>
    </div>

    <!-- New / edit entry -->
    <b-modal
      id="Ledger_Entry_Modal"
      hide-footer
      no-close-on-backdrop
      :size="isGoods ? 'lg' : 'md'"
      :title="entryTitle"
    >
      <b-form @submit.prevent="saveEntry">
        <b-row>
          <b-col :sm="isGoods ? 4 : 7">
            <b-form-group :label="$t('date') + ' *'">
              <b-form-input type="date" v-model="entry.date" required/>
            </b-form-group>
          </b-col>
          <b-col :sm="isGoods ? 3 : 5">
            <b-form-group :label="$t('Time') + ' *'">
              <b-form-input type="time" v-model="entry.time" required/>
            </b-form-group>
          </b-col>
          <b-col v-if="isGoods" sm="5">
            <b-form-group :label="$t('warehouse')" :description="$t('Ledger_Warehouse_Hint')">
              <v-select
                v-model="entry.warehouse_id"
                @input="warehouseChanged"
                :reduce="option => option.value"
                :clearable="false"
                :placeholder="$t('Choose_Warehouse')"
                :options="warehouses.map(w => ({ label: w.name, value: w.id }))"
              />
            </b-form-group>
          </b-col>
        </b-row>

        <!-- Goods: products from stock or custom items, each with its own price -->
        <template v-if="isGoods">
          <div class="pwg-entry__add">
            <div class="pwg-entry__search">
              <b-form-input
                ref="productSearch"
                v-model="productSearch"
                type="search"
                autocomplete="off"
                :disabled="!entry.warehouse_id"
                :placeholder="$t('Search_Product_by_Code_Name')"
                :aria-label="$t('Search_Product_by_Code_Name')"
                @input="searchProducts"
                @keydown.enter.prevent="pickFirstResult"
                @keydown.esc="closeResults"
              />
              <ul v-if="resultsOpen" class="pwg-entry__results">
                <li v-if="searching" class="pwg-entry__hint">{{ $t('Loading') }}...</li>
                <li
                  v-for="product in productResults"
                  :key="product.id + '-' + (product.product_variant_id || 0)"
                  class="pwg-entry__result"
                  @click="addProduct(product)"
                >
                  <span>
                    <b>{{ product.name }}</b>
                    <small class="text-muted d-block">{{ product.code }}<span v-if="product.category"> &middot; {{ product.category }}</span></small>
                  </span>
                  <span class="text-right">
                    <b>{{ money(product.Net_price) }}</b>
                    <small class="d-block" :class="Number(product.qte_sale) > 0 ? 'text-muted' : 'text-danger'">
                      {{ $t('Ledger_In_Stock') }}: {{ quantity(product.qte_sale) }} {{ product.unitSale }}
                    </small>
                  </span>
                </li>
                <li v-if="!searching && !productResults.length" class="pwg-entry__hint">
                  {{ $t('Ledger_No_Product_Found') }}
                  <a href="#" @click.prevent="addCustomLine(productSearch)">{{ $t('Ledger_Add_As_Custom') }}</a>
                </li>
              </ul>
            </div>
            <b-button variant="outline-primary" @click="addCustomLine('')">
              <i class="i-Add mr-1"></i>{{ $t('Custom_Item') }}
            </b-button>
          </div>

          <div class="table-responsive">
            <table class="table table-sm pwg-entry__lines">
              <thead>
                <tr>
                  <th>{{ $t('Item') }}</th>
                  <th class="pwg-entry__num">{{ $t('Qty') }}</th>
                  <th class="pwg-entry__num">{{ $t('Price') }}</th>
                  <th class="text-right">{{ $t('Amount') }}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(line, index) in entry.items" :key="line.key">
                  <td>
                    <b-form-input
                      v-if="line.is_custom"
                      v-model="line.name"
                      size="sm"
                      maxlength="190"
                      :ref="'line-name-' + line.key"
                      :placeholder="$t('Custom_Item_Name_Placeholder')"
                      :aria-label="$t('Item_Name')"
                    />
                    <template v-else>
                      <span class="font-weight-bold">{{ line.name }}</span>
                      <small class="d-block text-muted">
                        {{ line.code }}
                        <span v-if="line.stock !== null"> &middot; {{ $t('Ledger_In_Stock') }}: {{ quantity(line.stock) }} {{ line.unit }}</span>
                      </small>
                    </template>
                    <small v-if="line.is_custom" class="text-muted">{{ $t('Custom_Item') }}</small>
                  </td>
                  <td class="pwg-entry__num">
                    <b-form-input v-model="line.quantity" type="number" size="sm" min="0" step="any" :aria-label="$t('Qty')"/>
                  </td>
                  <td class="pwg-entry__num">
                    <b-form-input v-model="line.price" type="number" size="sm" min="0" step="any" :aria-label="$t('Price')"/>
                  </td>
                  <td class="text-right align-middle">{{ money(lineTotal(line)) }}</td>
                  <td class="text-right align-middle">
                    <b-button size="sm" variant="outline-danger" :title="$t('Delete.confirmButtonText')" @click="entry.items.splice(index, 1)">
                      <i class="i-Close-Window"></i>
                    </b-button>
                  </td>
                </tr>
                <tr v-if="!entry.items.length">
                  <td colspan="5" class="text-center text-muted py-3">{{ $t('Ledger_Add_Items_Hint') }}</td>
                </tr>
              </tbody>
              <tfoot v-if="entry.items.length">
                <tr>
                  <td colspan="3" class="text-right font-weight-bold">{{ $t('Total_Row') }}</td>
                  <td class="text-right font-weight-bold">{{ currentUser.currency }} {{ money(entryTotal) }}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <b-row v-if="!entry.id">
            <b-col sm="6">
              <b-form-group
                :label="entry.type === 'sale' ? $t('Ledger_Received_Now') : $t('Ledger_Paid_Back_Now')"
                :description="$t('Ledger_Paid_Now_Hint')"
              >
                <b-input-group :prepend="currentUser.currency">
                  <b-form-input v-model="entry.paid_now" type="number" min="0" step="any" placeholder="0.00"/>
                </b-input-group>
              </b-form-group>
            </b-col>
            <b-col sm="6">
              <b-form-group :label="$t('Paid_By')">
                <b-form-select v-model="entry.payment_method" :options="paymentMethods"/>
              </b-form-group>
            </b-col>
          </b-row>
        </template>

        <!-- Money -->
        <b-row v-else>
          <b-col sm="7">
            <b-form-group :label="$t('Amount') + ' *'">
              <b-input-group :prepend="currentUser.currency">
                <b-form-input ref="amount" v-model="entry.amount" type="number" min="0" step="any" required placeholder="0.00"/>
              </b-input-group>
            </b-form-group>
          </b-col>
          <b-col sm="5">
            <b-form-group :label="$t('Paid_By')">
              <b-form-select v-model="entry.payment_method" :options="paymentMethods"/>
            </b-form-group>
          </b-col>
        </b-row>

        <b-form-group :label="$t('Note')">
          <b-form-input v-model="entry.notes" maxlength="2000" :placeholder="$t('Ledger_Note_Placeholder')"/>
        </b-form-group>

        <div class="pwg-entry__after">
          <span>{{ $t('Ledger_Balance_After') }}</span>
          <b :class="'text-' + balanceText(balanceAfter)">
            {{ currentUser.currency }} {{ money(Math.abs(balanceAfter)) }}
            <small>{{ balanceShort(balanceAfter) }}</small>
          </b>
        </div>

        <div class="text-right mt-3">
          <b-button variant="outline-secondary" class="mr-1" @click="$bvModal.hide('Ledger_Entry_Modal')">{{ $t('Cancel') }}</b-button>
          <b-button type="submit" variant="primary" :disabled="saving">
            {{ entry.id ? $t('Ledger_Save_Changes') : $t('Ledger_Save_Entry') }}
          </b-button>
        </div>
      </b-form>
    </b-modal>

    <ledger-party-modal ref="partyModal" :currency="currentUser.currency" @saved="load"/>

    <!-- Printed statement (oldest first, like a bank statement) -->
    <div class="d-none">
      <print-sheet ref="statementSheet" :title="$t('Ledger_Statement')" :subtitle="periodText" :company="company || {}">
        <table>
          <tbody>
            <tr>
              <td class="strong">{{ party.name }}<span v-if="party.shop_name" class="muted"> ({{ party.shop_name }})</span></td>
              <td>{{ party.phone }}</td>
              <td>{{ party.address }}</td>
            </tr>
          </tbody>
        </table>

        <div class="pwg-report__boxes">
          <div class="pwg-report__box" v-for="box in periodBoxes" :key="box.key">
            <span>{{ box.label }}</span>
            <b>{{ money(box.value) }}</b>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>{{ $t('Ledger_Date_Time') }}</th>
              <th>{{ $t('Reference') }}</th>
              <th>{{ $t('Entry') }}</th>
              <th class="num">{{ $t('Ledger_You_Gave') }}</th>
              <th class="num">{{ $t('Ledger_You_Got') }}</th>
              <th class="num">{{ $t('Balance') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="5" class="strong">{{ statement.has_brought_forward ? $t('Ledger_Brought_Forward') : $t('Ledger_Opening_Balance') }}</td>
              <td class="num strong">{{ signedMoney(statement.brought_forward) }}</td>
            </tr>
            <tr v-for="row in oldestFirst" :key="row.id">
              <td>{{ row.date_display }}<br><span class="muted small">{{ row.time_display }}</span></td>
              <td>{{ row.Ref }}</td>
              <td>
                <span class="strong">{{ typeLabel(row.type) }}</span>
                <span v-if="row.payment_method && !row.items.length" class="muted"> ({{ row.payment_method }})</span>
                <div v-for="item in row.items" :key="item.id" class="small">
                  {{ item.name }} &times; {{ quantity(item.quantity) }} @ {{ money(item.price) }} = {{ money(item.total) }}
                </div>
                <div v-if="row.notes" class="small muted">{{ row.notes }}</div>
              </td>
              <td class="num">{{ row.debit ? money(row.debit) : '' }}</td>
              <td class="num">{{ row.credit ? money(row.credit) : '' }}</td>
              <td class="num strong">{{ signedMoney(row.balance) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3">{{ $t('Ledger_Closing_Balance') }}</td>
              <td class="num">{{ money(periodDebit) }}</td>
              <td class="num">{{ money(periodCredit) }}</td>
              <td class="num">{{ signedMoney(closingBalance) }}</td>
            </tr>
          </tfoot>
        </table>
        <div class="strong">{{ balanceLabel(closingBalance) }}: {{ currentUser.currency }} {{ money(Math.abs(closingBalance)) }}</div>
        <div class="muted small">{{ $t('Ledger_Balance_Sign_Note') }}</div>
      </print-sheet>
    </div>

    <!-- Printed slip of one entry -->
    <div class="d-none">
      <print-sheet ref="slipSheet" :title="slip ? typeLabel(slip.type) : ''" :subtitle="slip ? slip.Ref : ''" :company="company || {}">
        <template v-if="slip">
          <table>
            <tbody>
              <tr>
                <td class="muted">{{ $t('Name') }}</td>
                <td class="strong">{{ party.name }}<span v-if="party.shop_name" class="muted"> ({{ party.shop_name }})</span></td>
                <td class="muted">{{ $t('date') }}</td>
                <td>{{ slip.date_display }} {{ slip.time_display }}</td>
              </tr>
              <tr>
                <td class="muted">{{ $t('Phone') }}</td>
                <td>{{ party.phone }}</td>
                <td class="muted">{{ $t('Reference') }}</td>
                <td>{{ slip.Ref }}</td>
              </tr>
            </tbody>
          </table>

          <table v-if="slip.items.length">
            <thead>
              <tr>
                <th>#</th>
                <th>{{ $t('Item') }}</th>
                <th class="num">{{ $t('Qty') }}</th>
                <th class="num">{{ $t('Price') }}</th>
                <th class="num">{{ $t('Amount') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in slip.items" :key="item.id">
                <td>{{ index + 1 }}</td>
                <td>{{ item.name }}</td>
                <td class="num">{{ quantity(item.quantity) }}</td>
                <td class="num">{{ money(item.price) }}</td>
                <td class="num">{{ money(item.total) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td colspan="4" class="num">{{ $t('Total_Row') }}</td>
                <td class="num">{{ currentUser.currency }} {{ money(slip.amount) }}</td>
              </tr>
            </tfoot>
          </table>

          <table v-else>
            <tbody>
              <tr>
                <td class="strong">{{ typeLabel(slip.type) }}<span v-if="slip.payment_method" class="muted"> ({{ slip.payment_method }})</span></td>
                <td class="num strong">{{ currentUser.currency }} {{ money(slip.amount) }}</td>
              </tr>
            </tbody>
          </table>

          <div v-if="slip.notes" class="muted">{{ $t('Note') }}: {{ slip.notes }}</div>
          <div v-if="slip.balance !== null" class="strong">
            {{ $t('Ledger_Balance_After') }}: {{ currentUser.currency }} {{ money(Math.abs(slip.balance)) }}
            ({{ balanceLabel(slip.balance) }})
          </div>

          <div class="pwg-report__sign">
            <span>{{ $t('Ledger_Signature_Shop') }}</span>
            <span>{{ $t('Ledger_Signature_Party') }}</span>
          </div>
        </template>
      </print-sheet>
    </div>
  </div>
</template>

<script>
import NProgress from "nprogress";
import { mapGetters } from "vuex";
import PrintSheet from "./../../../../components/PrintSheet";
import LedgerPartyModal from "./../../../../components/LedgerPartyModal";
import "./../../../../assets/styles/css/pwg-pages.css";
import { money, quantity, ymd, hm, prettyDate, firstError } from "./../../../../utils/format";

const GOODS = ["sale", "return"];
// +1: the party owes more after this entry, -1: owes less
const SIGN = { sale: 1, payment_out: 1, return: -1, payment_in: -1 };

let lineKey = 0;

export default {
  metaInfo: {
    title: "Ledger"
  },
  components: { PrintSheet, LedgerPartyModal },
  data() {
    return {
      isLoading: true,
      saving: false,
      party: {},
      statement: { entries: [], brought_forward: 0, has_brought_forward: false, period: {} },
      from: "",
      to: "",
      warehouses: [],
      defaultWarehouse: "",
      permissions: { add: false, edit: false, delete: false },
      company: {},
      paymentMethods: ["Cash", "Bank Transfer", "EasyPaisa", "JazzCash", "Cheque", "Other"],

      entry: this.blankEntry("sale"),
      originalSigned: 0,

      productSearch: "",
      productResults: [],
      searching: false,
      resultsOpen: false,
      searchTimer: null,
      searchToken: 0,

      slip: null
    };
  },

  computed: {
    ...mapGetters(["currentUser"]),

    entries() {
      return this.statement.entries || [];
    },
    oldestFirst() {
      return this.entries.slice().reverse();
    },
    isGoods() {
      return GOODS.indexOf(this.entry.type) > -1;
    },
    entryTitle() {
      const label = this.typeLabel(this.entry.type);
      return (this.entry.id ? this.$t("Edit") + ": " : "") + label + " — " + (this.party.name || "");
    },
    entryTotal() {
      return this.entry.items.reduce((total, line) => total + this.lineTotal(line), 0);
    },
    /** What the party's balance becomes once this entry is saved. */
    balanceAfter() {
      const amount = this.isGoods ? this.entryTotal : Number(this.entry.amount) || 0;
      let balance = (Number(this.party.balance) || 0) - this.originalSigned + SIGN[this.entry.type] * amount;

      // money handed over together with the goods moves the balance the other way
      if (this.isGoods && !this.entry.id) {
        balance -= SIGN[this.entry.type] * (Number(this.entry.paid_now) || 0);
      }
      return Math.round(balance * 100) / 100;
    },

    boxes() {
      const p = this.party;
      return [
        { key: "opening", label: this.$t("Ledger_Opening_Balance"), value: p.opening_signed },
        { key: "given", label: this.$t("Ledger_Goods_Given"), value: p.total_given },
        { key: "returned", label: this.$t("Ledger_Goods_Returned"), value: p.total_returned },
        { key: "received", label: this.$t("Ledger_Money_Received"), value: p.total_received },
        { key: "paid", label: this.$t("Ledger_Money_Given"), value: p.total_paid }
      ];
    },

    // ---- printed statement
    period() {
      return this.statement.period || {};
    },
    periodDebit() {
      return (this.period.sale || 0) + (this.period.payment_out || 0);
    },
    periodCredit() {
      return (this.period.return || 0) + (this.period.payment_in || 0);
    },
    closingBalance() {
      return this.entries.length ? this.entries[0].balance : this.statement.brought_forward;
    },
    periodBoxes() {
      return [
        {
          key: "start",
          label: this.statement.has_brought_forward ? this.$t("Ledger_Brought_Forward") : this.$t("Ledger_Opening_Balance"),
          value: this.statement.brought_forward
        },
        { key: "given", label: this.$t("Ledger_Goods_Given"), value: this.period.sale },
        { key: "returned", label: this.$t("Ledger_Goods_Returned"), value: this.period.return },
        { key: "received", label: this.$t("Ledger_Money_Received"), value: this.period.payment_in },
        { key: "paid", label: this.$t("Ledger_Money_Given"), value: this.period.payment_out },
        { key: "closing", label: this.$t("Ledger_Closing_Balance"), value: this.closingBalance }
      ];
    },
    periodText() {
      if (this.from && this.to) return prettyDate(this.from) + " - " + prettyDate(this.to);
      if (this.from) return this.$t("From_Date") + " " + prettyDate(this.from);
      if (this.to) return this.$t("To_Date") + " " + prettyDate(this.to);
      return this.$t("Ledger_All_Dates");
    }
  },

  watch: {
    "$route.params.id"() {
      this.from = "";
      this.to = "";
      this.isLoading = true;
      this.load();
    }
  },

  methods: {
    money,
    quantity,

    blankEntry(type) {
      const now = new Date();
      return {
        id: null,
        type: type,
        date: ymd(now),
        time: hm(now),
        warehouse_id: this ? this.defaultWarehouse || "" : "",
        payment_method: "Cash",
        notes: "",
        amount: "",
        paid_now: "",
        items: []
      };
    },

    // ---------------- labels ----------------
    typeLabel(type) {
      return (
        {
          sale: this.$t("Ledger_Goods_Given"),
          return: this.$t("Ledger_Goods_Returned"),
          payment_in: this.$t("Ledger_Money_Received"),
          payment_out: this.$t("Ledger_Money_Given")
        }[type] || type
      );
    },
    typeVariant(type) {
      return { sale: "primary", return: "warning", payment_in: "success", payment_out: "info" }[type] || "secondary";
    },
    balanceTone(balance) {
      if (balance > 0) return "due";
      if (balance < 0) return "credit";
      return "clear";
    },
    balanceText(balance) {
      if (balance > 0) return "danger";
      if (balance < 0) return "success";
      return "muted";
    },
    balanceLabel(balance) {
      if (balance > 0) return this.$t("Ledger_Party_Owes_You");
      if (balance < 0) return this.$t("Ledger_You_Owe_Party");
      return this.$t("Settled");
    },
    balanceShort(balance) {
      if (balance > 0) return this.$t("Ledger_They_Owe");
      if (balance < 0) return this.$t("Ledger_You_Owe");
      return this.$t("Settled");
    },
    /** Printed balances: plain number when the party owes, minus sign when the shop owes. */
    signedMoney(value) {
      return (value < 0 ? "-" : "") + money(Math.abs(value || 0));
    },
    lineTotal(line) {
      return Math.round((Number(line.quantity) || 0) * (Number(line.price) || 0) * 100) / 100;
    },
    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, { title: title, variant: variant, solid: true });
    },

    // ---------------- data ----------------
    load() {
      NProgress.start();
      NProgress.set(0.1);

      return axios
        .get("ledger/parties/" + this.$route.params.id, {
          params: { from: this.from || undefined, to: this.to || undefined }
        })
        .then(response => {
          this.party = response.data.party;
          this.statement = response.data;
        })
        .catch(() => {})
        .then(() => {
          NProgress.done();
          this.isLoading = false;
        });
    },
    clearDates() {
      this.from = "";
      this.to = "";
      this.load();
    },

    // ---------------- entry form ----------------
    newEntry(type) {
      this.entry = this.blankEntry(type);
      this.originalSigned = 0;
      this.openEntryModal();
    },

    editEntry(row) {
      const parts = String(row.date).split(" ");
      this.entry = {
        id: row.id,
        type: row.type,
        date: parts[0],
        time: (parts[1] || "00:00").slice(0, 5),
        warehouse_id: row.warehouse_id || this.defaultWarehouse || "",
        payment_method: row.payment_method || "Cash",
        notes: row.notes || "",
        amount: row.amount,
        paid_now: "",
        items: row.items.map(item => ({
          key: ++lineKey,
          product_id: item.product_id,
          product_variant_id: item.product_variant_id,
          is_custom: item.is_custom,
          name: item.name,
          code: "",
          stock: null,
          unit: "",
          quantity: item.quantity,
          price: item.price
        }))
      };
      this.originalSigned = SIGN[row.type] * (Number(row.amount) || 0);
      this.openEntryModal();
    },

    openEntryModal() {
      this.productSearch = "";
      this.closeResults();
      this.$bvModal.show("Ledger_Entry_Modal");

      // cursor goes where typing starts: product search for goods, amount for money
      setTimeout(() => {
        const input = this.isGoods ? this.$refs.productSearch : this.$refs.amount;
        if (input && input.focus) input.focus();
      }, 350);
    },

    warehouseChanged() {
      // stock figures belong to the warehouse they were looked up in
      this.entry.items.forEach(line => {
        line.stock = null;
      });
      this.productResults = [];
      if (this.productSearch.trim()) this.searchProducts();
    },

    searchProducts() {
      clearTimeout(this.searchTimer);
      const text = this.productSearch.trim();

      if (!text || !this.entry.warehouse_id) {
        this.closeResults();
        return;
      }

      this.resultsOpen = true;
      this.searching = true;
      const token = ++this.searchToken;

      this.searchTimer = setTimeout(() => {
        axios
          .get("get_Products_by_warehouse/" + this.entry.warehouse_id, {
            params: { stock: 0, product_service: 0, with_pagination: 1, limit: 12, search: text }
          })
          .then(response => {
            if (token !== this.searchToken) return; // an older search answered late
            this.productResults = response.data.products || [];
            this.searching = false;
          })
          .catch(() => {
            if (token !== this.searchToken) return;
            this.productResults = [];
            this.searching = false;
          });
      }, 250);
    },
    closeResults() {
      clearTimeout(this.searchTimer);
      this.searchToken++;
      this.resultsOpen = false;
      this.searching = false;
      this.productResults = [];
    },
    pickFirstResult() {
      if (!this.searching && this.productResults.length) this.addProduct(this.productResults[0]);
    },

    addProduct(product) {
      const existing = this.entry.items.find(
        line =>
          !line.is_custom &&
          line.product_id === product.id &&
          (line.product_variant_id || null) === (product.product_variant_id || null)
      );

      if (existing) {
        existing.quantity = (Number(existing.quantity) || 0) + 1;
        existing.stock = product.qte_sale;
      } else {
        this.entry.items.push({
          key: ++lineKey,
          product_id: product.id,
          product_variant_id: product.product_variant_id || null,
          is_custom: false,
          name: product.name,
          code: product.code,
          stock: product.qte_sale,
          unit: product.unitSale,
          quantity: 1,
          price: Math.round((Number(product.Net_price) || 0) * 100) / 100
        });
      }

      this.productSearch = "";
      this.closeResults();
      if (this.$refs.productSearch) this.$refs.productSearch.focus();
    },

    addCustomLine(name) {
      const line = {
        key: ++lineKey,
        product_id: null,
        product_variant_id: null,
        is_custom: true,
        name: (name || "").trim(),
        code: "",
        stock: null,
        unit: "",
        quantity: 1,
        price: ""
      };
      this.entry.items.push(line);
      this.productSearch = "";
      this.closeResults();

      this.$nextTick(() => {
        const input = this.$refs["line-name-" + line.key];
        const element = Array.isArray(input) ? input[0] : input;
        if (element && element.focus) element.focus();
      });
    },

    /** Returns the text of the first problem, or '' when the entry can be saved. */
    entryProblem() {
      if (!this.entry.date || !this.entry.time) return this.$t("Ledger_Need_Date_Time");

      if (!this.isGoods) {
        return Number(this.entry.amount) > 0 ? "" : this.$t("Ledger_Need_Amount");
      }

      if (!this.entry.items.length) return this.$t("Ledger_Add_Items_Hint");

      for (let index = 0; index < this.entry.items.length; index++) {
        const line = this.entry.items[index];
        const label = line.name || this.$t("Item") + " " + (index + 1);
        if (line.is_custom && !String(line.name).trim()) return this.$t("Ledger_Need_Item_Name");
        if (!(Number(line.quantity) > 0)) return label + ": " + this.$t("Ledger_Need_Quantity");
        if (line.price === "" || line.price === null || Number(line.price) < 0) return label + ": " + this.$t("Ledger_Need_Price");
      }

      if (this.entry.items.some(line => !line.is_custom) && !this.entry.warehouse_id) {
        return this.$t("Ledger_Need_Warehouse");
      }
      return "";
    },

    saveEntry() {
      if (this.saving) return;

      const problem = this.entryProblem();
      if (problem) {
        this.makeToast("warning", problem, this.$t("Ledger_Check_Entry"));
        return;
      }

      const data = {
        ledger_party_id: this.party.id,
        type: this.entry.type,
        date: this.entry.date + " " + this.entry.time + ":00",
        warehouse_id: this.isGoods ? this.entry.warehouse_id || null : null,
        payment_method: this.entry.payment_method,
        notes: this.entry.notes
      };

      if (this.isGoods) {
        data.items = this.entry.items.map(line => ({
          product_id: line.product_id,
          product_variant_id: line.product_variant_id,
          name: String(line.name).trim(),
          quantity: Number(line.quantity),
          price: Number(line.price)
        }));
        if (!this.entry.id) data.paid_now = Number(this.entry.paid_now) || 0;
      } else {
        data.amount = Number(this.entry.amount);
      }

      this.saving = true;
      NProgress.start();

      const request = this.entry.id
        ? axios.put("ledger/transactions/" + this.entry.id, data)
        : axios.post("ledger/transactions", data);

      request
        .then(() => {
          this.$bvModal.hide("Ledger_Entry_Modal");
          this.makeToast("success", this.entry.id ? this.$t("Ledger_Entry_Updated") : this.$t("Ledger_Entry_Saved"), this.$t("Success"));
          this.saving = false;
          this.load();
        })
        .catch(error => {
          NProgress.done();
          this.saving = false;
          this.makeToast("danger", firstError(error, this.$t("InvalidData")), this.$t("Failed"));
        });
    },

    removeEntry(row) {
      this.$swal({
        title: this.$t("Delete.Title"),
        text: row.items.length ? this.$t("Ledger_Delete_Goods_Text") : this.$t("Ledger_Delete_Entry_Text"),
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        cancelButtonText: this.$t("Delete.cancelButtonText"),
        confirmButtonText: this.$t("Delete.confirmButtonText")
      }).then(result => {
        if (!result.value) return;

        NProgress.start();
        axios
          .delete("ledger/transactions/" + row.id)
          .then(() => {
            this.makeToast("success", this.$t("Ledger_Entry_Deleted"), this.$t("Success"));
            this.load();
          })
          .catch(error => {
            NProgress.done();
            this.makeToast("danger", firstError(error, this.$t("Delete.Therewassomethingwronge")), this.$t("Failed"));
          });
      });
    },

    // ---------------- printing ----------------
    printStatement() {
      this.$refs.statementSheet.print({ paper: "A4" });
    },
    printSlip(row) {
      this.slip = row;
      this.$nextTick(() => this.$refs.slipSheet.print({ paper: "A5" }));
    }
  },

  created() {
    axios
      .get("ledger/bootstrap")
      .then(response => {
        this.warehouses = response.data.warehouses || [];
        this.defaultWarehouse = response.data.defaultWarehouse || "";
        this.permissions = response.data.permissions || this.permissions;
        this.company = response.data.company || {};
      })
      .catch(() => {});

    this.load();
  },

  beforeDestroy() {
    clearTimeout(this.searchTimer);
  }
};
</script>

<style>
.pwg-party__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.pwg-party__balance {
  min-width: 220px;
  padding: 12px 18px;
  border-radius: 12px;
  text-align: right;
  background: #f4f5f8;
  color: #4a4f5c;
}
.pwg-party__balance span {
  display: block;
  font-size: 12px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.pwg-party__balance b {
  font-size: 26px;
  line-height: 1.2;
}
.pwg-party__balance--due {
  background: #fdeeee;
  color: #b3261e;
}
.pwg-party__balance--credit {
  background: #e9f7ef;
  color: #17713c;
}
.pwg-party__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #eceef3;
}
.pwg-party__spacer {
  flex: 1 1 auto;
}
.pwg-party__totals {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}
.pwg-party__total {
  padding: 10px 14px;
  border: 1px solid #e6e8ef;
  border-radius: 10px;
  background: #fff;
}
.pwg-party__total span {
  display: block;
  font-size: 11px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #70657b;
}
.pwg-party__total b {
  font-size: 17px;
  font-variant-numeric: tabular-nums;
}
.pwg-party__date {
  width: 150px;
}
.pwg-party__table td.pwg-party__details {
  white-space: normal;
  min-width: 240px;
}
.pwg-party__item {
  font-size: 13px;
}
.pwg-party__opening td {
  background: #f8f8fb;
  font-weight: 600;
}
.pwg-entry__add {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
}
.pwg-entry__search {
  position: relative;
  flex: 1 1 auto;
}
.pwg-entry__results {
  position: absolute;
  z-index: 20;
  top: 100%;
  left: 0;
  right: 0;
  max-height: 300px;
  margin: 2px 0 0;
  padding: 4px 0;
  overflow-y: auto;
  list-style: none;
  background: #fff;
  border: 1px solid #d9cfe8;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(40, 20, 70, 0.14);
}
.pwg-entry__result {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 12px;
  cursor: pointer;
}
.pwg-entry__result:hover {
  background: #f4eefb;
}
.pwg-entry__hint {
  padding: 8px 12px;
  color: #70657b;
}
.pwg-entry__lines th {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #5d5f6d;
  border-top: 0;
}
.pwg-entry__num {
  width: 120px;
}
.pwg-entry__after {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  border-radius: 8px;
  background: #f8f8fb;
}
.pwg-entry__after b {
  font-size: 17px;
}
.pwg-entry__after small {
  font-weight: 400;
}
</style>
