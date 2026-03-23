interface OrderConfirmationData {
 firstName: string;
 orderId: string;
 totalAmount: number;
 items: {
  productName: string;
  variantSku: string;
  quantity: number;
  unitPrice: number;
 }[];
 shippingAddress: {
  street: string;
  city: string;
  state: string;
  country: string;
 };
}

export const orderConfirmationTemplate = (data: OrderConfirmationData): string => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation - Cilla's Wears</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 0;">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background-color:#000000;padding:32px;text-align:center;">
              <h1 style="color:#B8860B;margin:0;font-size:28px;letter-spacing:4px;">CILLA'S WEARS</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 32px;">
              <h2 style="color:#000000;font-size:22px;margin-bottom:16px;">Thank you for your order, ${data.firstName}.</h2>
              <p style="color:#555555;font-size:16px;line-height:1.6;margin-bottom:16px;">Your order <strong>#${data.orderId.substring(0, 8).toUpperCase()}</strong> has been received.</p>
              
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:24px 0;">
                <thead>
                  <tr>
                    <th style="text-align:left;padding:12px;border-bottom:1px solid #ddd;">Product</th>
                    <th style="text-align:left;padding:12px;border-bottom:1px solid #ddd;">SKU</th>
                    <th style="text-align:right;padding:12px;border-bottom:1px solid #ddd;">Qty</th>
                    <th style="text-align:right;padding:12px;border-bottom:1px solid #ddd;">Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.items.map(item => `
                    <tr>
                      <td style="padding:12px;border-bottom:1px solid #eee;">${item.productName}</td>
                      <td style="padding:12px;border-bottom:1px solid #eee;">${item.variantSku}</td>
                      <td style="text-align:right;padding:12px;border-bottom:1px solid #eee;">${item.quantity}</td>
                      <td style="text-align:right;padding:12px;border-bottom:1px solid #eee;">NGN ${item.unitPrice.toLocaleString()}</td>
                    </tr>
                  `).join('')}
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="3" style="text-align:right;padding:12px;font-weight:bold;">Total:</td>
                    <td style="text-align:right;padding:12px;font-weight:bold;">NGN ${data.totalAmount.toLocaleString()}</td>
                  </tr>
                </tfoot>
              </table>
              
              <h3 style="margin:24px 0 16px 0;font-size:18px;">Shipping Address</h3>
              <address style="color:#555555;font-size:16px;line-height:1.6;font-style:normal;">
                ${data.shippingAddress.street}<br>
                ${data.shippingAddress.city}, ${data.shippingAddress.state}<br>
                ${data.shippingAddress.country}
              </address>
              
              <p style="color:#555555;font-size:16px;line-height:1.6;margin-top:32px;">
                We will notify you once your payment is confirmed.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#000000;padding:24px 32px;text-align:center;">
              <p style="color:#A9A9A9;font-size:12px;margin:0;">
                © ${new Date().getFullYear()} Cilla's Wears. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;