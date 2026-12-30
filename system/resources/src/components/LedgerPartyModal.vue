<template>
  <!-- Add / edit a ledger party. Parent calls open(party | null) and listens for @saved. -->
  <b-modal :id="modalId" hide-footer :title="form.id ? $t('Ledger_Edit_Party') : $t('Ledger_Add_Party')">
    <b-form @submit.prevent="save">
      <b-form-group :label="$t('Name') + ' *'">
        <b-form-input v-model="form.name" required maxlength="190" :placeholder="$t('Ledger_Party_Name_Placeholder')"/>
      </b-form-group>
      <b-row>
        <b-col sm="6">
          <b-form-group :label="$t('Phone')">
            <b-form-input v-model="form.phone" maxlength="60" inputmode="tel"/>
          </b-form-group>
        </b-col>
        <b-col sm="6">
          <b-form-group :label="$t('Shop_Name')">
            <b-form-input v-model="form.shop_name" maxlength="190"/>
          </b-form-group>
        </b-col>
      </b-row>
      <b-form-group :label="$t('Adress')">
        <b-form-input v-model="form.address" maxlength="1000"/>
      </b-form-group>

      <b-form-group :label="$t('Ledger_Opening_Balance')" :description="$t('Ledger_Opening_Balance_Hint')">
        <b-input-group :prepend="currency">
          <b-form-input v-model="form.opening_balance" type="number" step="0.01" min="0" placeholder="0.00"/>
        </b-input-group>
        <b-form-radio-group v-model="form.opening_type" class="mt-2">
          <b-form-radio value="receivable">{{ $t('Ledger_They_Owe') }}</b-form-radio>
          <b-form-radio value="payable">{{ $t('Ledger_You_Owe') }}</b-form-radio>
        </b-form-radio-group>
      </b-form-group>

      <b-form-group :label="$t('Note')">
        <b-form-textarea v-model="form.notes" rows="2" maxlength="2000"/>
      </b-form-group>

      <div class="text-right">
        <b-button variant="outline-secondary" class="mr-1" @click="$bvModal.hide(modalId)">{{ $t('Cancel') }}</b-button>
        <b-button type="submit" variant="primary" :disabled="saving">
          {{ form.id ? $t('Ledger_Save_Changes') : $t('Ledger_Add_Party') }}
        </b-button>
      </div>
    </b-form>
  </b-modal>
</template>

<script>
import NProgress from "nprogress";
import { firstError } from "./../utils/format";

function emptyForm() {
  return { id: null, name: "", phone: "", shop_name: "", address: "", notes: "", opening_balance: "", opening_type: "receivable" };
}

export default {
  name: "ledger-party-modal",
  props: {
    currency: { type: String, default: "" }
  },
  data() {
    return {
      modalId: "Ledger_Party_Modal",
      saving: false,
      form: emptyForm()
    };
  },
  methods: {
    open(party) {
      this.form = party
        ? {
            id: party.id,
            name: party.name,
            phone: party.phone || "",
            shop_name: party.shop_name || "",
            address: party.address || "",
            notes: party.notes || "",
            opening_balance: party.opening_balance || "",
            opening_type: party.opening_type || "receivable"
          }
        : emptyForm();
      this.$bvModal.show(this.modalId);
    },

    save() {
      if (this.saving || !this.form.name.trim()) return;

      this.saving = true;
      NProgress.start();

      const isNew = !this.form.id;
      const data = Object.assign({}, this.form, { opening_balance: this.form.opening_balance || 0 });
      const request = isNew ? axios.post("ledger/parties", data) : axios.put("ledger/parties/" + this.form.id, data);

      request
        .then(response => {
          this.$bvModal.hide(this.modalId);
          this.$root.$bvToast.toast(isNew ? this.$t("Ledger_Party_Added") : this.$t("Ledger_Party_Updated"), {
            title: this.$t("Success"),
            variant: "success",
            solid: true
          });
          this.$emit("saved", isNew ? response.data.party : { id: this.form.id }, isNew);
        })
        .catch(error => {
          this.$root.$bvToast.toast(firstError(error, this.$t("InvalidData")), {
            title: this.$t("Failed"),
            variant: "danger",
            solid: true
          });
        })
        .then(() => {
          NProgress.done();
          this.saving = false;
        });
    }
  }
};
</script>
