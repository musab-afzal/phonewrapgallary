<!DOCTYPE html>
<html lang="en">
   <head>
      <meta charset="utf-8">
      <title>Order {{$order['order_number']}}</title>
      <link rel="stylesheet" href="{{asset('/css/pdf_style.css')}}" media="all" />
      <link rel="stylesheet" href="{{asset('/css/manual_order_pdf.css')}}" media="all" />
   </head>

   <body>
      <header class="clearfix">
         <div id="logo">
            <img src="{{asset('/images/'.$setting['logo'])}}">
         </div>
         <div id="company">
            <div><strong> Date : </strong>{{$order['order_date']}}</div>
            <div><strong> Order # : </strong> {{$order['order_number']}}</div>
            <div><strong> Status : </strong> {{ucwords(str_replace('_',' ',$order['order_status']))}}</div>
            <div><strong> Payment Status : </strong> {{ucwords(str_replace('_',' ',$order['payment_status']))}}</div>
         </div>
         <div id="Title-heading">
            Order Slip
         </div>
      </header>
      <main>
         <div id="details" class="clearfix">
            <div id="client">
               <table class="table-sm">
                  <thead>
                     <tr>
                        <th class="desc">Customer Info</th>
                     </tr>
                  </thead>
                  <tbody>
                     <tr>
                        <td>
                           <div><strong>Full Name :</strong> {{$order['customer_name']}}</div>
                           <div><strong>Phone :</strong> {{$order['customer_phone']}}</div>
                           @if($order['client_email'])<div><strong>Email :</strong>  {{$order['client_email']}}</div>@endif
                           <div><strong>Shipping Address :</strong> {{$order['shipping_address']}}</div>
                           @if($order['city'])<div><strong>City :</strong> {{$order['city']}}</div>@endif
                           @if($order['area'])<div><strong>Area :</strong> {{$order['area']}}</div>@endif
                           @if($order['postal_code'])<div><strong>Postal Code :</strong> {{$order['postal_code']}}</div>@endif
                        </td>
                     </tr>
                  </tbody>
               </table>
            </div>
            <div id="invoice">
               <table class="table-sm">
                  <thead>
                     <tr>
                        <th class="desc">Company Info</th>
                     </tr>
                  </thead>
                  <tbody>
                     <tr>
                        <td>
                           <div id="comp">{{$setting['CompanyName']}}</div>
                           <div><strong>Phone :</strong>  {{$setting['CompanyPhone']}}</div>
                           <div><strong>Email :</strong>  {{$setting['email']}}</div>
                           <div><strong>Address :</strong>  {{$setting['CompanyAdress']}}</div>
                        </td>
                     </tr>
                  </tbody>
               </table>
            </div>
         </div>
         <div id="details_inv">
            <table  class="table-sm">
               <thead>
                  <tr>
                     <th>PRODUCT</th>
                     <th>UNIT PRICE</th>
                     <th>QUANTITY</th>
                     <th>DISCOUNT</th>
                     <th>TAX</th>
                     <th>TOTAL</th>
                  </tr>
               </thead>
               <tbody>
                  @foreach ($order['items'] as $item)
                  <tr>
                     <td>
                        <span>{{$item['code']}} ({{$item['name']}})</span>
                     </td>
                     <td>{{number_format($item['unit_price'],2)}} </td>
                     <td>{{number_format($item['quantity'],2)}}</td>
                     <td>{{number_format($item['discount_amount'],2)}} </td>
                     <td>{{number_format($item['tax_amount'],2)}} </td>
                     <td>{{number_format($item['line_total'],2)}} </td>
                  </tr>
                  @endforeach
               </tbody>
            </table>
         </div>
         <div id="total">
            <table>
               <tr>
                  <td>Subtotal</td>
                  <td>{{$symbol}} {{number_format($order['subtotal'],2)}} </td>
               </tr>
               <tr>
                  <td>Discount</td>
                  <td>{{$symbol}} {{number_format($order['discount_amount'],2)}} </td>
               </tr>
               <tr>
                  <td>Tax</td>
                  <td>{{$symbol}} {{number_format($order['tax_amount'],2)}} </td>
               </tr>
               <tr>
                  <td>Shipping</td>
                  <td>{{$symbol}} {{number_format($order['shipping_charges'],2)}} </td>
               </tr>
               <tr>
                  <td>Grand Total</td>
                  <td>{{$symbol}} {{number_format($order['grand_total'],2)}} </td>
               </tr>
               <tr>
                  <td>Paid Amount</td>
                  <td>{{$symbol}} {{number_format($order['paid_amount'],2)}} </td>
               </tr>
               <tr>
                  <td>Due / COD</td>
                  <td>{{$symbol}} {{number_format($order['due_amount'],2)}} </td>
               </tr>
               @if($order['payment_method'])
               <tr>
                  <td>Payment Method</td>
                  <td>{{ucwords($order['payment_method'])}}</td>
               </tr>
               @endif
            </table>
         </div>
         @if($order['order_notes'])
         <div class="clearfix" style="clear:both;padding-top:20px;">
            <strong>Order Notes:</strong> {{$order['order_notes']}}
         </div>
         @endif
         <div id="signature">
            Generated by {{$generated_by}} on {{$generated_at}}
            @if($setting['is_invoice_footer'] && $setting['invoice_footer'] !== null)
               <p>{{$setting['invoice_footer']}}</p>
            @endif
         </div>
      </main>
   </body>
</html>
