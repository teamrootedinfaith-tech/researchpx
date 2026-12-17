import Image from "next/image";
import Link from "next/link";

export function HomeClose() {
  return (
    <section className="px-4 pt-2 pb-8 md:px-8" aria-labelledby="home-close-title">
      <div className="relative mx-auto flex min-h-[420px] w-full max-w-[1200px] flex-col items-center justify-center overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#e7f3ea_0%,#f7fbf8_46%,#d5ebe0_100%)] px-5 py-8 md:min-h-[380px] md:px-28 md:py-14">
        <BannerVial src="/images/partners/vial-px3.webp" className="absolute bottom-6 left-3 hidden h-[160px] w-[66px] md:block lg:bottom-8 lg:left-6 lg:h-[230px] lg:w-[94px]" tilt="rotate-[12deg]" />
        <BannerVial src="/images/partners/vial-px1.webp" className="absolute right-3 bottom-6 hidden h-[148px] w-[60px] md:block lg:right-6 lg:bottom-8 lg:h-[210px] lg:w-[86px]" tilt="-rotate-[12deg]" />
        <div className="mb-5 flex items-end justify-center gap-3 md:hidden" aria-hidden="true">
          <BannerVial src="/images/partners/vial-px3.webp" className="h-[118px] w-[48px]" tilt="rotate-[10deg]" />
          <BannerVial src="/images/partners/vial-px1.webp" className="h-[108px] w-[44px]" tilt="-rotate-[10deg]" />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[640px] text-center">
          <h2 id="home-close-title" className="mx-auto max-w-[18rem] text-[1.7rem] leading-[1.15] font-bold tracking-tight text-balance text-[#14342f] md:max-w-[24rem] md:text-[1.65rem] lg:max-w-[40rem] lg:text-4xl lg:leading-[1.12]">
            <span className="home-highlight">Every research compound you need,</span>
            <span className="mt-2 block">backed by a Certificate of Analysis</span>
            <span className="block">and independent 3rd-party testing.</span>
          </h2>
          <Link href="/catalog/" className="mx-auto mt-6 inline-flex h-[52px] items-center justify-center rounded-full bg-[#14342f] px-8 text-base font-bold text-white">
            Shop all products
          </Link>
        </div>
      </div>
    </section>
  );
}

function BannerVial({ src, className, tilt }: { src: string; className: string; tilt: string }) {
  return (
    <div className={`home-banner-vial ${className}`} aria-hidden="true">
      <div className={`h-full w-full origin-bottom ${tilt}`}>
        <Image src={src} alt="" width={371} height={911} className="h-full w-full object-contain [filter:drop-shadow(0_14px_16px_rgb(20_52_47/0.22))]" />
      </div>
    </div>
  );
}
