<template>
  <div class="main-content pwg-ledger">
    <breadcumb :page="$t('Ledger_Parties')" :folder="$t('Ledger')"/>
    <div v-if="isLoading" class="loading_page spinner spinner-primary mr-3"></div>

    <div v-else>
      <!-- Who owes whom -->
      <b-row>
        <b-col md="4" sm="6" cols="12">
          <div class="pwg-daily__box pwg-daily__box--bad mb-3">
            <span>{{ $t('Ledger_You_Will_Get') }}</span>
            <b>{{ currentUser.currency }} {{ money(summary.receivable) }}</b>
            <small>{{ $t('Ledger_You_Will_Get_Hint') }}</small>
          </div>
        </b-col>
        <b-col md="4" sm="6" cols="12">
          <div class="pwg-daily__box pwg-daily__box--good mb-3">
            <span>{{ $t('Ledger_You_Will_Give') }}</span>
            <b>{{ currentUser.currency }} {{ money(summary.payable) }}</b>
            <small>{{ $t('Ledger_You_Will_Give_Hint') }}</small>
          </div>
        </b-col>
        <b-col md="4" sm="12" cols="12">
          <div class="pwg-daily__box pwg-daily__box--primary mb-3">
            <span>{{ $t('Ledger_Net_Balance') }}</span>
            <b>{{ currentUser.currency }} {{ money(Math.abs(summary.net || 0)) }}</b>
            <small>{{ summary.parties || 0 }} {{ $t('Ledger_Parties') }}</small>
          </div>
        </b-col>
      </b-row>

      <b-card no-body class="mb-4">
        <div class="pwg-daily__bar">
          <div class="pwg-ledger__tools">
            <b-form-input
              v-model="search"
              type="search"
              class="pwg-ledger__search"
              :placeholder="$t('Ledger_Search_Party')"
              :aria-label="$t('Ledger_Search_Party')"
            />
            <b-button-group size="sm">
              <b-button
                v-for="option in balanceFilters"
                :key="option.value"
                :variant="balanceFilter === option.value ? 'primary' : 'outline-primary'"
                @click="balanceFilter = option.value"
              >{{ option.label }}</b-button>
            </b-button-group>
          </div>
          <div>
            <b-button size="sm" variant="outline-secondary" class="mr-1" :disabled="!rows.length" @click="print">
              <i class="i-Printer mr-1"></i>{{ $t('print') }}
            </b-button>
            <b-button v-if="permissions.add" size="sm" variant="primary" @click="newParty">
              <i class="i-Add mr-1"></i>{{ $t('Ledger_Add_Party') }}
            </b-button>
          </div>
        </div>

        <div class="table-responsive">
          <table class="table table-hover pwg-daily__table mb-0">
            <thead>
              <tr>
                <th>{{ $t('Name') }}</th>
                <th>{{ $t('Phone') }}</th>
                <th class="text-right">{{ $t('Ledger_Goods_Given') }}</th>
                <th class="text-right">{{ $t('Ledger_Goods_Returned') }}</th>
                <th class="text-right">{{ $t('Ledger_Money_Received') }}</th>
                <th class="text-right">{{ $t('Balance') }}</th>
                <th>{{ $t('Ledger_Last_Entry') }}</th>
                <th class="text-right">{{ $t('Action') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="party in rows"
                :key="party.id"
                class="pwg-daily__row"
                tabindex="0"
                @click="open(party)"
                @keyup.enter="open(party)"
              >
                <td>
                  <span class="font-weight-bold">{{ party.name }}</span>
                  <small v-if="party.shop_name" class="d-block text-muted">{{ party.shop_name }}</small>
                </td>
                <td>{{ party.phone }}</td>
                <td class="text-right">{{ money(party.total_given) }}</td>
                <td class="text-right">{{ cell(party.total_returned) }}</td>
                <td class="text-right">{{ cell(party.total_received) }}</td>
                <td class="text-right">
                  <span class="font-weight-bold" :class="balanceClass(party.balance)">{{ money(Math.abs(party.balance)) }}</span>
                  <small class="d-block" :class="balanceClass(party.balance)">{{ balanceLabel(party.balance) }}</small>
                </td>
                <td>{{ party.last_activity ? prettyDate(party.last_activity) : '' }}</td>
                <td class="text-right" @click.stop>
                  <b-button size="sm" variant="outline-primary" class="mr-1" :title="$t('Ledger_Open')" @click="open(party)">
                    <i class="i-Eye"></i>
                  </b-button>
                  <b-button
                    v-if="permissions.edit"
                    size="sm"
                    variant="outline-success"
                    class="mr-1"
                    :title="$t('Edit')"
                    @click="editParty(party)"
                  >
                    <i class="i-Edit"></i>
                  </b-button>
                  <b-button
                    v-if="permissions.delete"
                    size="sm"
                    variant="outline-danger"
                    :title="$t('Ledger_Delete_Party')"
                    @click="removeParty(party)"
                  >
                    <i class="i-Close-Window"></i>
                  </b-button>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td colspan="8" class="text-center text-muted py-4">
                  {{ parties.length ? $t('Ledger_No_Party_Match') : $t('Ledger_No_Parties') }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </b-card>
    </div>

    <ledger-party-modal ref="partyModal" :currency="currentUser.currency" @saved="partySaved"/>

    <!-- Printed list -->
    <div class="d-none">
      <print-sheet ref="sheet" :title="$t('Ledger')" :subtitle="printSubtitle" :company="company || {}">
        <div class="pwg-report__boxes">
          <div class="pwg-report__box">
            <span>{{ $t('Ledger_You_Will_Get') }}</span>
            <b>{{ currentUser.currency }} {{ money(summary.receivable) }}</b>
          </div>
          <div class="pwg-report__box">
            <span>{{ $t('Ledger_You_Will_Give') }}</span>
            <b>{{ currentUser.currency }} {{ money(summary.payable) }}</b>
          </div>
          <div class="pwg-report__box">
            <span>{{ $t('Ledger_Net_Balance') }}</span>
            <b>{{ currentUser.currency }} {{ money(summary.net) }}</b>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>{{ $t('Name') }}</th>
              <th>{{ $t('Phone') }}</th>
              <th class="num">{{ $t('Ledger_Goods_Given') }}</th>
              <th class="num">{{ $t('Ledger_Goods_Returned') }}</th>
              <th class="num">{{ $t('Ledger_Money_Received') }}</th>
              <th class="num">{{ $t('Ledger_Money_Given') }}</th>
              <th class="num">{{ $t('Balance') }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(party, index) in rows" :key="party.id">
              <td>{{ index + 1 }}</td>
              <td>{{ party.name }}<span v-if="party.shop_name" class="muted"> ({{ party.shop_name }})</span></td>
              <td>{{ party.phone }}</td>
              <td class="num">{{ money(party.total_given) }}</td>
              <td class="num">{{ cell(party.total_returned) }}</td>
              <td class="num">{{ cell(party.total_received) }}</td>
              <td class="num">{{ cell(party.total_paid) }}</td>
              <td class="num strong">{{ money(Math.abs(party.balance)) }}</td>
              <td class="small">{{ balanceLabel(party.balance) }}</td>
            </tr>
          </tbody>
        </table>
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
import { money, prettyDate, firstError } from "./../../../../utils/format";

export default {
  metaInfo: {
    title: "Ledger"
  },
  components: { PrintSheet, LedgerPartyModal },
  data() {
    return {
      isLoading: true,
      parties: [],
      summary: { receivable: 0, payable: 0, net: 0, parties: 0 },
      permissions: { add: false, edit: false, delete: false },
      company: {},
      search: "",
      balanceFilter: "all"
    };
  },

  computed: {
    ...mapGetters(["currentUser"]),

    balanceFilters() {
      return [
        { value: "all", label: this.$t("Ledger_All") },
        { value: "receivable", label: this.$t("Ledger_They_Owe") },
        { value: "payable", label: this.$t("Ledger_You_Owe") }
      ];
    },
    rows() {
      const needle = this.search.trim().toLowerCase();
      return this.parties.filter(party => {
        if (this.balanceFilter === "receivable" && !(party.balance > 0)) return false;
        if (this.balanceFilter === "payable" && !(party.balance < 0)) return false;
        if (!needle) return true;
        return [party.name, party.phone, party.shop_name].some(
          value => value && String(value).toLowerCase().indexOf(needle) > -1
        );
      });
    },
    printSubtitle() {
      const filter = this.balanceFilters.find(option => option.value === this.balanceFilter);
      return this.balanceFilter === "all" ? this.$t("Ledger_Parties") : filter.label;
    }
  },

  methods: {
    money,
    prettyDate,

    cell(value) {
      return Number(value) ? money(value) : "";
    },
    balanceClass(balance) {
      if (balance > 0) return "text-danger";
      if (balance < 0) return "text-success";
      return "text-muted";
    },
    balanceLabel(balance) {
      if (balance > 0) return this.$t("Ledger_They_Owe");
      if (balance < 0) return this.$t("Ledger_You_Owe");
      return this.$t("Settled");
    },
    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, { title: title, variant: variant, solid: true });
    },

    load() {
      NProgress.start();
      NProgress.set(0.1);

      return axios
        .get("ledger/parties")
        .then(response => {
          this.parties = response.data.parties || [];
          this.summary = response.data.summary || this.summary;
        })
        .catch(() => {})
        .then(() => {
          NProgress.done();
          this.isLoading = false;
        });
    },

    open(party) {
      this.$router.push({ name: "ledger_party", params: { id: party.id } });
    },

    newParty() {
      this.$refs.partyModal.open(null);
    },
    editParty(party) {
      this.$refs.partyModal.open(party);
    },
    partySaved(party, isNew) {
      // a new party is opened straight away, ready for its first entry
      if (isNew && party) {
        this.open(party);
        return;
      }
      this.load();
    },

    removeParty(party) {
      this.$swal({
        title: this.$t("Delete.Title"),
        text: this.$t("Ledger_Delete_Party_Text"),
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
          .delete("ledger/parties/" + party.id)
          .then(() => {
            this.makeToast("success", this.$t("Ledger_Party_Deleted"), this.$t("Success"));
            this.load();
          })
          .catch(error => {
            NProgress.done();
            this.makeToast("danger", firstError(error, this.$t("Delete.Therewassomethingwronge")), this.$t("Failed"));
          });
      });
    },

    print() {
      this.$refs.sheet.print({ paper: "A4" });
    }
  },

  created() {
    axios
      .get("ledger/bootstrap")
      .then(response => {
        this.permissions = response.data.permissions || this.permissions;
        this.company = response.data.company || {};
      })
      .catch(() => {});

    this.load();
  }
};
</script>

<style>
.pwg-ledger__search {
  width: 260px;
  max-width: 100%;
}
</style>
