export default () => ({
 database: {
  url: process.env.DATABASE_URL,
 },
 jwt: {
  secret: process.env.JWT_SECRET,
  expiration: process.env.JWT_EXPIRATION,
 },
 cloudinary: {
  cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  apiKey: process.env.CLOUDINARY_API_KEY,
  apiSecret: process.env.CLOUDINARY_API_SECRET,
 },
 paystack: {
  secretKey: process.env.PAYSTACK_SECRET_KEY,
  publicKey: process.env.PAYSTACK_PUBLIC_KEY,
  webhookSecret: process.env.PAYSTACK_WEBHOOK_SECRET,
 },
 mail: {
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT ? parseInt(process.env.MAIL_PORT, 10) : 2525,
  user: process.env.MAIL_USER,
  pass: process.env.MAIL_PASSWORD,
  from: process.env.MAIL_FROM,
 },
 app: {
  frontendUrl: process.env.FRONTEND_URL,
 }
});
