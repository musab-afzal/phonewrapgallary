<template>
  <div class="main-content">
    <breadcumb :page="$t('AddPurchase')" :folder="$t('ListPurchases')"/>
    <div v-if="isLoading" class="loading_page spinner spinner-primary mr-3"></div>

    <validation-observer ref="create_purchase" v-if="!isLoading">
      <b-form @submit.prevent="Submit_Purchase">
        <b-row>
          <b-col lg="12" md="12" sm="12">
            <b-card>
              <b-row>
                 <!-- date  -->
                <b-col lg="4" md="4" sm="12" class="mb-3">
                  <validation-provider
                    name="date"
                    :rules="{ required: true}"
                    v-slot="validationContext"
                  >
                    <b-form-group :label="$t('date') + ' ' + '*'">
                      <b-form-input
                        :state="getValidationState(validationContext)"
                        aria-describedby="date-feedback"
                        type="date"
                        v-model="purchase.date"
                      ></b-form-input>
                      <b-form-invalid-feedback
                        id="date-feedback"
                      >{{ validationContext.errors[0] }}</b-form-invalid-feedback>
                    </b-form-group>
                  </validation-provider>
                </b-col>
                <!-- Supplier -->
                <b-col lg="4" md="4" sm="12" class="mb-3">
                  <validation-provider name="Supplier" :rules="{ required: true}">
                    <b-form-group slot-scope="{ valid, errors }" :label="$t('Supplier') + ' ' + '*'">
                      <v-select
                        :class="{'is-invalid': !!errors.length}"
                        :state="errors[0] ? false : (valid ? true : null)"
                        v-model="purchase.supplier_id"
                        :reduce="label => label.value"
                        :placeholder="$t('Choose_Supplier')"
                        :options="suppliers.map(suppliers => ({label: suppliers.name, value: suppliers.id}))"
                      />
                      <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                    </b-form-group>
                  </validation-provider>
                </b-col>

                <!-- warehouse -->
                <b-col lg="4" md="4" sm="12" class="mb-3">
                  <validation-provider name="warehouse" :rules="{ required: true}">
                    <b-form-group slot-scope="{ valid, errors }" :label="$t('warehouse') + ' ' + '*'">
                      <v-select
                        :class="{'is-invalid': !!errors.length}"
                        :state="errors[0] ? false : (valid ? true : null)"
                        :disabled="details.length > 0"
                        @input="Selected_Warehouse"
                        v-model="purchase.warehouse_id"
                        :reduce="label => label.value"
                        :placeholder="$t('Choose_Warehouse')"
                        :options="warehouses.map(warehouses => ({label: warehouses.name, value: warehouses.id}))"
                      />
                      <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                    </b-form-group>
                  </validation-provider>
                </b-col>

                <!-- Product -->
                <b-col md="12" class="mb-5">
                  <h6>{{$t('ProductName')}}</h6>
                  <div class="purchase-product-search">
                    <div
                      class="purchase-search-control"
                      :class="{'is-focused': focused, 'is-loading': productSearchLoading}"
                    >
                      <i class="fa fa-search purchase-search-icon"></i>
                      <input
                        placeholder="Search products by name, SKU or barcode..."
                        v-model="search_input"
                        @input="search"
                        @focus="handleFocus"
                        @blur="handleBlur"
                        @keydown.down.prevent="moveProductHighlight(1)"
                        @keydown.up.prevent="moveProductHighlight(-1)"
                        @keydown.enter.prevent="selectHighlightedProduct"
                        @keydown.esc.prevent="clearProductSearch"
                        ref="product_autocomplete"
                        class="purchase-search-input"
                        autocomplete="off"
                      />
                      <button
                        v-if="search_input"
                        type="button"
                        class="purchase-search-clear"
                        @mousedown.prevent
                        @click="clearProductSearch"
                        aria-label="Clear product search"
                      >
                        <i class="fa fa-times"></i>
                      </button>
                      <span v-if="productSearchLoading" class="purchase-search-spinner" aria-hidden="true"></span>
                    </div>

                    <div v-if="!purchase.warehouse_id" class="purchase-product-state">
                      {{$t('SelectWarehouse')}}
                    </div>
                    <div v-else class="purchase-product-results" ref="productResults">
                      <div
                        v-if="productSearchLoading && product_filter.length === 0"
                        class="purchase-product-state"
                      >
                        Searching products...
                      </div>
                      <div
                        v-else-if="product_filter.length === 0"
                        class="purchase-product-state"
                      >
                        No products found
                      </div>
                      <button
                        v-else
                        v-for="(product_fil, index) in product_filter"
                        :key="productResultKey(product_fil)"
                        type="button"
                        class="purchase-product-result"
                        :class="{'is-active': index === highlightedProductIndex}"
                        @click="SearchProduct(product_fil)"
                        @focus="highlightedProductIndex = index"
                      >
                        <span class="purchase-product-thumb">
                          <img
                            :src="productImage(product_fil)"
                            :alt="product_fil.name"
                            loading="lazy"
                            decoding="async"
                            @error="setProductImageFallback"
                          >
                        </span>
                        <span class="purchase-product-main">
                          <span class="purchase-product-name" v-html="highlightMatch(product_fil.name)"></span>
                          <span class="purchase-product-code">
                            <span>{{$t('Categorie')}}</span>
                            <strong>{{product_fil.category || '-'}}</strong>
                          </span>
                        </span>
                        <span class="purchase-product-meta">
                          <span>{{currentUser.currency}} {{formatNumber(product_fil.purchase_price || 0, 2)}}</span>
                          <small>{{product_fil.qte_purchase}} {{product_fil.unitPurchase}}</small>
                        </span>
                      </button>
                      <button
                        v-if="productPagination.has_more"
                        type="button"
                        class="purchase-product-load-more"
                        :disabled="productSearchLoading"
                        @mousedown.prevent
                        @click="loadMoreProducts"
                      >
                        Load more products
                      </button>
                    </div>
                  </div>
                </b-col>

                <!-- Bulk picker: tick many products and add them to the purchase in one go -->
                <b-col md="12" class="mb-5" v-if="purchase.warehouse_id">
                  <div class="purchase-picker">
                    <div class="purchase-picker__bar">
                      <div class="purchase-picker__title">
                        <h6 class="m-0">{{$t('Bulk_Select_Products')}}</h6>
                        <small class="text-muted">{{$t('Bulk_Select_Products_Hint')}}</small>
                      </div>
                      <input
                        type="search"
                        class="form-control purchase-picker__search"
                        v-model="picker.search"
                        @input="onPickerSearch"
                        :placeholder="$t('Search_this_table')"
                      >
                      <select class="form-control purchase-picker__category" v-model="picker.category_id" @change="reloadPicker">
                        <option value="">{{$t('All_Category')}}</option>
                        <option v-for="category in picker.categories" :key="category.id" :value="category.id">{{category.name}}</option>
                      </select>
                      <b-button
                        variant="primary"
                        :disabled="pickerSelectedCount === 0"
                        @click="addPickerSelection"
                      >
                        <i class="i-Add mr-1"></i>
                        {{$t('Add_Selected_To_Purchase')}} ({{pickerSelectedCount}})
                      </b-button>
                    </div>

                    <b-row>
                      <b-col lg="6" md="12" v-for="table in pickerTables" :key="table.state" class="mb-3">
                        <div class="purchase-picker__table" :class="'purchase-picker__table--' + table.state">
                          <div class="purchase-picker__head">
                            <div>
                              <strong>{{table.title}}</strong>
                              <span class="badge badge-pill ml-1" :class="table.badge">{{picker[table.state].total}}</span>
                            </div>
                            <small class="text-muted">{{table.hint}}</small>
                          </div>
                          <div class="table-responsive">
                            <table class="table table-sm table-hover mb-0">
                              <thead>
                                <tr>
                                  <th class="purchase-picker__check">
                                    <input
                                      type="checkbox"
                                      :checked="isPickerPageSelected(table.state)"
                                      :disabled="!selectablePickerRows(table.state).length"
                                      @change="togglePickerPage(table.state, $event.target.checked)"
                                      :aria-label="$t('Select_All')"
                                    >
                                  </th>
                                  <th>{{$t('ProductName')}}</th>
                                  <th>{{$t('Categorie')}}</th>
                                  <th class="text-right">{{$t('Current_stock')}}</th>
                                  <th class="text-right">{{$t('Cost')}}</th>
                                  <th class="purchase-picker__qty">{{$t('Qty')}}</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr v-if="picker[table.state].loading">
                                  <td colspan="6" class="text-center text-muted py-3">{{$t('Loading')}}...</td>
                                </tr>
                                <tr v-else-if="!picker[table.state].rows.length">
                                  <td colspan="6" class="text-center text-muted py-3">{{table.empty}}</td>
                                </tr>
                                <tr
                                  v-else
                                  v-for="row in picker[table.state].rows"
                                  :key="row.key"
                                  :class="{'is-picked': !!picker.selected[row.key], 'is-added': isInOrder(row)}"
                                  @click="togglePick(row)"
                                >
                                  <td class="purchase-picker__check">
                                    <input
                                      type="checkbox"
                                      :checked="!!picker.selected[row.key]"
                                      :disabled="isInOrder(row)"
                                      @click.stop
                                      @change="togglePick(row)"
                                    >
                                  </td>
                                  <td>
                                    {{row.name}}
                                    <small v-if="isInOrder(row)" class="d-block text-success">{{$t('Already_In_Purchase')}}</small>
                                  </td>
                                  <td class="text-muted">{{row.category}}</td>
                                  <td class="text-right">{{row.stock}} {{row.unitPurchase}}</td>
                                  <td class="text-right">{{formatNumber(row.Unit_cost || 0, 2)}}</td>
                                  <td class="purchase-picker__qty">
                                    <input
                                      type="number"
                                      min="0"
                                      step="any"
                                      class="form-control form-control-sm"
                                      :value="picker.qty[row.key] === undefined ? 1 : picker.qty[row.key]"
                                      :disabled="isInOrder(row)"
                                      @click.stop
                                      @input="setPickerQty(row, $event.target.value)"
                                      :aria-label="$t('Qty')"
                                    >
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                          <div class="purchase-picker__foot">
                            <b-button
                              size="sm"
                              variant="outline-secondary"
                              :disabled="picker[table.state].page <= 1 || picker[table.state].loading"
                              @click="loadPicker(table.state, picker[table.state].page - 1)"
                            >&laquo;</b-button>
                            <span>{{picker[table.state].page}} / {{picker[table.state].last_page}}</span>
                            <b-button
                              size="sm"
                              variant="outline-secondary"
                              :disabled="picker[table.state].page >= picker[table.state].last_page || picker[table.state].loading"
                              @click="loadPicker(table.state, picker[table.state].page + 1)"
                            >&raquo;</b-button>
                            <select class="form-control form-control-sm purchase-picker__per-page" v-model.number="picker.perPage" @change="reloadPicker">
                              <option :value="10">10</option>
                              <option :value="25">25</option>
                              <option :value="50">50</option>
                              <option :value="100">100</option>
                            </select>
                          </div>
                        </div>
                      </b-col>
                    </b-row>
                  </div>
                </b-col>

                <!-- Order products  -->
                <b-col md="12">
                  <h5>{{$t('order_products')}} *</h5>
                  <div class="table-responsive">
                    <table class="table table-hover">
                      <thead class="bg-gray-300">
                        <tr>
                          <th scope="col">#</th>
                          <th scope="col">{{$t('ProductName')}}</th>
                          <th scope="col">{{$t('Net_Unit_Cost')}}</th>
                          <th scope="col">{{$t('Current_stock')}}</th>
                          <th scope="col">{{$t('Qty')}}</th>
                          <th scope="col">{{$t('Discount')}}</th>
                          <th scope="col">{{$t('Tax')}}</th>
                          <th scope="col">{{$t('SubTotal')}}</th>
                          <th scope="col" class="text-center">
                            <i class="fa fa-trash"></i>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-if="details.length <=0">
                          <td colspan="9">{{$t('NodataAvailable')}}</td>
                        </tr>
                        <tr v-for="detail in details">
                          <td>{{detail.detail_id}}</td>
                          <td>
                            <span class="text-muted">{{detail.category || $t('Categorie')}}</span>
                            <br>
                            <span class="badge badge-success">{{detail.name}}</span>
                            
                          </td>
                          <td
                          >{{currentUser.currency}} {{formatNumber(detail.Net_cost, 2)}}</td>
                          <td>
                            <span
                              class="badge badge-outline-warning"
                            >{{detail.stock}} {{detail.unitPurchase}}</span>
                          </td>
                          <td>
                            <div class="quantity">
                              <b-input-group>
                                <b-input-group-prepend>
                                  <span
                                    class="btn btn-primary btn-sm"
                                    @click="decrement(detail ,detail.detail_id)"
                                  >-</span>
                                </b-input-group-prepend>
                                <input
                                  class="form-control"
                                  @keyup="Verified_Qty(detail,detail.detail_id)"
                                  :min="0.00"
                                  v-model.number="detail.quantity"
                                >
                                <b-input-group-append>
                                  <span
                                    class="btn btn-primary btn-sm"
                                    @click="increment(detail ,detail.detail_id)"
                                  >+</span>
                                </b-input-group-append>
                              </b-input-group>
                            </div>
                          </td>
                          <td>{{currentUser.currency}} {{formatNumber(detail.DiscountNet * detail.quantity, 2)}}</td>
                          <td>{{currentUser.currency}} {{formatNumber(detail.taxe * detail.quantity, 2)}}</td>
                          <td>{{currentUser.currency}} {{detail.subtotal.toFixed(2)}}</td>
                          <td>
                            <i v-if="currentUserPermissions && currentUserPermissions.includes('edit_product_purchase')"
                             @click="Modal_Updat_Detail(detail)" class="i-Edit text-25 text-success"></i>
                            <i @click="delete_Product_Detail(detail.detail_id)" class="i-Close-Window text-25 text-danger"></i>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </b-col>

                <div class="offset-md-9 col-md-3 mt-4">
                  <table class="table table-striped table-sm">
                    <tbody>
                      <tr>
                        <td class="bold">{{$t('OrderTax')}}</td>
                        <td>
                          <span>{{currentUser.currency}} {{Number(purchase.TaxNet || 0).toFixed(2)}} ({{formatNumber(purchase.tax_rate ,2)}} %)</span>
                        </td>
                      </tr>
                      <tr>
                        <td class="bold">{{$t('Discount')}}</td>
                        <td>{{currentUser.currency}} {{Number(purchase.discount || 0).toFixed(2)}}</td>
                      </tr>
                      <tr>
                        <td class="bold">{{$t('Shipping')}}</td>
                        <td>{{currentUser.currency}} {{Number(purchase.shipping || 0).toFixed(2)}}</td>
                      </tr>
                      <tr>
                        <td>
                          <span class="font-weight-bold">{{$t('Total')}}</span>
                        </td>
                        <td>
                          <span
                            class="font-weight-bold"
                          >{{currentUser.currency}} {{GrandTotal.toFixed(2)}}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                 <!-- Order Tax  -->
                <b-col lg="4" md="4" sm="12" class="mb-3" v-if="currentUserPermissions && currentUserPermissions.includes('edit_tax_discount_shipping_purchase')">
                  <validation-provider
                    name="Order Tax"
                    :rules="{ regex: /^\d*\.?\d*$/}"
                    v-slot="validationContext"
                  >
                    <b-form-group :label="$t('OrderTax')">
                      <b-input-group append="%">
                        <b-form-input
                          :state="getValidationState(validationContext)"
                          aria-describedby="OrderTax-feedback"
                          label="Order Tax"
                          v-model.number="purchase.tax_rate"
                          @keyup="keyup_OrderTax()"
                        ></b-form-input>
                      </b-input-group>
                      <b-form-invalid-feedback
                        id="OrderTax-feedback"
                      >{{ validationContext.errors[0] }}</b-form-invalid-feedback>
                    </b-form-group>
                  </validation-provider>
                </b-col>

                <!-- Discount -->
                <b-col lg="4" md="4" sm="12" class="mb-3" v-if="currentUserPermissions && currentUserPermissions.includes('edit_tax_discount_shipping_purchase')">
                  <validation-provider
                    name="Discount"
                    :rules="{ regex: /^\d*\.?\d*$/}"
                    v-slot="validationContext"
                  >
                    <b-form-group :label="$t('Discount')">
                      <b-input-group :append="currentUser.currency">
                        <b-form-input
                          :state="getValidationState(validationContext)"
                          aria-describedby="Discount-feedback"
                          label="Discount"
                          v-model.number="purchase.discount"
                          @keyup="keyup_Discount()"
                        ></b-form-input>
                      </b-input-group>
                      <b-form-invalid-feedback
                        id="Discount-feedback"
                      >{{ validationContext.errors[0] }}</b-form-invalid-feedback>
                    </b-form-group>
                  </validation-provider>
                </b-col>

                <!-- Shipping  -->
                <b-col lg="4" md="4" sm="12" class="mb-3" v-if="currentUserPermissions && currentUserPermissions.includes('edit_tax_discount_shipping_purchase')">
                  <validation-provider
                    name="Shipping"
                    :rules="{ regex: /^\d*\.?\d*$/}"
                    v-slot="validationContext"
                  >
                    <b-form-group :label="$t('Shipping')">
                      <b-input-group :append="currentUser.currency">
                        <b-form-input
                          :state="getValidationState(validationContext)"
                          aria-describedby="Shipping-feedback"
                          label="Shipping"
                          v-model.number="purchase.shipping"
                          @keyup="keyup_Shipping()"
                        ></b-form-input>
                      </b-input-group>
                      <b-form-invalid-feedback
                        id="Shipping-feedback"
                      >{{ validationContext.errors[0] }}</b-form-invalid-feedback>
                    </b-form-group>
                  </validation-provider>
                </b-col>

                 <!-- Status  -->
                <b-col lg="4" md="4" sm="12" class="mb-3">
                  <validation-provider name="Status" :rules="{ required: true}">
                    <b-form-group slot-scope="{ valid, errors }" :label="$t('Status') + ' ' + '*'">
                      <v-select
                        :class="{'is-invalid': !!errors.length}"
                        :state="errors[0] ? false : (valid ? true : null)"
                        v-model="purchase.statut"
                        :reduce="label => label.value"
                        :placeholder="$t('Choose_Status')"
                        :options="
                            [
                              {label: 'Received', value: 'received'},
                              {label: 'Pending', value: 'pending'},
                               {label: 'Ordered', value: 'ordered'}
                            ]"
                      ></v-select>
                      <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                    </b-form-group>
                  </validation-provider>
                </b-col>


                <b-col md="12">
                  <b-form-group :label="$t('Note')">
                    <textarea
                      v-model="purchase.notes"
                      rows="4"
                      class="form-control"
                      :placeholder="$t('Afewwords')"
                    ></textarea>
                  </b-form-group>
                </b-col>
                <b-col md="12">
                  <b-form-group>
                    <b-button variant="primary" @click="Submit_Purchase" :disabled="SubmitProcessing"><i class="i-Yes me-2 font-weight-bold"></i> {{$t('submit')}}</b-button>
                    <div v-once class="typo__p" v-if="SubmitProcessing">
                      <div class="spinner sm spinner-primary mt-3"></div>
                    </div>
                  </b-form-group>
                </b-col>
              </b-row>
            </b-card>
          </b-col>
        </b-row>
      </b-form>
    </validation-observer>

    <!-- Show Modal Update Detail Product -->
    <validation-observer ref="Update_Detail_purchase">
      <b-modal hide-footer size="lg" id="form_Update_Detail" :title="detail.name">
        <b-form @submit.prevent="submit_Update_Detail">
          <b-row>
            <!-- Unit Cost -->
            <b-col lg="6" md="6" sm="12">
              <validation-provider
                name="Product Cost"
                :rules="{ required: true , regex: /^\d*\.?\d*$/}"
                v-slot="validationContext"
              >
                <b-form-group :label="$t('ProductCost') + ' ' + '*'" id="cost-input">
                  <b-form-input
                    label="Product Cost"
                    v-model.number="detail.Unit_cost"
                    :state="getValidationState(validationContext)"
                    aria-describedby="cost-feedback"
                  ></b-form-input>
                  <b-form-invalid-feedback id="cost-feedback">{{ validationContext.errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>

            <!-- Tax Method -->
             <b-col lg="6" md="6" sm="12">
              <validation-provider name="Tax Method" :rules="{ required: true}">
                <b-form-group slot-scope="{ valid, errors }" :label="$t('TaxMethod') + ' ' + '*'">
                  <v-select
                    :class="{'is-invalid': !!errors.length}"
                    :state="errors[0] ? false : (valid ? true : null)"
                    v-model="detail.tax_method"
                    :reduce="label => label.value"
                    :placeholder="$t('Choose_Method')"
                    :options="
                           [
                            {label: 'Exclusive', value: '1'},
                            {label: 'Inclusive', value: '2'}
                           ]"
                  ></v-select>
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>

            <!-- Tax Rate -->
            <b-col lg="6" md="6" sm="12">
              <validation-provider
                name="Order Tax"
                :rules="{ required: true , regex: /^\d*\.?\d*$/}"
                v-slot="validationContext"
              >
                <b-form-group :label="$t('OrderTax') + ' ' + '*'">
                  <b-input-group append="%">
                    <b-form-input
                      label="Order Tax"
                      v-model.number="detail.tax_percent"
                      :state="getValidationState(validationContext)"
                      aria-describedby="OrderTax-feedback"
                    ></b-form-input>
                  </b-input-group>
                  <b-form-invalid-feedback id="OrderTax-feedback">{{ validationContext.errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>

            <!-- Discount Method -->
             <b-col lg="6" md="6" sm="12">
              <validation-provider name="Discount Method" :rules="{ required: true}">
                <b-form-group slot-scope="{ valid, errors }" :label="$t('Discount_Method') + ' ' + '*'">
                  <v-select
                    v-model="detail.discount_Method"
                    :reduce="label => label.value"
                    :placeholder="$t('Choose_Method')"
                    :class="{'is-invalid': !!errors.length}"
                    :state="errors[0] ? false : (valid ? true : null)"
                    :options="
                           [
                            {label: 'Percent %', value: '1'},
                            {label: 'Fixed', value: '2'}
                           ]"
                  ></v-select>
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>

            <!-- Discount Rate -->
            <b-col lg="6" md="6" sm="12">
              <validation-provider
                name="Discount Rate"
                :rules="{ required: true , regex: /^\d*\.?\d*$/}"
                v-slot="validationContext"
              >
                <b-form-group :label="$t('Discount') + ' ' + '*'">
                  <b-form-input
                    label="Discount"
                    v-model.number="detail.discount"
                    :state="getValidationState(validationContext)"
                    aria-describedby="Discount-feedback"
                  ></b-form-input>
                  <b-form-invalid-feedback id="Discount-feedback">{{ validationContext.errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>

             <!-- Unit Purchase -->
            <b-col lg="6" md="6" sm="12">
              <validation-provider name="Unit Purchase" :rules="{ required: true}">
                <b-form-group slot-scope="{ valid, errors }" :label="$t('UnitPurchase') + ' ' + '*'">
                  <v-select
                    :class="{'is-invalid': !!errors.length}"
                    :state="errors[0] ? false : (valid ? true : null)"
                    v-model="detail.purchase_unit_id"
                    :placeholder="$t('Choose_Unit_Purchase')"
                    :reduce="label => label.value"
                    :options="units.map(units => ({label: units.name, value: units.id}))"
                  />
                  <b-form-invalid-feedback>{{ errors[0] }}</b-form-invalid-feedback>
                </b-form-group>
              </validation-provider>
            </b-col>

            <!-- Imei or serial numbers -->
              <b-col lg="12" md="12" sm="12" v-show="detail.is_imei">
                <b-form-group :label="$t('Add_product_IMEI_Serial_number')">
                  <b-form-input
                    label="Add_product_IMEI_Serial_number"
                    v-model="detail.imei_number"
                    :placeholder="$t('Add_product_IMEI_Serial_number')"
                  ></b-form-input>
                </b-form-group>
            </b-col>

            <b-col md="12">
              <b-form-group>
                <b-button variant="primary" type="submit" :disabled="Submit_Processing_detail">{{$t('submit')}}</b-button>
                <div v-once class="typo__p" v-if="Submit_Processing_detail">
                  <div class="spinner sm spinner-primary mt-3"></div>
                </div>
              </b-form-group>
            </b-col>
          </b-row>
        </b-form>
      </b-modal>
    </validation-observer>
  </div>
</template>


<script>
import { mapActions, mapGetters } from "vuex";
import NProgress from "nprogress";

export default {
  metaInfo: {
    title: "Create Purchase"
  },
  data() {
    return {
      focused: false,
      timer:null,
      search_input:'',
      product_filter:[],
      productSearchLoading: false,
      productSearchRequestId: 0,
      productSearchCancelSource: null,
      productSearchLastKey: '',
      highlightedProductIndex: -1,
      productPagination: {
        current_page: 1,
        per_page: 10,
        total: 0,
        has_more: false
      },

      // bulk picker: two tables (still in stock / new with no stock yet)
      picker: {
        search: "",
        category_id: "",
        categories: [],
        perPage: 10,
        timer: null,
        selected: {},
        qty: {},
        in_stock: { rows: [], page: 1, last_page: 1, total: 0, loading: false },
        no_stock: { rows: [], page: 1, last_page: 1, total: 0, loading: false }
      },

      isLoading: true,
      SubmitProcessing:false,
      Submit_Processing_detail:false,
      warehouses: [],
      suppliers: [],
      products: [],
      details: [],
      units: [],
      detail: {
        quantity: "",
        discount: "",
        Unit_cost: "",
        discount_Method: "",
        tax_percent: "",
        tax_method: "",
        imei_number:"",
      },
      purchases: [],
      purchase: {
        id: "",
        date: new Date().toISOString().slice(0, 10),
        statut: "received",
        notes: "",
        supplier_id: "",
        warehouse_id: "",
        tax_rate: 0,
        TaxNet: 0,
        shipping: 0,
        discount: 0
      },
      total: 0,
      GrandTotal: 0,
      product: {
        id: "",
        code: "",
        stock: "",
        quantity: 1,
        discount: "",
        DiscountNet: "",
        discount_Method: "",
        name: "",
        unitPurchase: "",
        purchase_unit_id:"",
        fix_stock:"",
        fix_cost:"",
        Net_cost: "",
        Unit_cost: "",
        Total_cost: "",
        subtotal: "",
        product_id: "",
        detail_id: "",
        taxe: "",
        tax_percent: "",
        tax_method: "",
        product_variant_id: "",
        is_imei: "",
        imei_number:"",
      }
    };
  },
  computed: {
    ...mapGetters(["currentUserPermissions","currentUser"]),

    pickerSelectedCount() {
      return Object.keys(this.picker.selected).length;
    },

    pickerTables() {
      return [
        {
          state: "in_stock",
          title: this.$t("Products_In_Stock"),
          hint: this.$t("Products_In_Stock_Hint"),
          empty: this.$t("No_Products_In_Stock"),
          badge: "badge-success"
        },
        {
          state: "no_stock",
          title: this.$t("New_Products_No_Stock"),
          hint: this.$t("New_Products_No_Stock_Hint"),
          empty: this.$t("No_New_Products"),
          badge: "badge-warning"
        }
      ];
    }
  },

  methods: {

    //--- Submit Validate Create Purchase
    Submit_Purchase() {
      this.$refs.create_purchase.validate().then(success => {
        if (!success) {
          this.makeToast(
            "danger",
            this.$t("Please_fill_the_form_correctly"),
            this.$t("Failed")
          );
        } else {
          this.Create_Purchase();
        }
      });
    },
    //---Submit Validation Update Detail
    submit_Update_Detail() {
      this.$refs.Update_Detail_purchase.validate().then(success => {
        if (!success) {
          return;
        } else {
          this.Update_Detail();
        }
      });
    },

    //---Validate State Fields
    getValidationState({ dirty, validated, valid = null }) {
      return dirty || validated ? valid : null;
    },

    //------ Toast
    makeToast(variant, msg, title) {
      this.$root.$bvToast.toast(msg, {
        title: title,
        variant: variant,
        solid: true
      });
    },

    //---------------------- get_units ------------------------------\\
    get_units(value) {
      axios
        .get("get_units?id=" + value)
        .then(({ data }) => (this.units = data));
    },

    //------ Show Modal Update Detail Product
    Modal_Updat_Detail(detail) {
      NProgress.start();
      NProgress.set(0.1);
      this.detail = {};
      this.detail.name = detail.name;
      this.get_units(detail.product_id);
      this.detail.detail_id = detail.detail_id;
      this.detail.purchase_unit_id = detail.purchase_unit_id;
      this.detail.Unit_cost = detail.Unit_cost;
      this.detail.tax_method = detail.tax_method;
      this.detail.fix_cost = detail.fix_cost;
      this.detail.fix_stock = detail.fix_stock;
      this.detail.stock = detail.stock;
      this.detail.discount_Method = detail.discount_Method;
      this.detail.discount = detail.discount;
      this.detail.quantity = detail.quantity;
      this.detail.tax_percent = detail.tax_percent;
      this.detail.is_imei = detail.is_imei;
      this.detail.imei_number = detail.imei_number;
      
      setTimeout(() => {
        NProgress.done();
        this.$bvModal.show("form_Update_Detail");
      }, 1000);
    },

     //------ Submit Update Detail Product

    Update_Detail() {
      NProgress.start();
      NProgress.set(0.1);
      this.Submit_Processing_detail = true;
      for (var i = 0; i < this.details.length; i++) {
        if (this.details[i].detail_id === this.detail.detail_id) {

          // this.convert_unit();
           for(var k=0; k<this.units.length; k++){
              if (this.units[k].id == this.detail.purchase_unit_id) {
                if(this.units[k].operator == '/'){
                  this.details[i].stock       = this.detail.fix_stock  * this.units[k].operator_value;
                  this.details[i].unitPurchase    = this.units[k].ShortName;

                }else{
                  this.details[i].stock       = this.detail.fix_stock  / this.units[k].operator_value;
                  this.details[i].unitPurchase    = this.units[k].ShortName;
                }
              }
            }
                      
          this.details[i].Unit_cost = this.detail.Unit_cost;
          this.details[i].tax_percent = this.detail.tax_percent;
          this.details[i].tax_method = this.detail.tax_method;
          this.details[i].discount_Method = this.detail.discount_Method;
          this.details[i].discount = this.detail.discount;
          this.details[i].purchase_unit_id = this.detail.purchase_unit_id;
          this.details[i].imei_number = this.detail.imei_number;

          if (this.details[i].discount_Method == "2") {
            //Fixed
            this.details[i].DiscountNet = this.details[i].discount;
          } else {
            //Percentage %
            this.details[i].DiscountNet = parseFloat(
              (this.details[i].Unit_cost * this.details[i].discount) / 100
            );
          }

          if (this.details[i].tax_method == "1") {
            //Exclusive
            this.details[i].Net_cost = parseFloat(
              this.details[i].Unit_cost - this.details[i].DiscountNet
            );

            this.details[i].taxe = parseFloat(
              (this.details[i].tax_percent *
                (this.details[i].Unit_cost - this.details[i].DiscountNet)) /
                100
            );
          } else {
            //Inclusive
            this.details[i].Net_cost = parseFloat(
              (this.details[i].Unit_cost - this.details[i].DiscountNet) /
                (this.details[i].tax_percent / 100 + 1)
            );

            this.details[i].taxe = parseFloat(
              this.details[i].Unit_cost -
                this.details[i].Net_cost -
                this.details[i].DiscountNet
            );
          }

          this.$forceUpdate();
        }
      }
      this.Calcul_Total();

      setTimeout(() => {
        NProgress.done();
        this.Submit_Processing_detail = false;
        this.$bvModal.hide("form_Update_Detail");
      }, 1000);
    },



    handleFocus() {
      this.focused = true;
      if (this.purchase.warehouse_id && this.product_filter.length === 0 && !this.productSearchLoading) {
        this.Get_Products_By_Warehouse(this.purchase.warehouse_id);
      }
    },

    handleBlur() {
      setTimeout(() => {
        this.focused = false;
      }, 150);
    },

    // Search Products
    search(){

      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }

      if (this.purchase.warehouse_id != "" &&  this.purchase.warehouse_id != null) {
        this.timer = setTimeout(() => {
          this.Get_Products_By_Warehouse(this.purchase.warehouse_id, 1, this.search_input.trim(), false);
        }, 350);
      } else if (this.search_input.trim() !== '') {
        this.makeToast(
          "warning",
          this.$t("SelectWarehouse"),
          this.$t("Warning")
        );
      }


    },
   

    // get Result Value Search Products

    getResultValue(result) {
      return result.code + " (" + result.name + ")" + (result.category ? " - " + result.category : "");
    },

    productResultKey(product) {
      return product.id + '-' + (product.product_variant_id || 'single');
    },

    productImage(product) {
      return product.image ? '/images/products/' + product.image : '/images/no-image.png';
    },

    setProductImageFallback(event) {
      event.target.src = '/images/no-image.png';
    },

    clearProductSearch() {
      this.search_input = '';
      this.highlightedProductIndex = -1;
      if (this.purchase.warehouse_id) {
        this.Get_Products_By_Warehouse(this.purchase.warehouse_id, 1, '', false);
      }
      if (this.$refs.product_autocomplete) {
        this.$refs.product_autocomplete.focus();
      }
    },

    escapeHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
        return {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#039;'
        }[char];
      });
    },

    escapeRegExp(value) {
      return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    },

    highlightMatch(value) {
      const text = this.escapeHtml(value);
      const query = this.search_input.trim();

      if (!query) {
        return text;
      }

      const regex = new RegExp('(' + this.escapeRegExp(query) + ')', 'ig');
      return text.replace(regex, '<mark>$1</mark>');
    },

    moveProductHighlight(direction) {
      if (!this.product_filter.length) {
        return;
      }

      const nextIndex = this.highlightedProductIndex + direction;
      if (nextIndex < 0) {
        this.highlightedProductIndex = this.product_filter.length - 1;
      } else if (nextIndex >= this.product_filter.length) {
        this.highlightedProductIndex = 0;
      } else {
        this.highlightedProductIndex = nextIndex;
      }

      this.$nextTick(this.scrollHighlightedProduct);
    },

    scrollHighlightedProduct() {
      if (!this.$refs.productResults) {
        return;
      }

      const activeResult = this.$refs.productResults.querySelector('.purchase-product-result.is-active');
      if (activeResult) {
        activeResult.scrollIntoView({ block: 'nearest' });
      }
    },

    selectHighlightedProduct() {
      if (this.highlightedProductIndex >= 0 && this.product_filter[this.highlightedProductIndex]) {
        this.SearchProduct(this.product_filter[this.highlightedProductIndex]);
      }
    },

    isExactCodeOrBarcode(product, query) {
      return query !== '' && (
        String(product.code || '').toLowerCase() === query.toLowerCase() ||
        String(product.barcode || '').toLowerCase() === query.toLowerCase()
      );
    },

    loadMoreProducts() {
      if (!this.productPagination.has_more || this.productSearchLoading) {
        return;
      }

      this.Get_Products_By_Warehouse(
        this.purchase.warehouse_id,
        this.productPagination.current_page + 1,
        this.search_input.trim(),
        true
      );
    },

    // Submit Search Products

    SearchProduct(result) {
      this.product = {};
      if (
        this.details.length > 0 &&
        this.details.some(detail => detail.code === result.code)
      ) {
        this.makeToast("warning", this.$t("AlreadyAdd"), this.$t("Warning"));
        
      } else {
        this.product.code = result.code;
        this.product.quantity = 1;
        this.product.stock = result.qte_purchase;
        this.product.fix_stock = result.qte;
        this.product.product_variant_id = result.product_variant_id;
        this.Get_Product_Details(result.id, result.product_variant_id);
      }

      this.search_input= '';
      this.product_filter = [];
      this.highlightedProductIndex = -1;
      if (this.$refs.product_autocomplete) {
        this.$refs.product_autocomplete.value = "";
      }
      if (this.purchase.warehouse_id) {
        this.Get_Products_By_Warehouse(this.purchase.warehouse_id, 1, '', false);
      }
    },

    //---------------------- Event Select Warehouse ------------------------------\\
    Selected_Warehouse(value) {
      this.search_input= '';
      this.product_filter = [];
      this.products = [];
      this.highlightedProductIndex = -1;
      this.productPagination = {
        current_page: 1,
        per_page: 10,
        total: 0,
        has_more: false
      };
      this.resetPicker();
      if (value) {
        this.Get_Products_By_Warehouse(value);
        this.$nextTick(() => this.reloadPicker());
      }
    },

    //------------------------------------ Get Products By Warehouse -------------------------\\

    Get_Products_By_Warehouse(id, page = 1, search = '', append = false) {
      if (!id) {
        return;
      }

      const requestKey = [id, page, search, append ? 'append' : 'replace'].join('|');
      if (this.productSearchLoading && this.productSearchLastKey === requestKey) {
        return;
      }

      if (this.productSearchCancelSource) {
        this.productSearchCancelSource.cancel('Newer product search requested');
      }

      const requestId = ++this.productSearchRequestId;
      this.productSearchLastKey = requestKey;
      this.productSearchLoading = true;
      this.productSearchCancelSource = axios.CancelToken.source();

      axios
        .get("get_Products_by_warehouse/" + id, {
          params: {
            stock: 0,
            product_service: 0,
            with_pagination: 1,
            limit: 10,
            page: page,
            search: search
          },
          cancelToken: this.productSearchCancelSource.token
        })
        .then(response => {
          if (requestId !== this.productSearchRequestId) {
            return;
          }

          const products = response.data.products || [];
          this.product_filter = append ? this.product_filter.concat(products) : products;
          this.products = this.product_filter;
          this.productPagination = response.data.pagination || {
            current_page: page,
            per_page: 10,
            total: this.product_filter.length,
            has_more: false
          };
          this.highlightedProductIndex = this.product_filter.length ? 0 : -1;

          if (!append && search !== '' && products.length === 1 && this.isExactCodeOrBarcode(products[0], search)) {
            this.SearchProduct(products[0]);
          }
        })
        .catch(error => {
          if (axios.isCancel && axios.isCancel(error)) {
            return;
          }
          this.product_filter = [];
          this.productPagination = {
            current_page: 1,
            per_page: 10,
            total: 0,
            has_more: false
          };
        })
        .finally(() => {
          if (requestId === this.productSearchRequestId) {
            this.productSearchLoading = false;
            this.productSearchCancelSource = null;
          }
        });
    },

    //----------------------------------------- Add product -------------------------\\
    add_product() {
      if (this.details.length > 0) {
        this.Last_Detail_id();
      } else if (this.details.length === 0) {
        this.product.detail_id = 1;
      }

      this.details.push(this.product);

      if(this.product.is_imei){
        this.Modal_Updat_Detail(this.product);
      }
    },

    //-----------------------------------Verified QTY ------------------------------\\
    Verified_Qty(detail, id) {
      for (var i = 0; i < this.details.length; i++) {
        if (this.details[i].detail_id == id) {
          if (isNaN(detail.quantity)) {
            this.details[i].quantity = 1;
          }
          this.Calcul_Total();
          this.$forceUpdate();
        }
      }
    },

    //-----------------------------------increment QTY ------------------------------\\

    increment(detail, id) {
      for (var i = 0; i < this.details.length; i++) {
        if (this.details[i].detail_id == id) {
          this.formatNumber(this.details[i].quantity++, 2);
        }
      }
      this.$forceUpdate();
      this.Calcul_Total();
    },

    //-----------------------------------decrement QTY ------------------------------\\

    decrement(detail, id) {
      for (var i = 0; i < this.details.length; i++) {
        if (this.details[i].detail_id == id) {
          if (detail.quantity - 1 > 0) {
            this.formatNumber(this.details[i].quantity--, 2);
          }
        }
      }
      this.$forceUpdate();
      this.Calcul_Total();
    },

    //------------------------------Formetted Numbers -------------------------\\
    formatNumber(number, dec) {
      const value = (typeof number === "string"
        ? number
        : number.toString()
      ).split(".");
      if (dec <= 0) return value[0];
      let formated = value[1] || "";
      if (formated.length > dec)
        return `${value[0]}.${formated.substr(0, dec)}`;
      while (formated.length < dec) formated += "0";
      return `${value[0]}.${formated}`;
    },

    //-----------------------------------------Calcul Total ------------------------------\\
    Calcul_Total() {
      this.total = 0;
      for (var i = 0; i < this.details.length; i++) {
        var tax = this.details[i].taxe * this.details[i].quantity;
        this.details[i].subtotal = parseFloat(
          this.details[i].quantity * this.details[i].Net_cost + tax
        );
        this.total = parseFloat(this.total + this.details[i].subtotal);
      }

      const total_without_discount = parseFloat(
        this.total - this.purchase.discount
      );
      this.purchase.TaxNet = parseFloat(
        (total_without_discount * this.purchase.tax_rate) / 100
      );
      this.GrandTotal = parseFloat(
        total_without_discount + this.purchase.TaxNet + this.purchase.shipping
      );

      var grand_total =  this.GrandTotal.toFixed(2);
      this.GrandTotal = parseFloat(grand_total);
    },

    //-----------------------------------Delete Detail Product ------------------------------\\
    delete_Product_Detail(id) {
      for (var i = 0; i < this.details.length; i++) {
        if (id === this.details[i].detail_id) {
          this.details.splice(i, 1);
          this.Calcul_Total();
        }
      }
    },

    //---------- keyup OrderTax
    keyup_OrderTax() {
      if (isNaN(this.purchase.tax_rate)) {
        this.purchase.tax_rate = 0;
      } else if(this.purchase.tax_rate == ''){
         this.purchase.tax_rate = 0;
        this.Calcul_Total();
      }else {
        this.Calcul_Total();
      }
    },

    //---------- keyup Discount

    keyup_Discount() {
      if (isNaN(this.purchase.discount)) {
        this.purchase.discount = 0;
      } else if(this.purchase.discount == ''){
         this.purchase.discount = 0;
        this.Calcul_Total();
      }else {
        this.Calcul_Total();
      }
    },

    //---------- keyup Shipping

    keyup_Shipping() {
      if (isNaN(this.purchase.shipping)) {
        this.purchase.shipping = 0;
      } else if(this.purchase.shipping == ''){
         this.purchase.shipping = 0;
        this.Calcul_Total();
      }else {
        this.Calcul_Total();
      }
    },

    //-----------------------------------Verified Form Validation ------------------------------\\
    verifiedForm() {
      if (this.details.length <= 0) {
        this.makeToast(
          "warning",
          this.$t("AddProductToList"),
          this.$t("Warning")
        );
        return false;
      } else {
        var count = 0;
        for (var i = 0; i < this.details.length; i++) {
          if (
            this.details[i].quantity == "" ||
            this.details[i].quantity === 0
          ) {
            count += 1;
          }
        }

        if (count > 0) {
          this.makeToast("warning", this.$t("AddQuantity"), this.$t("Warning"));
          return false;
        } else {
          return true;
        }
      }
    },

    //--------------------------------- Create Purchase -------------------------\\
    Create_Purchase() {
      if (this.verifiedForm()) {
        this.SubmitProcessing = true;
        // Start the progress bar.
        NProgress.start();
        NProgress.set(0.1);
        axios
          .post("purchases", {
            date: this.purchase.date,
            supplier_id: this.purchase.supplier_id,
            warehouse_id: this.purchase.warehouse_id,
            statut: this.purchase.statut,
            notes: this.purchase.notes,
            tax_rate: this.purchase.tax_rate?this.purchase.tax_rate:0,
            TaxNet: this.purchase.TaxNet?this.purchase.TaxNet:0,
            discount: this.purchase.discount?this.purchase.discount:0,
            shipping: this.purchase.shipping?this.purchase.shipping:0,
            GrandTotal: this.GrandTotal,
            details: this.details
          })
          .then(response => {
            // Complete the animation of theprogress bar.
            NProgress.done();

            this.makeToast(
              "success",
              this.$t("Create.TitlePurchase"),
              this.$t("Success")
            );

            this.SubmitProcessing = false;
            this.$router.push({ name: "index_purchases" });
          })
          .catch(error => {
            // Complete the animation of theprogress bar.
            NProgress.done();
            this.makeToast("danger", this.$t("InvalidData"), this.$t("Failed"));
            this.SubmitProcessing = false;
          });
      }
    },

    //-------------------------------- Get Last Detail Id -------------------------\\
    Last_Detail_id() {
      this.product.detail_id = 0;
      var len = this.details.length;
      this.product.detail_id = this.details[len - 1].detail_id + 1;
    },

    //---------------------------------Get Product Details ------------------------\\

    Get_Product_Details(product_id, variant_id) {
      axios.get("/show_product_data/" + product_id +"/"+ variant_id).then(response => {
        this.product.discount = 0;
        this.product.DiscountNet = 0;
        this.product.discount_Method = "2";
        this.product.product_id = response.data.id;
        this.product.name = response.data.name;
        this.product.category = response.data.category;
        this.product.Net_cost = response.data.Net_cost;
        this.product.Unit_cost = response.data.Unit_cost;
        this.product.taxe = response.data.tax_cost;
        this.product.tax_method = response.data.tax_method;
        this.product.tax_percent = response.data.tax_percent;
        this.product.unitPurchase = response.data.unitPurchase;
        this.product.fix_cost = response.data.fix_cost;
        this.product.purchase_unit_id = response.data.purchase_unit_id;
        this.product.is_imei = response.data.is_imei;
        this.product.imei_number = '';
        this.add_product();
        this.Calcul_Total();
      });
    },

    //--------------------------------- Bulk picker ------------------------\\

    resetPicker() {
      this.picker.selected = {};
      this.picker.qty = {};
      ["in_stock", "no_stock"].forEach(state => {
        this.picker[state].rows = [];
        this.picker[state].page = 1;
        this.picker[state].last_page = 1;
        this.picker[state].total = 0;
      });
    },

    reloadPicker() {
      this.loadPicker("in_stock", 1);
      this.loadPicker("no_stock", 1);
    },

    onPickerSearch() {
      clearTimeout(this.picker.timer);
      this.picker.timer = setTimeout(() => this.reloadPicker(), 350);
    },

    loadPicker(state, page) {
      if (!this.purchase.warehouse_id) {
        return;
      }
      const table = this.picker[state];
      const warehouse_id = this.purchase.warehouse_id;
      table.loading = true;

      axios
        .get("purchase_product_picker", {
          params: {
            warehouse_id: warehouse_id,
            state: state,
            page: page,
            limit: this.picker.perPage,
            search: this.picker.search.trim(),
            category_id: this.picker.category_id,
            with_categories: this.picker.categories.length ? 0 : 1
          }
        })
        .then(response => {
          // the warehouse was changed while this was loading
          if (warehouse_id !== this.purchase.warehouse_id) {
            return;
          }
          table.rows = response.data.products || [];
          table.page = response.data.pagination.current_page;
          table.last_page = response.data.pagination.last_page;
          table.total = response.data.pagination.total;
          if (response.data.categories) {
            this.picker.categories = response.data.categories;
          }
        })
        .catch(() => {
          table.rows = [];
        })
        .finally(() => {
          table.loading = false;
        });
    },

    isInOrder(row) {
      return this.details.some(
        detail =>
          detail.product_id === row.product_id &&
          (detail.product_variant_id || null) === (row.product_variant_id || null)
      );
    },

    selectablePickerRows(state) {
      return this.picker[state].rows.filter(row => !this.isInOrder(row));
    },

    isPickerPageSelected(state) {
      const rows = this.selectablePickerRows(state);
      return rows.length > 0 && rows.every(row => !!this.picker.selected[row.key]);
    },

    togglePick(row) {
      if (this.isInOrder(row)) {
        return;
      }
      if (this.picker.selected[row.key]) {
        this.$delete(this.picker.selected, row.key);
      } else {
        this.$set(this.picker.selected, row.key, row);
      }
    },

    togglePickerPage(state, checked) {
      this.selectablePickerRows(state).forEach(row => {
        if (checked) {
          this.$set(this.picker.selected, row.key, row);
        } else {
          this.$delete(this.picker.selected, row.key);
        }
      });
    },

    setPickerQty(row, value) {
      const quantity = parseFloat(value);
      this.$set(this.picker.qty, row.key, isNaN(quantity) ? "" : quantity);
      // typing a quantity is a clear sign the product is wanted
      if (quantity > 0 && !this.picker.selected[row.key] && !this.isInOrder(row)) {
        this.$set(this.picker.selected, row.key, row);
      }
    },

    addPickerSelection() {
      let added = 0;
      let next_id = this.details.length ? this.details[this.details.length - 1].detail_id + 1 : 1;

      Object.keys(this.picker.selected).forEach(key => {
        const row = this.picker.selected[key];
        if (this.isInOrder(row)) {
          return;
        }
        const typed = this.picker.qty[key];
        const quantity = typed > 0 ? typed : 1;

        this.details.push({
          detail_id: next_id++,
          product_id: row.product_id,
          product_variant_id: row.product_variant_id,
          code: row.code,
          name: row.name,
          category: row.category,
          quantity: quantity,
          stock: row.stock,
          fix_stock: row.fix_stock,
          discount: 0,
          DiscountNet: 0,
          discount_Method: "2",
          Net_cost: row.Net_cost,
          Unit_cost: row.Unit_cost,
          fix_cost: row.fix_cost,
          taxe: row.taxe,
          tax_method: row.tax_method,
          tax_percent: row.tax_percent,
          unitPurchase: row.unitPurchase,
          purchase_unit_id: row.purchase_unit_id,
          is_imei: row.is_imei,
          imei_number: "",
          subtotal: 0
        });
        added++;
      });

      this.picker.selected = {};
      this.picker.qty = {};
      this.Calcul_Total();

      if (added > 0) {
        this.makeToast("success", added + " " + this.$t("Products_Added_To_Purchase"), this.$t("Success"));
      }
    },

    //---------------------------------------Get Elements Purchase ------------------------------\\
    GetElements() {
      axios
        .get("purchases/create")
        .then(response => {
          this.suppliers = response.data.suppliers;
          this.warehouses = response.data.warehouses;
          const defaultWarehouse = response.data.defaultWarehouse || (this.warehouses.length === 1 ? this.warehouses[0].id : '');
          if (!this.purchase.warehouse_id && defaultWarehouse) {
            this.purchase.warehouse_id = defaultWarehouse;
            this.Get_Products_By_Warehouse(this.purchase.warehouse_id);
            this.reloadPicker();
          }
          this.isLoading = false;
        })
        .catch(response => {
          setTimeout(() => {
            this.isLoading = false;
          }, 500);
        });
    }
  },

  //-----------------------------  Created function-------------------
  created() {
    this.GetElements();
  }
};
</script>

<style>
.purchase-picker {
  border: 1px solid #e4e7ee;
  border-radius: 10px;
  padding: 14px;
  background: #fafbfd;
}
.purchase-picker__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.purchase-picker__title {
  flex: 1 1 220px;
}
.purchase-picker__search {
  flex: 1 1 200px;
  max-width: 280px;
}
.purchase-picker__category {
  flex: 0 1 190px;
}
.purchase-picker__table {
  height: 100%;
  border: 1px solid #e4e7ee;
  border-radius: 8px;
  background: #fff;
  overflow: hidden;
}
.purchase-picker__head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border-bottom: 1px solid #e4e7ee;
}
.purchase-picker__table--in_stock .purchase-picker__head {
  border-top: 3px solid #4caf50;
}
.purchase-picker__table--no_stock .purchase-picker__head {
  border-top: 3px solid #ffc107;
}
.purchase-picker__table tbody tr {
  cursor: pointer;
}
.purchase-picker__table tbody tr.is-picked {
  background: #f3ecfa;
}
.purchase-picker__table tbody tr.is-added {
  cursor: default;
  opacity: 0.6;
}
.purchase-picker__table th,
.purchase-picker__table td {
  vertical-align: middle;
}
.purchase-picker__check {
  width: 34px;
  text-align: center;
}
.purchase-picker__qty {
  width: 84px;
}
.purchase-picker__foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid #e4e7ee;
  font-size: 13px;
}
.purchase-picker__per-page {
  width: 70px;
}

