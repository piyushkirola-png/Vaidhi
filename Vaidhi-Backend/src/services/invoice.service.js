const PDFDocument = require("pdfkit");
const fs = require("node:fs");
const path = require("node:path");

const GREEN = "#064E35";
const GOLD = "#C9A227";
const CREAM = "#F6EBD0";
const GREY = "#555555";
const LIGHT = "#E8E2D0";
const INK = "#222222";

function inr(amount) {
  return `Rs. ${Number(amount || 0).toFixed(2)}`;
}

function formatDate(value) {
  if (!value) return new Date().toLocaleDateString("en-IN");
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function buildInvoicePdf(order, items) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 40,
        info: {
          Title: `Invoice ${order.orderNumber}`,
          Author: "VAIDHI ENTERPRISES Makhana Co.",
        },
      });
      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const PAGE_W = doc.page.width;
      const PAGE_H = doc.page.height;
      const M = 40;
      const CONTENT_W = PAGE_W - M * 2;
      const RIGHT_X = PAGE_W - M;

      const companyName =
        process.env.INVOICE_COMPANY_NAME || "VAIDHI ENTERPRISES Makhana Co.";
      const companyAddress =
        process.env.INVOICE_COMPANY_ADDRESS ||
        "E/310 Naharpur Road, Gurugram, Haryana";
      const companyPhone =
        process.env.INVOICE_COMPANY_PHONE || "+91 9470432601";
      const companyEmail =
        process.env.INVOICE_COMPANY_EMAIL || "enterprisesvaidhi@gmail.com";
      const fssai = process.env.INVOICE_FSSAI || "";
      const gstin = process.env.INVOICE_GSTIN || "";

      const isCod = order.paymentMethod === "cod";
      const isPaid = order.paymentStatus === "paid";
      const statusLabel = isPaid
        ? "PAID"
        : isCod
          ? "COD - AMOUNT DUE ON DELIVERY"
          : String(order.paymentStatus || "").toUpperCase();

      doc.rect(0, 0, PAGE_W, 8).fill(GREEN);

      const HEADER_TOP = 32;

      // Left: Logo
      const LOGO_W = 76;
      const LOGO_H = 76;
      const logoPath = path.join(__dirname, "..", "..", "assets", "logo.png");
      let logoDrawn = false;
      if (fs.existsSync(logoPath)) {
        try {
          doc.image(logoPath, M, HEADER_TOP, {
            fit: [LOGO_W, LOGO_H],
            align: "center",
            valign: "center",
          });
          logoDrawn = true;
        } catch (err) {
          console.error("Invoice logo load failed:", err.message);
        }
      }
      if (!logoDrawn) {
        doc
          .rect(M, HEADER_TOP, LOGO_W, LOGO_H)
          .lineWidth(0.8)
          .strokeColor(LIGHT)
          .stroke();
        doc
          .fillColor(GREY)
          .font("Helvetica")
          .fontSize(8)
          .text("Add logo here", M, HEADER_TOP + LOGO_H / 2 - 4, {
            width: LOGO_W,
            align: "center",
          });
      }

      // Right: Company details
      const companyX = M + LOGO_W + 22;
      doc
        .fillColor(GREEN)
        .font("Helvetica-Bold")
        .fontSize(15)
        .text(companyName, companyX, HEADER_TOP + 2, {
          width: CONTENT_W - LOGO_W - 22,
        });

      doc
        .fillColor(INK)
        .font("Helvetica")
        .fontSize(9)
        .text(companyAddress, companyX, doc.y + 6, {
          width: CONTENT_W - LOGO_W - 22,
          lineGap: 2,
        });
      doc.text(`Phone: ${companyPhone}   |   Email: ${companyEmail}`, {
        width: CONTENT_W - LOGO_W - 22,
        lineGap: 2,
      });
      if (fssai || gstin) {
        const line = [];
        if (gstin) line.push(`GSTIN: ${gstin}`);
        if (fssai) line.push(`FSSAI Lic. No.: ${fssai}`);
        doc.text(line.join("   |   "), {
          width: CONTENT_W - LOGO_W - 22,
          lineGap: 2,
        });
      }

      // Divider under header
      let y = HEADER_TOP + LOGO_H + 14;
      doc
        .moveTo(M, y)
        .lineTo(RIGHT_X, y)
        .lineWidth(1.4)
        .strokeColor(GREEN)
        .stroke();

      y += 14;
      doc.rect(M, y, CONTENT_W, 30).fill(CREAM);
      doc
        .fillColor(GREEN)
        .font("Helvetica-Bold")
        .fontSize(15)
        .text("TAX INVOICE", M, y + 8, {
          width: CONTENT_W,
          align: "center",
          characterSpacing: 2,
        });

      y += 44;

      const addr = order.shippingAddress || {};
      const addressLines = [
        addr.houseNo,
        addr.street,
        addr.addressLine,
        `${addr.city || ""}, ${addr.state || ""} - ${addr.pincode || ""}`,
      ]
        .filter(Boolean)
        .join("\n");

      const LEFT_COL_W = CONTENT_W * 0.55;
      const RIGHT_COL_W = CONTENT_W - LEFT_COL_W;
      const BOX_PAD = 12;
      const BOX_H = 108;

      // Outer box
      doc
        .rect(M, y, CONTENT_W, BOX_H)
        .lineWidth(0.8)
        .strokeColor(LIGHT)
        .stroke();

      // Vertical divider
      const DIVIDER_X = M + LEFT_COL_W;
      doc
        .moveTo(DIVIDER_X, y)
        .lineTo(DIVIDER_X, y + BOX_H)
        .lineWidth(0.8)
        .strokeColor(LIGHT)
        .stroke();

      // Left column
      doc
        .fillColor(GREY)
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("BILLED TO", M + BOX_PAD, y + BOX_PAD, {
          characterSpacing: 1.5,
        });

      doc
        .fillColor(GREEN)
        .font("Helvetica-Bold")
        .fontSize(11)
        .text(order.customerName || "-", M + BOX_PAD, y + BOX_PAD + 14, {
          width: LEFT_COL_W - BOX_PAD * 2,
        });
      doc
        .fillColor(INK)
        .font("Helvetica")
        .fontSize(9)
        .text(addressLines, M + BOX_PAD, doc.y + 2, {
          width: LEFT_COL_W - BOX_PAD * 2,
          lineGap: 2,
        });
      doc.text(order.customerPhone || "", {
        width: LEFT_COL_W - BOX_PAD * 2,
        lineGap: 2,
      });
      doc.text(order.customerEmail || "", {
        width: LEFT_COL_W - BOX_PAD * 2,
        lineGap: 2,
      });

      // Right column
      const rx = DIVIDER_X + BOX_PAD;
      const rw = RIGHT_COL_W - BOX_PAD * 2;
      doc
        .fillColor(GREY)
        .font("Helvetica-Bold")
        .fontSize(8)
        .text("INVOICE DETAILS", rx, y + BOX_PAD, {
          width: rw,
          characterSpacing: 1.5,
        });

      const details = [
        ["Order No", order.orderNumber],
        ["Date", formatDate(order.createdAt)],
        [
          "Payment",
          isCod ? "Cash on Delivery" : String(order.paymentMethod || "-"),
        ],
        ["Status", statusLabel],
      ];
      let dy = y + BOX_PAD + 14;
      for (const [label, value] of details) {
        doc
          .fillColor(GREY)
          .font("Helvetica")
          .fontSize(9)
          .text(label, rx, dy, { width: rw * 0.42 });
        doc
          .fillColor(value === "PAID" ? GREEN : INK)
          .font(value === "PAID" ? "Helvetica-Bold" : "Helvetica")
          .text(String(value), rx + rw * 0.42, dy, {
            width: rw * 0.58,
            align: "right",
          });
        dy += 15;
      }

      y += BOX_H + 22;

      const COLS = {
        no: { x: M, w: 32 },
        item: { x: M + 32, w: 260 },
        qty: { x: M + 32 + 260, w: 60 },
        price: { x: M + 32 + 260 + 60, w: 90 },
        total: { x: M + 32 + 260 + 60 + 90, w: CONTENT_W - 32 - 260 - 60 - 90 },
      };
      const ROW_H = 24;
      const HEADER_H = 26;

      // Table header band
      doc.rect(M, y, CONTENT_W, HEADER_H).fill(GREEN);
      doc.fillColor("#FFFFFF").font("Helvetica-Bold").fontSize(9);
      doc.text("#", COLS.no.x + 8, y + 8, {
        width: COLS.no.w - 8,
        align: "left",
      });
      doc.text("ITEM", COLS.item.x + 8, y + 8, {
        width: COLS.item.w - 8,
        align: "left",
        characterSpacing: 1,
      });
      doc.text("QTY", COLS.qty.x, y + 8, {
        width: COLS.qty.w - 8,
        align: "right",
        characterSpacing: 1,
      });
      doc.text("PRICE", COLS.price.x, y + 8, {
        width: COLS.price.w - 8,
        align: "right",
        characterSpacing: 1,
      });
      doc.text("TOTAL", COLS.total.x, y + 8, {
        width: COLS.total.w - 8,
        align: "right",
        characterSpacing: 1,
      });

      // Vertical dividers in header
      const colLineXs = [COLS.item.x, COLS.qty.x, COLS.price.x, COLS.total.x];
      for (const lx of colLineXs) {
        doc
          .moveTo(lx, y)
          .lineTo(lx, y + HEADER_H)
          .lineWidth(0.5)
          .strokeColor("#FFFFFF")
          .stroke();
      }

      // Rows
      let rowY = y + HEADER_H;
      let index = 0;
      for (const item of items) {
        index += 1;
        const zebra = index % 2 === 0;
        const name = item.product_name || item.productName || "Item";
        const qty = Number(item.quantity);
        const price = Number(item.price);
        const total = Number(item.total);

        if (zebra) {
          doc.rect(M, rowY, CONTENT_W, ROW_H).fill("#FBF8F0");
        }

        doc.fillColor(INK).font("Helvetica").fontSize(9);
        doc.text(String(index), COLS.no.x + 8, rowY + 8, {
          width: COLS.no.w - 8,
          align: "left",
        });
        doc.text(name, COLS.item.x + 8, rowY + 8, {
          width: COLS.item.w - 16,
          align: "left",
          lineBreak: false,
          ellipsis: true,
        });
        doc.text(String(qty), COLS.qty.x, rowY + 8, {
          width: COLS.qty.w - 8,
          align: "right",
        });
        doc.text(inr(price), COLS.price.x, rowY + 8, {
          width: COLS.price.w - 8,
          align: "right",
        });
        doc.font("Helvetica-Bold").text(inr(total), COLS.total.x, rowY + 8, {
          width: COLS.total.w - 8,
          align: "right",
        });

        // Horizontal row line
        doc
          .moveTo(M, rowY + ROW_H)
          .lineTo(RIGHT_X, rowY + ROW_H)
          .lineWidth(0.4)
          .strokeColor(LIGHT)
          .stroke();

        for (const lx of colLineXs) {
          doc
            .moveTo(lx, rowY)
            .lineTo(lx, rowY + ROW_H)
            .lineWidth(0.4)
            .strokeColor(LIGHT)
            .stroke();
        }

        rowY += ROW_H;
      }

      doc
        .moveTo(M, rowY)
        .lineTo(RIGHT_X, rowY)
        .lineWidth(1)
        .strokeColor(GREEN)
        .stroke();

      rowY += 16;
      const SUMMARY_W = 240;
      const SUMMARY_X = RIGHT_X - SUMMARY_W;
      const LABEL_W = 130;
      const VALUE_W = SUMMARY_W - LABEL_W;
      const summaryRows = [
        ["Subtotal", inr(order.subtotal), false],
        [
          "Discount",
          order.discountAmount > 0 ? `- ${inr(order.discountAmount)}` : inr(0),
          false,
        ],
        ["Shipping", inr(order.shippingAmount), false],
        ["Total", inr(order.totalAmount), true],
      ];

      let sy = rowY;
      for (let i = 0; i < summaryRows.length; i += 1) {
        const [label, value, isTotal] = summaryRows[i];
        const rowH = isTotal ? 28 : 20;

        if (isTotal) {
          doc.rect(SUMMARY_X, sy, SUMMARY_W, rowH).fill(CREAM);
        }

        doc
          .fillColor(isTotal ? GREEN : GREY)
          .font(isTotal ? "Helvetica-Bold" : "Helvetica")
          .fontSize(isTotal ? 11 : 9);
        doc.text(label, SUMMARY_X + 10, sy + (isTotal ? 8 : 5), {
          width: LABEL_W - 10,
        });
        doc
          .fillColor(isTotal ? GREEN : INK)
          .font(isTotal ? "Helvetica-Bold" : "Helvetica")
          .fontSize(isTotal ? 12 : 9);
        doc.text(value, SUMMARY_X + LABEL_W, sy + (isTotal ? 8 : 5), {
          width: VALUE_W - 10,
          align: "right",
        });

        sy += rowH;
      }

      doc
        .rect(SUMMARY_X, rowY, SUMMARY_W, sy - rowY)
        .lineWidth(0.8)
        .strokeColor(LIGHT)
        .stroke();
      let sepY = rowY;
      for (let i = 0; i < summaryRows.length - 1; i += 1) {
        sepY += 20;
        doc
          .moveTo(SUMMARY_X, sepY)
          .lineTo(SUMMARY_X + SUMMARY_W, sepY)
          .lineWidth(0.4)
          .strokeColor(LIGHT)
          .stroke();
      }

      let noteY = sy + 22;
      if (isPaid) {
        doc
          .rect(M, noteY, CONTENT_W, 30)
          .lineWidth(0.8)
          .strokeColor(GREEN)
          .stroke();
        doc
          .fillColor(GREEN)
          .font("Helvetica-Bold")
          .fontSize(10)
          .text("Payment received. Thank you for your order!", M, noteY + 10, {
            width: CONTENT_W,
            align: "center",
          });
        noteY += 44;
      } else if (isCod) {
        doc
          .rect(M, noteY, CONTENT_W, 30)
          .lineWidth(0.8)
          .strokeColor(GOLD)
          .stroke();
        doc
          .fillColor(GREEN)
          .font("Helvetica-Bold")
          .fontSize(10)
          .text(
            `Cash on Delivery · Amount due on delivery: ${inr(order.totalAmount)}`,
            M,
            noteY + 10,
            { width: CONTENT_W, align: "center" },
          );
        noteY += 44;
      }

      const FOOTER_H = 44;
      const footerY = PAGE_H - M - FOOTER_H;

      doc
        .moveTo(M, footerY)
        .lineTo(RIGHT_X, footerY)
        .lineWidth(0.8)
        .strokeColor(LIGHT)
        .stroke();

      doc
        .fillColor(GREY)
        .font("Helvetica-Oblique")
        .fontSize(8)
        .text(
          "This is a computer-generated invoice and does not require a signature.",
          M,
          footerY + 8,
          { width: CONTENT_W, align: "center" },
        );
      doc
        .fillColor(GREY)
        .font("Helvetica")
        .fontSize(8)
        .text(
          `For queries: ${companyEmail}   |   ${companyPhone}`,
          M,
          footerY + 22,
          { width: CONTENT_W, align: "center" },
        );

      // Bottom bar
      doc.rect(0, PAGE_H - 8, PAGE_W, 8).fill(GREEN);

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { buildInvoicePdf };
