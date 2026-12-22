import Link from "next/link";
import { Truck, CreditCard, ShieldCheck } from "lucide-react";

const CATEGORIES = [
  {
    name: "Electronics",
    subtitle: "Phones, Printers & Accessories",
    count: "Explore collection →",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrBOIkMLnhs9WKFLEvuP5SBJkRMZAhyz1PE0VAURfYfUK74V316KyGwDw7EucLn79fEU-kcpS9tcn7hnNscyvVmdi9HDsiE6on8210HlYOHC3JJvn4iVP-zwJkNWW9lXCuZyPWgaCZcOv3E9CFsI4yOry6sHNtveG4iBiQ1AcVAK5LI1wV9-rckgn8lM4ZtqfMTVNisE5RTln4paG3Ru6Spzl5F6rV6PjMf0WV4TmCJIoBgVnFwmpyyejxY",
  },
  {
    name: "Home & Living",
    subtitle: "Chairs, Tables & Decor",
    count: "Explore collection →",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrAhI8DJO_CuMljqw94nZR-Y0MngVu9jKxp1yyRQvSAp-um2QztnzOB1AbdteMng0bOeb8czefe9h6wh5T0tmxqDIV9sGF9yk-b91jsDzagb3XocHP1F4RMZhr0nfU3MLnq7C87UTGn9QPTZve9a6PsT2X7nj8WX4Mz5d0kn4NZMELTIsla8wfmLZeXV1FWsZAiLslHARV8BwIImEeIbKUAnlMTMtp4S1sr3iIjrk-z_JGHqFJkdRoY",
  },
  {
    name: "Clothing",
    subtitle: "Sarees, Kurtis, Stoles & Trousers",
    count: "Explore collection →",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCEX3zp-fHEkGf-rmkJtY3epdoYyGZ5fsS_6_XyvhbyZdETIL5L4jlZrBHodbH5VK7ELikskBMaGirngvBSCQBo6pnNWAk2_dGhJfyZmXOrlqU7Oxxm-qsoeBXqtZfyPgz8lMw_YUPwkS4qNFQP31g6xCNc1dbKNEkklA0nkCS5ZdLrTeuuv9U1xt3_uZPY7gGHuoJHCpslZyYkeoPkPCE4uhc1bpTTuskEucGxe0dqs3cSu_iMlA",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-14">
      {/* Editorial Split Hero */}
      <section className="py-4 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <span className="self-start inline-flex items-center px-3.5 py-1 rounded-full bg-warning-container text-on-warning-container text-xs font-semibold">
              Season Edit · Free Delivery Over ₹999
            </span>
            <h1 className="font-headline text-4xl lg:text-[44px] lg:leading-[50px] font-bold tracking-tight text-on-surface">
              Designed for modern living, work, and wardrobe.
            </h1>
            <p className="text-base text-on-surface-variant max-w-prose">
              Explore curated electronics, architectural oak furniture, and handloom clothing—shipped pan-India with UPI, EMI, and Cash on Delivery.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-7 py-3 text-sm font-semibold hover:bg-primary-container transition-colors"
              >
                Shop Collection
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant px-7 py-3 text-sm font-semibold hover:bg-surface-container-low transition-colors"
              >
                Browse Categories
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl overflow-hidden bg-surface-container-low border border-outline-variant shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://lh3.googleusercontent.com/aida/ALJJyrCCaSFsj1II9XigUnPqqzl4ImbP7GLKXvweDeL04zWvCYxP1URxNyPbeLlMYrcudJQXLVRyx_2w4SH4SwzGt6ds_gFjC4yRAKY8owXfwR03GM-igG8WJAtRCyXSP063nfg8f_VGRG5Tq5JPwmzpzLLcOEfVvz9kGKj1hxWKiCjKYcAZcn2WyJc4hyQoGtVfjVGnK6O8lIIcAH2GdTfB_HInvKxEIZVaqk9FPeOmG8iD71CTuds2aD9Ot9M"
                alt="Modern living space with oak lounge chair, wireless headphones, and linen apparel"
                className="w-full h-72 sm:h-96 lg:h-[420px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3-Category Showcase */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface">
              Shop by category
            </h2>
            <p className="text-sm text-on-surface-variant">
              Three focused departments built on one standard of craft.
            </p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-primary hover:underline whitespace-nowrap">
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col gap-4 transition-transform hover:-translate-y-0.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-52 object-cover rounded-md"
              />
              <div className="flex flex-col gap-1 px-1 pb-1">
                <h3 className="font-headline text-lg font-semibold text-on-surface">{cat.name}</h3>
                <p className="text-sm text-on-surface-variant">{cat.subtitle}</p>
                <span className="text-xs font-semibold text-primary mt-1">{cat.count}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Value Propositions Strip */}
      <section>
        <div className="rounded-lg bg-surface-container-low border border-outline-variant p-6 lg:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <Truck className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-headline text-base font-semibold text-on-surface">Pan-India Dispatch</h3>
              <p className="text-sm text-on-surface-variant">
                48-hour express delivery across Bangalore, Chennai, Ahmedabad, and 180+ cities.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CreditCard className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-headline text-base font-semibold text-on-surface">Flexible Payments</h3>
              <p className="text-sm text-on-surface-variant">
                Pay via UPI, Credit &amp; Debit Cards, No-Cost EMI, or Cash on Delivery (simulated demo).
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-headline text-base font-semibold text-on-surface">14-Day Easy Returns</h3>
              <p className="text-sm text-on-surface-variant">
                Doorstep pickup and instant UPI refunds on all eligible apparel and tech.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