.purchase-product-search {
  position: relative;
}

.purchase-search-control {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 48px;
  border: 1px solid #d7dce3;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.purchase-search-control.is-focused {
  border-color: #663399;
  box-shadow: 0 0 0 3px rgba(102, 51, 153, 0.12), 0 10px 24px rgba(15, 23, 42, 0.06);
}

.purchase-search-icon {
  flex: 0 0 44px;
  color: #7b8190;
  text-align: center;
  font-size: 15px;
}

.purchase-search-input {
  width: 100%;
  min-width: 0;
  height: 46px;
  padding: 0 82px 0 0;
  border: 0;
  outline: none;
  color: #1f2937;
  background: transparent;
  font-size: 14px;
  line-height: 46px;
}

.purchase-search-input::placeholder {
  color: #8a93a3;
}

.purchase-search-clear {
  position: absolute;
  right: 42px;
  top: 50%;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #f1f3f7;
  color: #697386;
  transition: background 0.16s ease, color 0.16s ease;
  transform: translateY(-50%);
}

.purchase-search-clear:hover,
.purchase-search-clear:focus {
  background: #e7eaf0;
  color: #1f2937;
  outline: none;
}

.purchase-search-spinner {
  position: absolute;
  right: 14px;
  top: 50%;
  width: 18px;
  height: 18px;
  border: 2px solid #e6e8ef;
  border-top-color: #663399;
  border-radius: 50%;
  animation: purchaseSearchSpin 0.7s linear infinite;
  transform: translateY(-50%);
}

