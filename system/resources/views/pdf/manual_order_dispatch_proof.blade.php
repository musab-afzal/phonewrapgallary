<!DOCTYPE html>
<html lang="en">
   <head>
      <meta charset="utf-8">
      <title>Dispatch Proof {{$dispatch['dispatch_number']}}</title>
      <link rel="stylesheet" href="{{asset('/css/pdf_style.css')}}" media="all" />
      <link rel="stylesheet" href="{{asset('/css/manual_order_pdf.css')}}" media="all" />
   </head>

   <body>
      <header class="clearfix">
         <div id="logo">
            <img src="{{asset('/images/'.$setting['logo'])}}">
         </div>
         <div id="company">
            <div><strong> Dispatch # : </strong> {{$dispatch['dispatch_number']}}</div>
            <div><strong> Order # : </strong> {{$order['order_number']}}</div>
            <div><strong> Dispatch Date : </strong> {{$dispatch['dispatch_date']}}</div>
         </div>
         <div id="Title-heading">
            Dispatch Proof
         </div>
      </header>
      <main>
         <div id="details" class="clearfix">
            <div id="client">
               <table class="table-sm">
                  <thead>
                     <tr>
                        <th class="desc">Delivery To</th>
                     </tr>
                  </thead>
                  <tbody>
                     <tr>
                        <td>
                           <div><strong>Customer :</strong> {{$order['customer_name']}}</div>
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
                        <th class="desc">Courier Info</th>
                     </tr>
                  </thead>
                  <tbody>
                     <tr>
                        <td>
                           <div><strong>Courier :</strong> {{$dispatch['courier_name'] ?: '-'}}</div>
                           <div><strong>Service :</strong> {{$dispatch['courier_service'] ?: '-'}}</div>
                           <div><strong>Tracking # :</strong> {{$dispatch['tracking_number'] ?: '-'}}</div>
                           @if($dispatch['expected_delivery_date'])<div><strong>Expected Delivery :</strong> {{$dispatch['expected_delivery_date']}}</div>@endif
                        </td>
                     </tr>
                  </tbody>
               </table>
            </div>
         </div>

         <div class="clearfix" style="padding:10px 0;">
            <span class="mo-badge">Parcels: {{$dispatch['parcel_count']}}</span>
            @if($dispatch['package_weight'])<span class="mo-badge">Weight: {{$dispatch['package_weight']}} kg</span>@endif
            @if($dispatch['cod_amount'] > 0)<span class="mo-badge">COD Amount: {{number_format($dispatch['cod_amount'],2)}}</span>@endif
         </div>

         <div id="details_inv">
            <table  class="table-sm">
               <thead>
                  <tr>
                     <th>PRODUCT</th>
                     <th>QUANTITY</th>
                  </tr>
               </thead>
               <tbody>
                  @foreach ($order['items'] as $item)
                  <tr>
                     <td>{{$item['name']}}</td>
                     <td>{{number_format($item['quantity'],2)}}</td>
                  </tr>
                  @endforeach
                  <tr>
                     <td><strong>Total Quantity</strong></td>
                     <td><strong>{{number_format(collect($order['items'])->sum('quantity'),2)}}</strong></td>
                  </tr>
               </tbody>
            </table>
         </div>

         @if($dispatch['dispatch_notes'])
         <div class="clearfix" style="clear:both;padding-top:10px;">
            <strong>Dispatch Notes:</strong> {{$dispatch['dispatch_notes']}}
         </div>
         @endif

         <div class="clearfix" style="clear:both;padding-top:20px;">
            This slip certifies that the parcel(s) listed above were handed over for delivery.
         </div>

         <div class="mo-signature-row clearfix">
            <div class="mo-signature-box">
               <div class="mo-signature-line">Dispatched By<br>{{$dispatched_by}}</div>
            </div>
            <div class="mo-signature-box">
               <div class="mo-signature-line">Courier Representative<br>&amp; Signature</div>
            </div>
            <div class="mo-signature-box">
               <div class="mo-stamp-box">Company Stamp</div>
            </div>
         </div>
         <div class="mo-signature-row clearfix">
            <div class="mo-signature-box">
               <div class="mo-signature-line">Customer / Receiver Signature</div>
            </div>
         </div>

         <div id="signature">
            Generated on {{$generated_at}}
         </div>
      </main>
   </body>
</html>
