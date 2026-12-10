import { PageHero } from "@/components/ui";
export const metadata = { title: "Terms & Conditions" };
export default function TermsPage() {
  return (
    <>
      <PageHero
        crumb="Legal"
        title="Terms & conditions"
        subtitle="The simple rules for shopping with VAIDHI ENTERPRISES Makhana Co."
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="space-y-7 rounded-3xl bg-white p-7 text-sm leading-8 text-slate-600 md:p-10">
          <section>
            <h2 className="font-display text-2xl text-emerald">
              Orders & pricing
            </h2>
            <p className="mt-2">
              All prices are listed in Indian Rupees and include applicable
              taxes. Orders are confirmed once payment is verified or, for Cash
              on Delivery, once placed successfully. We reserve the right to
              cancel orders affected by stock errors or suspected fraud.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-emerald">
              Shipping & delivery
            </h2>
            <p className="mt-2">
              Orders are typically dispatched within 24–48 hours. Delivery
              timelines vary by location. Shipping is complimentary above ₹499;
              a flat ₹49 fee applies below that threshold.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-emerald">
              Returns & refunds
            </h2>
            <p className="mt-2">
              Because makhana is a food product, opened packs cannot be
              returned. If your order arrives damaged or incorrect, contact us
              within 48 hours with photographs. Approved refunds are returned to
              the original payment method or arranged for COD orders.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-emerald">
              Product information
            </h2>
            <p className="mt-2">
              We work hard to keep ingredients, weights and expiry details
              accurate. Natural products may vary slightly in colour and
              texture. Store as directed on the pack.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-emerald">Accounts</h2>
            <p className="mt-2">
              You are responsible for maintaining the confidentiality of your
              password and for activity under your account. Admin access is
              restricted and audited through role-based authorization.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-emerald">Contact</h2>
            <p className="mt-2">
              For any questions about these terms, write to
              enterprisesvaidhi@gmail.com or call +91 9470432601.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