.purchase-product-results {
  width: 100%;
  max-height: 430px;
  margin-top: 10px;
  overflow-y: auto;
  border: 1px solid #e4e7ec;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.08);
}

.purchase-product-result {
  width: 100%;
  display: grid;
  grid-template-columns: 54px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  padding: 11px 14px;
  border: 0;
  border-bottom: 1px solid #eef1f5;
  background: #ffffff;
  color: #1f2937;
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease, box-shadow 0.16s ease;
}

.purchase-product-result:last-of-type {
  border-bottom: 0;
}

.purchase-product-result:hover,
.purchase-product-result:focus,
.purchase-product-result.is-active {
  background: #f8f5fb;
  outline: none;
}

.purchase-product-result.is-active {
  box-shadow: inset 3px 0 0 #663399;
}

.purchase-product-thumb {
  width: 46px;
  height: 46px;
  overflow: hidden;
  border: 1px solid #edf0f4;
  border-radius: 8px;
  background: #f7f8fb;
}

.purchase-product-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.purchase-product-main {
  min-width: 0;
  display: grid;
  gap: 4px;
}

.purchase-product-name {
  color: #1f2937;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.25;
}

.purchase-product-code {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  color: #667085;
  font-size: 12px;
  line-height: 1.3;
}

.purchase-product-code strong {
  color: #3f4654;
  font-weight: 700;
}

