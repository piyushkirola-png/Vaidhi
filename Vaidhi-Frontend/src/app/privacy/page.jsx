import { PageHero } from "@/components/ui";
export const metadata = { title: "Privacy Policy" };
export default function PrivacyPage() {
  return (
    <>
      <PageHero
        crumb="Legal"
        title="Privacy policy"
        subtitle="How we collect, use and protect your information."
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="space-y-7 rounded-3xl bg-white p-7 text-sm leading-8 text-slate-600 md:p-10">
          <p>Last updated: December 2026</p>
          <section>
            <h2 className="font-display text-2xl text-emerald">
              Information we collect
            </h2>
            <p className="mt-2">
              We collect the information you provide when creating an account,
              placing an order or contacting us: name, email, phone number,
              delivery address and order history. Payment card or UPI
              credentials are handled by our payment partners and are never
              stored on our servers.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-emerald">
              How we use it
            </h2>
            <p className="mt-2">
              Your details are used to fulfil orders, provide customer support,
              send essential order updates and improve our products. We do not
              sell your personal information.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-emerald">
              Cookies & sessions
            </h2>
            <p className="mt-2">
              We use a secure HTTP-only session cookie to keep you signed in.
              This cookie cannot be read by browser JavaScript and expires
              automatically.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-emerald">
              Payment security
            </h2>
            <p className="mt-2">
              Online payments are processed by Razorpay or Cashfree. Every
              transaction is verified on our backend using cryptographic
              signatures before an order is marked paid.
            </p>
          </section>
          <section>
            <h2 className="font-display text-2xl text-emerald">Your choices</h2>
            <p className="mt-2">
              You may update your profile, manage saved addresses or request
              account deletion by writing to enterprisesvaidhi@gmail.com. Order
              records may be retained where required by law.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
