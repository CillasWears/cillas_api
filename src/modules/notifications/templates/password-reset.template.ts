export function passwordResetTemplate(data: PasswordResetData): string {
 return `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      .header {
        background-color: #000;
        color: #FFD700;
        padding: 20px;
        text-align: center;
      }
      .button {
        background-color: #FFD700;
        color: #000;
        padding: 10px 20px;
        text-decoration: none;
        border-radius: 5px;
        font-weight: bold;
        display: inline-block;
      }
      .footer {
        font-size: 12px;
        color: #666;
        text-align: center;
        margin-top: 30px;
      }
    </style>
  </head>
  <body>
    <div class="header">
      <h1>Cilla's Wears</h1>
    </div>

    <div style="padding: 20px;">
      <p>Hello, ${data.firstName}.</p>
      <p>We received a request to reset your password.</p>
      <p>
        <a href="${data.resetUrl}" class="button">RESET MY PASSWORD</a>
      </p>
      <p>This link will expire in ${data.expiryMinutes} minutes.</p>
      <p>If you did not request a password reset, please ignore this email. Your account remains secure.</p>
    </div>

    <div class="footer">
      <p>© ${new Date().getFullYear()} Cilla's Wears. All rights reserved.</p>
    </div>
  </body>
  </html>
  `;
}

interface PasswordResetData {
 firstName: string;
 resetUrl: string;
 expiryMinutes: number;
}