.purchase-product-meta {
  display: grid;
  gap: 4px;
  justify-items: end;
  color: #2f3542;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 700;
}

.purchase-product-meta small {
  color: #667085;
  font-size: 12px;
  font-weight: 600;
}

.purchase-product-state {
  margin-top: 10px;
  padding: 16px;
  border: 1px dashed #d7dce3;
  border-radius: 10px;
  background: #fbfcfe;
  color: #667085;
  font-size: 13px;
  text-align: center;
}

.purchase-product-results .purchase-product-state {
  margin: 0;
  border: 0;
  border-radius: 10px;
}

.purchase-product-load-more {
  width: 100%;
  min-height: 42px;
  border: 0;
  border-top: 1px solid #eef1f5;
  background: #fbfcfe;
  color: #663399;
  font-size: 13px;
  font-weight: 700;
}

.purchase-product-load-more:hover,
.purchase-product-load-more:focus {
  background: #f8f5fb;
  outline: none;
}

.purchase-product-name mark,
.purchase-product-code mark {
  padding: 0 2px;
  border-radius: 3px;
  background: #fff3cd;
  color: inherit;
}

@keyframes purchaseSearchSpin {
  from {
    transform: translateY(-50%) rotate(0deg);
  }
  to {
    transform: translateY(-50%) rotate(360deg);
  }
}

@media (max-width: 767px) {
  .purchase-product-result {
    grid-template-columns: 46px minmax(0, 1fr);
    gap: 10px;
    padding: 10px;
  }

  .purchase-product-thumb {
    width: 40px;
    height: 40px;
  }

  .purchase-product-meta {
    grid-column: 2;
    justify-items: start;
    white-space: normal;
  }
}
</style>
