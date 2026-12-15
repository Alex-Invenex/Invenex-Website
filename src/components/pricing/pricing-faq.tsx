import { Price } from "@/components/pricing/price";
import { OUT_OF_SCOPE_RATE, PAYMENT_TERMS } from "@/lib/pricing";

const [deposit, midpoint, launch] = PAYMENT_TERMS;

interface FaqItem {
  question: string;
  answer: React.ReactNode;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How do payments work?",
    answer: (
      <>
        {deposit.share}% to start, {midpoint.share}% at design sign-off,{" "}
        {launch.share}% on launch day — not thirty days after. The first
        payment is what reserves your build slot, which is why we
        can&rsquo;t start without it.
      </>
    ),
  },
  {
    question: "What if we need something outside the agreed scope?",
    answer: (
      <>
        Happy to do it — that&rsquo;s{" "}
        <Price amount={OUT_OF_SCOPE_RATE.hourly} suffix=" an hour" />,
        minimum four hours, and we&rsquo;ll send
        an estimate in writing before starting. The project price stays
        fixed; only the scope moves.
      </>
    ),
  },
  {
    question: "Who owns the code?",
    answer: (
      <>
        You do, in your own repository, from day one. Not at the end, not on
        final payment. Ask any other agency this question before you sign
        with them.
      </>
    ),
  },
  {
    question: "Can we pay after launch?",
    answer: (
      <>
        No — and it&rsquo;s better for you that way. Taking {deposit.share}%
        up front means we&rsquo;ve blocked our calendar for you and can&rsquo;t sell
        that slot. An agency paid only at the end is rewarded for stretching
        the timeline; we&rsquo;re rewarded for shipping. If cash flow is
        tight, we&rsquo;ll split it four ways instead of three.
      </>
    ),
  },
  {
    question: "Why are your prices different in different countries?",
    answer: (
      <>
        The scope is different. Engagements outside India include a named
        project manager, overlapping working hours and a contractual
        24-hour response time. If you&rsquo;d like the India scope at the
        India price, that&rsquo;s available too — just ask.
      </>
    ),
  },
  {
    question: "What happens after launch?",
    answer: (
      <>
        Growth and Platform builds include your first month of Momentum
        care. After that it&rsquo;s optional, and about six in ten clients
        keep it. We&rsquo;ll tell you plainly if we don&rsquo;t think you
        need it.
      </>
    ),
  },
];

/**
 * Pricing FAQ -- copy deck §6, verbatim except for the out-of-scope hourly
 * rate and the payment split, both pulled from `lib/pricing.ts` so this
 * component never hardcodes a price literal.
 *
 * Dec 2026 redesign: the shared `.faq` list from the inner-page kit. The page
 * sets the "Pricing FAQ" heading beside it; pass `heading` to render one here.
 */
export function PricingFaq({
  className,
  heading = false,
}: { className?: string; heading?: boolean } = {}) {
  return (
    <div className={className}>
      {heading && <h2 className="disp pc-faq-h">Pricing FAQ</h2>}

      {/* Native <details>: the answers are in the HTML whether or not
          JavaScript runs, and the browser handles the keyboard for us. */}
      <div className="faq">
        {FAQ_ITEMS.map((item) => (
          <details key={item.question} className="rv">
            <summary>
              {item.question}
              <i aria-hidden="true" />
            </summary>
            <div className="ans">
              <p>{item.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
