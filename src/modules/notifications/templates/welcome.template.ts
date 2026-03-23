export const welcomeTemplate = (firstName: string): string => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Cilla's Wears</title>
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
              <h2 style="color:#000000;font-size:22px;margin-bottom:16px;">Welcome, ${firstName}.</h2>
              <p style="color:#555555;font-size:16px;line-height:1.6;margin-bottom:24px;">
                You are now part of something intentional. Cilla's Wears is more than
                fashion — it is a celebration of African identity, culture, and craft.
              </p>
              <p style="color:#555555;font-size:16px;line-height:1.6;margin-bottom:32px;">
                Explore our latest collections and find pieces that tell your story.
              </p>
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background-color:#B8860B;border-radius:4px;">
                    <a href="${process.env.FRONTEND_URL}/shop"
                      style="display:inline-block;padding:14px 32px;color:#ffffff;
                      text-decoration:none;font-size:14px;letter-spacing:2px;
                      font-weight:bold;">
                      EXPLORE THE COLLECTION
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