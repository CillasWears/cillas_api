interface PaymentConfirmationData {
 firstName: string;
 orderId: string;
 reference: string;
 amount: number;
}

export const paymentConfirmationTemplate = (data: PaymentConfirmationData): string => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Confirmation - Cilla's Wears</title>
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
              <h2 style="color:#000000;font-size:22px;margin-bottom:16px;">Payment confirmed, ${data.firstName}.</h2>
              
              <table width="100%" style="margin:24px 0;border-collapse:collapse;">
                <tr>
                  <td style="padding:8px 0;color:#555555;font-size:16px;">Reference:</td>
                  <td style="padding:8px 0;text-align:right;font-weight:bold;">${data.reference}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;color:#555555;font-size:16px;">Amount:</td>
                  <td style="padding:8px 0;text-align:right;font-weight:bold;">NGN ${data.amount.toLocaleString()}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;color:#555555;font-size:16px;">Order ID:</td>
                  <td style="padding:8px 0;text-align:right;">#${data.orderId.substring(0, 8).toUpperCase()}</td>
                </tr>
              </table>
              
              <p style="color:#555555;font-size:16px;line-height:1.6;margin-bottom:32px;">
                Your order is now being processed. We will update you once it ships.
              </p>
              
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background-color:#B8860B;border-radius:4px;">
                    <a href="${process.env.FRONTEND_URL}/orders/${data.orderId}"
                      style="display:inline-block;padding:14px 32px;color:#ffffff;
                      text-decoration:none;font-size:14px;letter-spacing:2px;
                      font-weight:bold;">
                      VIEW ORDER STATUS
                    </a>
                  </td>
                </tr>
              </table>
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