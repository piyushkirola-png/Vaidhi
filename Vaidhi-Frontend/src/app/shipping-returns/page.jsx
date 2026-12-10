import { PageHero } from "@/components/ui";

export const metadata = {
  title: "Shipping & Returns",
  description:
    "Delivery timelines, shipping charges, returns and refunds for VAIDHI ENTERPRISES Makhana Co.",
};

export default function ShippingReturnsPage() {
  return (
    <>
      <PageHero
        crumb="Support"
        title="Shipping & returns"
        subtitle="Everything you need to know about delivery, exchanges and refunds."
      />

      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="space-y-7 rounded-3xl bg-white p-7 text-sm leading-8 text-slate-600 md:p-10">
          <p>Last updated: December 2026</p>

          <section>
            <h2 className="font-display text-2xl text-emerald">
              Shipping charges
            </h2>
            <p className="mt-2">
              Shipping is complimentary on all orders of ₹499 or more. Orders
              below ₹499 carry a flat shipping fee of ₹49 anywhere in India. The
              exact shipping charge is shown at checkout before you pay — no
              hidden fees.
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>Orders ₹499 and above — Free shipping</li>
              <li>Orders below ₹499 — Flat ₹49</li>
              <li>Cash on Delivery (COD) — same shipping rules apply</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-emerald">
              Dispatch & delivery timelines
            </h2>
            <p className="mt-2">
              Orders are usually dispatched within 24–48 hours of confirmation
              (Monday to Saturday). Once shipped, you will receive a tracking
              link by email and SMS.
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>Metro cities — 2–4 business days</li>
              <li>Tier 2 &amp; Tier 3 cities — 4–6 business days</li>
              <li>North-East, J&amp;K and remote pin codes — 6–9 business days</li>
            </ul>
            <p className="mt-3">
              Delivery timelines are estimates and may vary during festive
              sales, public holidays or due to courier partner delays.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-emerald">
              Order tracking
            </h2>
            <p className="mt-2">
              You can track your order anytime from{" "}
              <span className="font-semibold text-emerald">
                My Account → Orders
              </span>
              . The tracking number becomes active within 24 hours of dispatch.
              If tracking does not update for more than 3 business days, write
              to us at{" "}
              <a
                href="mailto:enterprisesvaidhi@gmail.com"
                className="font-semibold text-emerald underline-offset-2 hover:underline"
              >
                enterprisesvaidhi@gmail.com
              </a>{" "}
              and we will follow up with the courier.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-emerald">
              Returns & exchanges
            </h2>
            <p className="mt-2">
              Because makhana is a perishable food product,{" "}
              <strong>opened packs cannot be returned or exchanged</strong> for
              hygiene and safety reasons. We can only accept returns in the
              following cases:
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>You received a damaged, leaking or torn pack</li>
              <li>You received the wrong product, flavour or weight</li>
              <li>You received an expired or near-expiry product</li>
              <li>The pack was missing from your delivery</li>
            </ul>
            <p className="mt-3">
              Please report the issue{" "}
              <strong>within 48 hours of delivery</strong> with clear
              photographs of the outer box, the product pack and the invoice.
              Reports after 48 hours may not be eligible for a replacement.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-emerald">
              How to raise a return request
            </h2>
            <ol className="mt-2 list-decimal space-y-2 pl-5">
              <li>
                Email{" "}
                <a
                  href="mailto:enterprisesvaidhi@gmail.com"
                  className="font-semibold text-emerald underline-offset-2 hover:underline"
                >
                  enterprisesvaidhi@gmail.com
                </a>{" "}
                with the subject line{" "}
                <em>“Return request – &lt;order number&gt;”</em>.
              </li>
              <li>
                Attach photos of the damaged or incorrect product and a photo of
                the invoice/bill.
              </li>
              <li>
                Our team reviews the request and responds within 1–2 business
                days.
              </li>
              <li>
                If approved, we arrange a free pickup (where available) or ask
                you to ship the item back at our cost.
              </li>
            </ol>
          </section>

          <section>
            <h2 className="font-display text-2xl text-emerald">
              Refunds
            </h2>
            <p className="mt-2">
              Once a return is approved and the item is received (or verified
              via photos, for low-value items), the refund is processed to the
              original payment method within{" "}
              <strong>5–7 business days</strong>.
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>
                <strong>Prepaid orders (UPI / card / netbanking):</strong>{" "}
                refunded to the same source via Razorpay or Cashfree.
              </li>
              <li>
                <strong>Cash on Delivery orders:</strong> refunded via UPI or
                bank transfer. We will request your UPI ID or bank details over
                email.
              </li>
              <li>
                <strong>Shipping fees:</strong> the ₹49 shipping fee is refunded
                only when the return is due to our error (wrong, damaged or
                expired product).
              </li>
            </ul>
            <p className="mt-3">
              Bank processing times can add 2–3 additional business days after
              we initiate the refund. You will receive an email confirmation
              with the refund reference number.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-emerald">
              Cancellations
            </h2>
            <p className="mt-2">
              Orders can be cancelled free of charge{" "}
              <strong>before they are dispatched</strong>. Once dispatched, the
              order cannot be cancelled — but you may refuse the delivery and
              we will process a refund as per the returns policy above.
            </p>
            <p className="mt-3">
              To cancel, go to{" "}
              <span className="font-semibold text-emerald">
                My Account → Orders
              </span>{" "}
              and click <em>Cancel</em> (if the order is still in “Pending” or
              “Confirmed” state), or email us with your order number.
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl text-emerald">
              Non-returnable items
            </h2>
            <p className="mt-2">
              For food-safety reasons, the following are not eligible for
              return unless they arrive damaged or incorrect:
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>Any pack that has been opened or partially consumed</li>
              <li>Gift cards and gift-wrapping charges</li>
              <li>Combo boxes where only one item is defective</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl text-emerald">Need help?</h2>
            <p className="mt-2">
              If anything above is unclear, or you would like to check the
              status of an existing return or refund, please reach out:
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>
                Email:{" "}
                <a
                  href="mailto:enterprisesvaidhi@gmail.com"
                  className="font-semibold text-emerald underline-offset-2 hover:underline"
                >
                  enterprisesvaidhi@gmail.com
                </a>
              </li>
              <li>Phone: +91 9470432601</li>
              <li>Hours: Monday to Saturday, 9:00 AM – 6:00 PM IST</li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}