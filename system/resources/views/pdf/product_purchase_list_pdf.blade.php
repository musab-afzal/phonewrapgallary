<!DOCTYPE html>
<html lang="en">
   <head>
      <meta charset="utf-8">
      <title>Product Purchase List {{$list['list_number']}}</title>
      <style>
         @page { margin: 24px; }
         body { font-family: DejaVu Sans, Arial, sans-serif; color: #222; font-size: 12px; line-height: 1.45; }
         header { position: relative; border-bottom: 2px solid #663399; padding-bottom: 14px; margin-bottom: 18px; }
         #logo { float: left; width: 120px; }
         #logo img { max-width: 110px; max-height: 70px; }
         #company { float: right; width: 230px; text-align: right; color: #444; }
         #Title-heading { clear: both; padding-top: 12px; font-size: 22px; font-weight: bold; color: #663399; text-transform: uppercase; }
         .clearfix:after { content: ""; display: table; clear: both; }
         .info-grid { display: table; width: 100%; margin-bottom: 16px; }
         .info-card { display: table-cell; width: 50%; vertical-align: top; padding-right: 10px; }
         .info-card h3 { margin: 0; padding: 8px 10px; background: #f3eef8; color: #37204f; font-size: 12px; text-transform: uppercase; }
         .info-card div.content { border: 1px solid #e1d8eb; border-top: 0; min-height: 82px; padding: 10px; }
         .ppl-reference, .ppl-notes { clear: both; margin: 16px 0; font-size: 12px; }
         .ppl-notes p { margin: 6px 0 0; line-height: 1.5; }
         table { width: 100%; border-collapse: collapse; }
         .ppl-items th { background: #663399; color: #fff; padding: 8px; border: 1px solid #663399; font-size: 11px; text-align: left; }
         .ppl-items td { padding: 8px; border: 1px solid #ddd; vertical-align: top; }
         .ppl-items th:first-child, .ppl-items td:first-child { width: 38px; text-align: center; }
         .ppl-items th:nth-child(5), .ppl-items td:nth-child(5) { width: 90px; text-align: right; }
         #total { width: 260px; margin-left: auto; margin-top: 14px; }
         #total td { padding: 7px 8px; border: 1px solid #ddd; }
         #total td:first-child { background: #f8f6fb; font-weight: bold; }
         .ppl-signatures { clear: both; display: table; width: 100%; margin-top: 70px; }
         .ppl-signatures div { display: table-cell; width: 50%; padding-right: 40px; }
         .ppl-signatures span { display: block; border-top: 1px solid #444; padding-top: 8px; font-size: 12px; color: #555; }
         .ppl-signatures strong { display: block; margin-top: 4px; font-size: 13px; }
         #signature { clear: both; margin-top: 26px; color: #666; font-size: 11px; }
      </style>
   </head>
   <body>
      <header class="clearfix">
         <div id="logo">
            @if($logo_src)
               <img src="{{$logo_src}}">
            @endif
         </div>
         <div id="company">
            <div><strong>Date :</strong> {{$list['list_date']}}</div>
            <div><strong>List # :</strong> {{$list['list_number']}}</div>
            <div><strong>Status :</strong> {{ucwords($list['status'])}}</div>
         </div>
         <div id="Title-heading">New Product Purchase List</div>
      </header>
      <main>
         <div class="info-grid">
            <div class="info-card">
               <h3>Supplier Info</h3>
               <div class="content">
                  @if($list['supplier'])
                     <div><strong>Name :</strong> {{$list['supplier']['name']}}</div>
                     @if($list['supplier']['phone'])<div><strong>Phone :</strong> {{$list['supplier']['phone']}}</div>@endif
                     @if($list['supplier']['email'])<div><strong>Email :</strong> {{$list['supplier']['email']}}</div>@endif
                     @if($list['supplier']['adresse'])<div><strong>Address :</strong> {{$list['supplier']['adresse']}}</div>@endif
                  @else
                     <div>No supplier selected</div>
                  @endif
               </div>
            </div>
            <div class="info-card">
               <h3>Company Info</h3>
               <div class="content">
                  @if($setting)
                     <div><strong>{{$setting->CompanyName}}</strong></div>
                     <div><strong>Phone :</strong> {{$setting->CompanyPhone}}</div>
                     <div><strong>Email :</strong> {{$setting->email}}</div>
                     <div><strong>Address :</strong> {{$setting->CompanyAdress}}</div>
                  @endif
               </div>
            </div>
         </div>

         @if($list['title'])
            <div class="ppl-reference"><strong>Reference :</strong> {{$list['title']}}</div>
         @endif

         <div id="details_inv">
            <table class="table-sm ppl-items">
               <thead>
                  <tr>
                     <th>SR</th>
                     <th>PRODUCT NAME</th>
                     <th>CATEGORY</th>
                     <th>COLOUR</th>
                     <th>QUANTITY</th>
                     <th>ITEM NOTES</th>
                  </tr>
               </thead>
               <tbody>
                  @foreach ($list['items'] as $item)
                     <tr>
                        <td>{{$item['serial']}}</td>
                        <td>{{$item['product_name']}}</td>
                        <td>{{$item['category_name'] ?: '-'}}</td>
                        <td>{{$item['color_name'] ?: '-'}}</td>
                        <td>{{number_format($item['quantity'], 2)}}</td>
                        <td>{{$item['notes'] ?: '-'}}</td>
                     </tr>
                  @endforeach
               </tbody>
            </table>
         </div>

         <div id="total">
            <table>
               <tr>
                  <td>Total Products</td>
                  <td>{{$list['total_products']}}</td>
               </tr>
               <tr>
                  <td>Total Quantity</td>
                  <td>{{number_format($list['total_quantity'], 2)}}</td>
               </tr>
            </table>
         </div>

         <div class="ppl-notes">
            <strong>Additional Note:</strong>
            <p>{{$list['notes']}}</p>
         </div>

         <div class="ppl-signatures">
            <div>
               <span>Prepared By</span>
               <strong>{{$list['created_by']}}</strong>
            </div>
            <div>
               <span>Supplier Signature</span>
               <strong>&nbsp;</strong>
            </div>
         </div>

         <div id="signature">
            Generated by {{$generated_by}} on {{$generated_at}}
            @if($setting && $setting->is_invoice_footer && $setting->invoice_footer !== null)
               <p>{{$setting->invoice_footer}}</p>
            @endif
         </div>
      </main>
   </body>
</html>
