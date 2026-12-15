import { Price } from "@/components/pricing/price";
import { TIERS } from "@/lib/pricing";

const launchpad = TIERS.find((tier) => tier.id === "launchpad")!;

/**
 * "We're probably not for you if…" -- copy deck §4, verbatim, three items
 * only. Do not soften the wording. The budget figure is pulled from `TIERS`
 * (the Launchpad price) rather than hardcoded, so it can never drift from the
 * published price.
 *
 * Dec 2026 redesign: the shared heading row and three numbered cards. The
 * caller wraps it in the named <section>; `headingId` lets that landmark
 * point at the heading.
 */
export function NotForYou({
  className,
  headingId = "not-for-you-title",
}: { className?: string; headingId?: string } = {}) {
  return (
    <div className={className}>
      <div className="ph">
        <div>
          <p className="eyebrow">Straight talk</p>
          <h2 className="disp" id={headingId}>
            We&rsquo;re probably not for you if&hellip;
          </h2>
        </div>
        <p className="lede">Three honest reasons to look elsewhere, before either of us spends time on a call.</p>
      </div>

      <ul className="icards c3 pc-nfy">
        <li className="icard rv">
          <span className="n">01</span>
          <h3>You need it in under three weeks.</h3>
          <p>
            Good work takes the time it takes, and we&rsquo;d rather say no
            than ship you something half-finished.
          </p>
        </li>
        <li className="icard rv">
          <span className="n">02</span>
          <h3>
            Your budget is under <Price amount={launchpad.price} />.
          </h3>
          <p>
            Below that we can&rsquo;t build something we&rsquo;d put our name
            on. Wix or Squarespace will serve you better, genuinely.
          </p>
        </li>
        <li className="icard rv">
          <span className="n">03</span>
          <h3>You want us to make the business decisions too.</h3>
          <p>
            We&rsquo;ll advise hard, but you know your customers better than we
            ever will.
          </p>
        </li>
      </ul>
    </div>
  );
}
