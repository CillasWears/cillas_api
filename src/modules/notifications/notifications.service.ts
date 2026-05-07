import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OnEvent } from '@nestjs/event-emitter';
import * as nodemailer from 'nodemailer';
import { PrismaService } from 'src/prisma/prisma.service';
import { welcomeTemplate } from './templates/welcome.template';
import { orderConfirmationTemplate } from './templates/order-confirmation.template';
import { paymentConfirmationTemplate } from './templates/payment-confirmation.template';


import { passwordResetTemplate } from './templates/password-reset.template';

@Injectable()
export class NotificationsService {
  @OnEvent('password.reset.requested')
  async handlePasswordResetRequested(event: {
    email: string;
    firstName: string;
    resetUrl: string;
    expiryMinutes: number;
  }): Promise<void> {
    await this.sendMail({
      to: event.email,
      subject: "Reset Your Cilla's Wears Password",
      html: passwordResetTemplate({
        firstName: event.firstName,
        resetUrl: event.resetUrl,
        expiryMinutes: event.expiryMinutes,
      }),
    });
  }
  private transporter: nodemailer.Transporter;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('mail.host'),
      port: this.configService.get('mail.port'),
      auth: {
        user: this.configService.get('mail.user'),
        pass: this.configService.get('mail.pass'),
      },
    });
  }

  private async sendMail(options: {
    to: string;
    subject: string;
    html: string;
  }): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.configService.get('mail.from'),
        to: options.to,
        subject: options.subject,
        html: options.html,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Failed to send email to ${options.to}:`, message);
    }
  }

  @OnEvent('user.registered')
  async handleUserRegistered(event: { email: string; firstName: string }): Promise<void> {
    await this.sendMail({
      to: event.email,
      subject: "Welcome to Cilla's Wears",
      html: welcomeTemplate(event.firstName),
    });
  }

  @OnEvent('order.created')
  async handleOrderCreated(event: {
    email: string;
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
  }): Promise<void> {
    await this.sendMail({
      to: event.email,
      subject: `Order Confirmed - #${event.orderId.substring(0, 8).toUpperCase()}`,
      html: orderConfirmationTemplate({
        firstName: event.firstName,
        orderId: event.orderId,
        totalAmount: event.totalAmount,
        items: event.items,
        shippingAddress: event.shippingAddress,
      }),
    });
  }

  @OnEvent('payment.verified')
  async handlePaymentVerified(event: {
    orderId: string;
    userId: string;
    reference: string;
    amount: number;
  }): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: event.userId },
      select: { email: true, firstName: true }
    });

    if (!user) {
      console.error(`Notifications: User not found for payment.verified event - userId: ${event.userId}`);
      return;
    }

    await this.sendMail({
      to: user.email,
      subject: `Payment Confirmed - #${event.orderId.substring(0, 8).toUpperCase()}`,
      html: paymentConfirmationTemplate({
        firstName: user.firstName,
        orderId: event.orderId,
        reference: event.reference,
        amount: event.amount,
      }),
    });
  }

  /**
   * LOCAL TESTING:
   * Use Mailtrap (https://mailtrap.io) for local email testing.
   * Sign up free → Inbox → SMTP Settings → copy credentials to .env:
   * MAIL_HOST=sandbox.smtp.mailtrap.io
   * MAIL_PORT=2525
   * MAIL_USER=your_mailtrap_user
   * MAIL_PASS=your_mailtrap_password
   * MAIL_FROM=noreply@cillaswears.com
   *
   * Emails will appear in your Mailtrap inbox without being delivered to real addresses.
   */
}