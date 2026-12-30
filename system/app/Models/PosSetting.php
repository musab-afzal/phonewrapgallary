<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class PosSetting extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'user_id', 'note_customer', 'show_note', 'show_barcode', 'show_discount', 'show_customer',
         'show_email','show_phone','show_address','is_printable','show_Warehouse',
        'printer_type', 'paper_size', 'font_size', 'invoice_title', 'invoice_company_name',
        'invoice_phone', 'invoice_email', 'invoice_address', 'invoice_header', 'invoice_terms',
        'show_logo', 'show_company_name', 'show_invoice_no', 'show_date', 'show_cashier',
        'show_payments', 'show_item_code',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'show_note' => 'integer',
        'show_barcode' => 'integer',
        'show_discount' => 'integer',
        'show_customer' => 'integer',
        'show_Warehouse' => 'integer',
        'show_email' => 'integer',
        'show_phone' => 'integer',
        'show_address' => 'integer',
        'is_printable' => 'integer',
        'show_logo' => 'integer',
        'show_company_name' => 'integer',
        'show_invoice_no' => 'integer',
        'show_date' => 'integer',
        'show_cashier' => 'integer',
        'show_payments' => 'integer',
        'show_item_code' => 'integer',
    ];


}
