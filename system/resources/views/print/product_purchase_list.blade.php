<!DOCTYPE html>
<html lang="en">
   <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Print {{$list['list_number']}}</title>
      <style>
         body { margin: 0; background: #f3f4f6; color: #1f2937; font-family: Arial, sans-serif; font-size: 13px; }
         .page { width: 210mm; min-height: 297mm; margin: 18px auto; padding: 18mm; background: #fff; box-shadow: 0 10px 30px rgba(15, 23, 42, .16); }
         .toolbar { width: 210mm; margin: 18px auto 0; display: flex; justify-content: flex-end; gap: 8px; }
         .toolbar button { border: 0; border-radius: 6px; padding: 9px 14px; background: #663399; color: #fff; cursor: pointer; font-weight: 700; }
         header { border-bottom: 2px solid #663399; padding-bottom: 14px; margin-bottom: 18px; }
         .top { display: flex; justify-content: space-between; gap: 16px; }
         .logo img { max-width: 120px; max-height: 72px; }
         .meta { text-align: right; color: #4b5563; }
         h1 { margin: 12px 0 0; color: #663399; font-size: 24px; text-transform: uppercase; }
         .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
         .info-card { border: 1px solid #e1d8eb; }
         .info-card h3 { margin: 0; padding: 9px 10px; background: #f3eef8; color: #37204f; font-size: 12px; text-transform: uppercase; }
         .info-card .content { min-height: 82px; padding: 10px; }
         .reference, .notes { margin: 16px 0; }
         table { width: 100%; border-collapse: collapse; }
         th { background: #663399; color: #fff; padding: 8px; border: 1px solid #663399; text-align: left; font-size: 12px; }
         td { padding: 8px; border: 1px solid #ddd; vertical-align: top; }
         th:first-child, td:first-child { width: 38px; text-align: center; }
         th:nth-child(5), td:nth-child(5) { text-align: right; width: 90px; }
         .totals { width: 280px; margin: 14px 0 0 auto; }
         .totals td:first-child { background: #f8f6fb; font-weight: 700; text-align: left; }
         .signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 50px; margin-top: 70px; }
         .signatures span { display: block; border-top: 1px solid #444; padding-top: 8px; color: #555; }
         .footer { margin-top: 28px; color: #6b7280; font-size: 11px; }
         @page { size: A4; margin: 12mm; }
         @media print {
            body { background: #fff; }
            .toolbar { display: none; }
            .page { width: auto; min-height: auto; margin: 0; padding: 0; box-shadow: none; }
         }
         @media (max-width: 800px) {
            .toolbar, .page { width: auto; margin: 10px; }
            .page { padding: 16px; }
            .info-grid, .signatures { grid-template-columns: 1fr; }
            .top { flex-direction: column; }
            .meta { text-align: left; }
         }
      </style>
   </head>
   <body>
      <div class="toolbar">
         <button type="button" onclick="window.print()">Print List</button>
      </div>
      <div class="page">
         <header>
            <div class="top">
               <div class="logo">
                  @if($logo_src)
                     <img src="{{$logo_src}}" alt="">
                  @endif
               </div>
               <div class="meta">
                  <div><strong>Date:</strong> {{$list['list_date']}}</div>
                  <div><strong>List #:</strong> {{$list['list_number']}}</div>
                  <div><strong>Status:</strong> {{ucwords($list['status'])}}</div>
               </div>
            </div>
            <h1>New Product Purchase List</h1>
         </header>

         <div class="info-grid">
            <div class="info-card">
               <h3>Supplier Info</h3>
               <div class="content">
                  @if($list['supplier'])
                     <div><strong>Name:</strong> {{$list['supplier']['name']}}</div>
                     @if($list['supplier']['phone'])<div><strong>Phone:</strong> {{$list['supplier']['phone']}}</div>@endif
                     @if($list['supplier']['email'])<div><strong>Email:</strong> {{$list['supplier']['email']}}</div>@endif
                     @if($list['supplier']['adresse'])<div><strong>Address:</strong> {{$list['supplier']['adresse']}}</div>@endif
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
                     <div><strong>Phone:</strong> {{$setting->CompanyPhone}}</div>
                     <div><strong>Email:</strong> {{$setting->email}}</div>
                     <div><strong>Address:</strong> {{$setting->CompanyAdress}}</div>
                  @endif
               </div>
            </div>
         </div>

         @if($list['title'])
            <div class="reference"><strong>Reference:</strong> {{$list['title']}}</div>
         @endif

         <table>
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
               @foreach($list['items'] as $item)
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

         <table class="totals">
            <tr>
               <td>Total Products</td>
               <td>{{$list['total_products']}}</td>
            </tr>
            <tr>
               <td>Total Quantity</td>
               <td>{{number_format($list['total_quantity'], 2)}}</td>
            </tr>
         </table>

         <div class="notes">
            <strong>Additional Note:</strong>
            <p>{{$list['notes']}}</p>
         </div>

         <div class="signatures">
            <div>
               <span>Prepared By</span>
               <strong>{{$list['created_by']}}</strong>
            </div>
            <div>
               <span>Supplier Signature</span>
               <strong>&nbsp;</strong>
            </div>
         </div>

         <div class="footer">Generated on {{$generated_at}}</div>
      </div>
      <script>
         window.addEventListener('load', function () {
            setTimeout(function () { window.print(); }, 250);
         });
      </script>
   </body>
</html>
