<!DOCTYPE html>
<html lang="en">
   <head>
      <meta charset="utf-8">
      <title>Packing Slip {{$order['order_number']}}</title>
      <link rel="stylesheet" href="{{asset('/css/pdf_style.css')}}" media="all" />
      <link rel="stylesheet" href="{{asset('/css/manual_order_pdf.css')}}" media="all" />
   </head>

   <body class="mo-no-price">
      <header class="clearfix">
         <div id="logo">
            <img src="{{asset('/images/'.$setting['logo'])}}">
         </div>
         <div id="company">
            <div><strong> Order # : </strong> {{$order['order_number']}}</div>
            <div><strong> Packing Slip # : </strong> PS-{{$order['order_number']}}</div>
            <div><strong> Warehouse : </strong> {{$order['warehouse_name']}}</div>
         </div>
         <div id="Title-heading">
            Packing Slip
         </div>
      </header>
      <main>
         <div id="details" class="clearfix">
            <div id="client">
               <table class="table-sm">
                  <thead>
                     <tr>
                        <th class="desc">Ship To</th>
                     </tr>
                  </thead>
                  <tbody>
                     <tr>
                        <td>
                           <div><strong>Full Name :</strong> {{$order['customer_name']}}</div>
                           <div><strong>Phone :</strong> {{$order['customer_phone']}}</div>
                           <div><strong>Address :</strong> {{$order['shipping_address']}}</div>
                        </td>
                     </tr>
                  </tbody>
               </table>
            </div>
            <div id="invoice">
               <table class="table-sm">
                  <thead>
                     <tr>
                        <th class="desc">{{$setting['CompanyName']}}</th>
                     </tr>
                  </thead>
                  <tbody>
                     <tr>
                        <td>
                           <div><strong>Parcel Count :</strong> ____________</div>
                           <div><strong>Packed By :</strong> ____________</div>
                           <div><strong>Packed Date :</strong> ____________</div>
                        </td>
                     </tr>
                  </tbody>
               </table>
            </div>
         </div>
         <div id="details_inv">
            <table  class="table-sm mo-packing-table">
               <thead>
                  <tr>
                     <th>PRODUCT</th>
                     <th>SKU</th>
                     <th>QTY ORDERED</th>
                     <th>QTY PACKED</th>
                     <th>PACKED</th>
                  </tr>
               </thead>
               <tbody>
                  @foreach ($order['items'] as $item)
                  <tr>
                     <td>{{$item['name']}}</td>
                     <td>{{$item['sku']}}</td>
                     <td>{{number_format($item['quantity'],2)}}</td>
                     <td>_______</td>
                     <td><span class="mo-checkbox"></span></td>
                  </tr>
                  @endforeach
               </tbody>
            </table>
         </div>

         <div class="clearfix" style="clear:both;padding-top:16px;">
            <strong>Packing Notes:</strong>
            <div style="border:1px solid #EEEEEE;min-height:50px;margin-top:6px;padding:6px;"></div>
         </div>

         <div class="mo-signature-row clearfix">
            <div class="mo-signature-box">
               <div class="mo-signature-line">Packed By / Date</div>
            </div>
            <div class="mo-signature-box">
               <div class="mo-signature-line">Checked By / Date</div>
            </div>
            <div class="mo-signature-box">
               <div class="mo-signature-line">Customer Signature</div>
            </div>
         </div>

         <div id="signature">
            Generated on {{$generated_at}} &middot; Prices are intentionally hidden on the packing slip.
         </div>
      </main>
   </body>
</html>
