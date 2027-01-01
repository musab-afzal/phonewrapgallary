<template>
  <div class="product-pick-list">
    <div class="product-pick-list__bar">
      <h6 class="m-0 product-pick-list__title">
        {{$t('All_Products_List')}}
        <span class="badge badge-pill badge-primary ml-1">{{rows.length}}</span>
      </h6>
      <input
        type="search"
        class="form-control product-pick-list__search"
        v-model="search"
        @input="page = 1"
        @keydown.enter.prevent
        :placeholder="$t('Search_Product_Name_Code_Category')"
        :aria-label="$t('Search_Product_Name_Code_Category')"
      >
      <select class="form-control product-pick-list__category" v-model="category" @change="page = 1" :aria-label="$t('Categorie')">
        <option value="">{{$t('All_Category')}}</option>
        <option v-for="name in categories" :key="name" :value="name">{{name}}</option>
      </select>
    </div>

    <div class="table-responsive">
      <table class="table table-sm table-hover mb-0">
        <thead>
          <tr>
            <th>{{$t('CodeProduct')}}</th>
            <th>{{$t('ProductName')}}</th>
            <th>{{$t('Categorie')}}</th>
            <th class="text-right">{{$t('CurrentStock')}}</th>
            <th class="text-right">{{$t('Action')}}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="5" class="text-center text-muted py-3">{{$t('Loading')}}...</td>
          </tr>
          <tr v-else-if="!rows.length">
            <td colspan="5" class="text-center text-muted py-3">{{$t('NodataAvailable')}}</td>
          </tr>
          <template v-else>
            <tr
              v-for="product in pageRows"
              :key="product.id + '-' + (product.product_variant_id || 0)"
              :class="{ 'is-taken': isTaken(product) }"
              @click="pick(product)"
            >
              <td>{{product.code}}</td>
              <td>{{product.name}}</td>
              <td class="text-muted">{{product.category || '-'}}</td>
              <td class="text-right">{{product.qte}}</td>
              <td class="text-right">
                <span v-if="isTaken(product)" class="badge badge-success">{{$t('Added_To_List')}}</span>
                <button v-else type="button" class="btn btn-primary btn-sm" @click.stop="pick(product)">
                  <i class="i-Add"></i> {{$t('Add_To_List')}}
                </button>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <b-pagination
      v-if="rows.length > perPage"
      v-model="page"
      :total-rows="rows.length"
      :per-page="perPage"
      size="sm"
      align="center"
      class="mt-3 mb-0"
    ></b-pagination>
  </div>
</template>

<script>
/**
 * Table of all products of a warehouse with a search bar. The parent keeps the selected
 * products; "taken" holds their codes so they are not offered twice.
 */
export default {
  props: {
    products: { type: Array, default: () => [] },
    taken: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    perPage: { type: Number, default: 10 }
  },
  data() {
    return { search: "", category: "", page: 1 };
  },
  computed: {
    categories() {
      return [...new Set(this.products.map(product => product.category).filter(Boolean))].sort();
    },
    rows() {
      const words = this.search.toLowerCase().split(/\s+/).filter(Boolean);
      return this.products.filter(product => {
        if (this.category && product.category !== this.category) {
          return false;
        }
        const text = [product.code, product.name, product.category].join(" ").toLowerCase();
        return words.every(word => text.includes(word));
      });
    },
    pageRows() {
      return this.rows.slice((this.page - 1) * this.perPage, this.page * this.perPage);
    }
  },
  watch: {
    // another warehouse was chosen
    products() {
      this.page = 1;
      if (this.category && !this.categories.includes(this.category)) {
        this.category = "";
      }
    }
  },
  methods: {
    isTaken(product) {
      return this.taken.includes(product.code);
    },
    pick(product) {
      if (!this.isTaken(product)) {
        this.$emit("pick", product);
      }
    }
  }
};
</script>

<style>
.product-pick-list {
  border: 1px solid #e4e7ee;
  border-radius: 10px;
  padding: 14px;
  background: #fafbfd;
}
.product-pick-list__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.product-pick-list__title {
  flex: 1 1 200px;
}
.product-pick-list__search {
  flex: 1 1 240px;
  max-width: 380px;
}
.product-pick-list__category {
  flex: 0 1 200px;
}
.product-pick-list table {
  background: #fff;
}
.product-pick-list tbody tr {
  cursor: pointer;
}
.product-pick-list tbody tr.is-taken {
  cursor: default;
  opacity: 0.65;
}
.product-pick-list th,
.product-pick-list td {
  vertical-align: middle;
}
</style>
