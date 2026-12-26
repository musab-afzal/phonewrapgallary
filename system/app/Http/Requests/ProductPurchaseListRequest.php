<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductPurchaseListRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'list_date' => ['required', 'date'],
            'provider_id' => [
                'nullable',
                Rule::exists('providers', 'id')->where(function ($query) {
                    $query->whereNull('deleted_at');
                    if ($this->user()) {
                        $query->where('user_id', $this->user()->id);
                    }
                }),
            ],
            'title' => ['nullable', 'string', 'max:191'],
            'notes' => ['required', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_name' => ['required', 'string', 'max:191'],
            'items.*.category_name' => ['nullable', 'string', 'max:128'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
            'items.*.color_name' => ['nullable', 'string', 'max:128'],
            'items.*.notes' => ['nullable', 'string', 'max:1000'],
            'items.*.sort_order' => ['nullable', 'integer'],
        ];
    }

    public function messages()
    {
        return [
            'notes.required' => 'Additional note is required.',
            'items.required' => 'Add at least one product before saving.',
            'items.min' => 'Add at least one product before saving.',
            'items.*.product_name.required' => 'Product name is required.',
            'items.*.quantity.required' => 'Quantity is required.',
            'items.*.quantity.gt' => 'Quantity must be greater than zero.',
        ];
    }
}
