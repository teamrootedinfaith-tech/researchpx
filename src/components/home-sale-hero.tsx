import Image from "next/image";
import Link from "next/link";

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17.5" cy="18" r="1.8" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M20 12 12 20 4 12V4h8z" />
      <circle cx="8.5" cy="8.5" r="1.5" />
    </svg>
  );
}

function HeroArt({ mobile = false }: { mobile?: boolean }) {
  return (
    <div className={mobile ? "sale-hero-art sale-hero-art-m" : "sale-hero-art sale-hero-art-d"}>
      <div className="sale-art-card">
        <Image
          src="/images/studio-vials/hero-home.webp"
          alt="GLOW, PX 3-RT, and PX 2-TZ research vials"
          fill
          loading="eager"
          fetchPriority="high"
          sizes={mobile ? "100vw" : "(max-width: 1023px) 100vw, 520px"}
        />
      </div>
      <div className="sale-seal">
        <b>50%</b>
        <span>OFF</span>
        <small>STOREWIDE</small>
      </div>
      <div className="sale-ship-tag">
        <div className="sale-ship-ic">
          <TruckIcon />
        </div>
        {mobile ? (
          <b>Free Express $200+</b>
        ) : (
          <div>
            <b>Free Express Shipping</b>
            <span>On orders over $200</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function HomeSaleHero() {
  return (
    <>
      <section className="sale-hero" aria-labelledby="sale-hero-heading">
        <div className="sale-wrap sale-hero-in">
          <div className="sale-hero-copy">
            <div className="sale-eyebrow">
              <i />
              <span className="sale-d-only">New Year Sale · Storewide</span>
              <span className="sale-m-only">New Year Sale · No Code Needed</span>
            </div>
            <h1 id="sale-hero-heading" className="sale-headline">
              <span className="sale-big">
                50<small>% OFF</small>
              </span>
              <span className="sale-sub sale-d-only">
                <em>Storewide</em> Sale
              </span>
              <span className="sale-sub sale-m-only">
                <em>Storewide Sale</em>
              </span>
            </h1>
            <p className="sale-lead sale-d-only">
              Every product is <b>half price</b>, and the prices you see <b>already include the 50% off</b>. Plus{" "}
              <b>Free Express Shipping on orders over $200</b>.
            </p>
            <p className="sale-lead sale-m-only">Prices already 50% off · Free Express Shipping $200+</p>
            <div className="sale-nocode">
              <span className="sale-nocode-chk">✓</span>
              <span>
                <span className="sale-nocode-k">Promo code</span>
                <span className="sale-nocode-v">NO CODE NEEDED</span>
              </span>
            </div>
            <HeroArt mobile />
            <div className="sale-cta-row">
              <a className="sale-btn sale-btn-white" href="#in-stock">
                Shop the 50% off sale →
              </a>
              <Link className="sale-btn sale-btn-ghost sale-d-only" href="/lab-results/">
                View lab results
              </Link>
              <Link className="sale-lab-link sale-m-only" href="/lab-results/">
                View lab results →
              </Link>
            </div>
            <div className="sale-hero-trust">
              <span>
                <ClockIcon /> Ships Within 24 Hours, Or Your Order&apos;s Free
              </span>
              <span>
                <ShieldIcon /> Independently 3rd-party tested
              </span>
            </div>
            <div className="sale-ruo sale-d-only">For research use only · 21+</div>
            <div className="sale-m-trust sale-m-only">Ships in 24h or free · 3rd-party tested · RUO 21+</div>
          </div>
          <HeroArt />
        </div>
      </section>
      <div className="sale-strip-edge" aria-hidden="true" />
      <section className="sale-offers" aria-label="Storewide sale offers">
        <div className="sale-wrap sale-offers-in">
          <div className="sale-offer">
            <div className="sale-offer-ic">
              <TagIcon />
            </div>
            <div>
              <b>50% Off Storewide</b>
              <span>Prices already include 50% off · no code needed</span>
            </div>
          </div>
          <div className="sale-offer">
            <div className="sale-offer-ic">
              <TruckIcon />
            </div>
            <div>
              <b>Free Express Shipping</b>
              <span>On every order over $200</span>
            </div>
          </div>
          <div className="sale-offer">
            <div className="sale-offer-ic">
              <ClockIcon />
            </div>
            <div>
              <b>Ships Within 24 Hours</b>
              <span>Or your order&apos;s free</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
