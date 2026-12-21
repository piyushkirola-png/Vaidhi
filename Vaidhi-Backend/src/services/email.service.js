const nodemailer = require("nodemailer");
const { buildInvoicePdf } = require("./invoice.service");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    throw new Error(
      "SMTP is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS in backend/.env",
    );
  }
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: String(process.env.SMTP_SECURE) === "true",
    auth: { user, pass },
  });
  return transporter;
}

function isConfigured() {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS,
  );
}

async function sendInvoiceEmail(order, items) {
  if (!isConfigured()) {
    console.warn("Invoice email skipped: SMTP is not configured");
    return { skipped: true };
  }
  if (!order?.customerEmail) {
    console.warn("Invoice email skipped: order has no customerEmail");
    return { skipped: true };
  }
  const pdfBuffer = await buildInvoicePdf(order, items);
  const from =
    process.env.SMTP_FROM ||
    `VAIDHI ENTERPRISES Makhana Co. <${process.env.SMTP_USER}>`;
  const isCod = order.paymentMethod === "cod";
  const subject = isCod
    ? `Order Confirmed (Cash on Delivery) - ${order.orderNumber}`
    : `Invoice for Order ${order.orderNumber}`;

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#222;line-height:1.6">
      <h2 style="color:#064E35;margin:0 0 12px">Thank you for your order!</h2>
      <p>Hi ${order.customerName},</p>
      <p>
        ${
          isCod
            ? `Your Cash on Delivery order <strong>${order.orderNumber}</strong> has been confirmed.`
            : `We have received your payment for order <strong>${order.orderNumber}</strong>.`
        }
        Your invoice is attached to this email as a PDF.
      </p>
      <p><strong>Order total:</strong> Rs. ${Number(order.totalAmount).toFixed(2)}</p>
      ${
        isCod
          ? `<p><strong>Amount due on delivery:</strong> Rs. ${Number(order.totalAmount).toFixed(2)}</p>`
          : ""
      }
      <p>You can view your order anytime in your account.</p>
      <p style="margin-top:24px">— Team VAIDHI ENTERPRISES Makhana Co.</p>
    </div>
  `;

  await getTransporter().sendMail({
    from,
    to: order.customerEmail,
    subject,
    html,
    attachments: [
      {
        filename: `invoice-${order.orderNumber}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });
  console.log(
    `Invoice emailed to ${order.customerEmail} for ${order.orderNumber}`,
  );
  return { sent: true };
}

const CONTACT_TO = process.env.CONTACT_EMAIL;

const SENDER_LABELS = {
  customer: "Customer",
  seller: "Seller",
  bulk_buyer: "Bulk Buyer",
  distributor: "Distributor",
  other: "Other",
};

async function sendContactEmail({
  name,
  email,
  phone,
  subject,
  message,
  senderType,
}) {
  if (!isConfigured()) {
    console.warn("Contact email skipped: SMTP is not configured");
    return { skipped: true };
  }

  const roleLabel = SENDER_LABELS[senderType] || "Customer";
  const from =
    process.env.SMTP_FROM || `VAIDHI Website <${process.env.SMTP_USER}>`;

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#222;line-height:1.6">
      <h2 style="color:#064E35;margin:0 0 12px">New contact enquiry</h2>
      <p><strong>Sender type:</strong> ${roleLabel}</p>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone || "—"}</p>
      <p><strong>Subject:</strong> ${subject || "—"}</p>
      <hr style="border:none;border-top:1px solid #ddd;margin:12px 0" />
      <p style="white-space:pre-wrap">${message}</p>
    </div>
  `;

  await getTransporter().sendMail({
    from,
    to: CONTACT_TO,
    replyTo: email,
    subject: `New enquiry [${roleLabel}] — ${subject || "Website contact"}`,
    html,
  });
  console.log(`Contact email sent to ${CONTACT_TO}`);
  return { sent: true };
}

module.exports = { sendInvoiceEmail, sendContactEmail, isConfigured };
