import type { CoaPeek } from "@/lib/coa-public";
export function CertificateCard({ certificate, fileHref }: { certificate: CoaPeek; fileHref: string }) {
  const purity = certificate.purity ? `${certificate.purity}%` : "Not printed";
  const status =
    certificate.conforms === false
      ? `Below the certificate’s ${certificate.puritySpec} specification`
      : certificate.conforms
        ? `Meets the certificate’s ${certificate.puritySpec} specification`
        : "Specification comparison not printed";

  return (
    <article className="rounded-2xl border bg-white p-5 md:p-6">
      <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#1a5c3a] uppercase">Certificate on file</p>
      <h3 className="mt-2 text-xl">{certificate.productName}</h3>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[#526559]">Lot / sample code</dt>
          <dd className="font-medium">{certificate.lot}</dd>
        </div>
        <div>
          <dt className="text-[#526559]">Report date</dt>
          <dd className="font-medium">{certificate.date}</dd>
        </div>
        <div>
          <dt className="text-[#526559]">Laboratory</dt>
          <dd className="font-medium">{certificate.lab}</dd>
        </div>
        <div>
          <dt className="text-[#526559]">HPLC purity as printed</dt>
          <dd className="font-medium">
            {purity}
            <span className="mt-1 block font-normal text-[#4d6558]">{status}</span>
          </dd>
        </div>
        <div>
          <dt className="text-[#526559]">Measured amount</dt>
          <dd className="font-medium">{certificate.measured ?? "Not printed as a single total"}</dd>
        </div>
        <div>
          <dt className="text-[#526559]">Tests reported</dt>
          <dd className="font-medium">{certificate.tests.join(", ")}</dd>
        </div>
      </dl>
      {certificate.components.length > 0 && (
        <table className="mt-4 w-full text-left text-sm">
          <caption className="mb-2 text-left font-medium">Component amounts measured on this lot</caption>
          <thead>
            <tr className="text-[#526559]">
              <th className="py-1 font-medium">Component</th>
              <th className="py-1 text-right font-medium">Measured</th>
            </tr>
          </thead>
          <tbody>
            {certificate.components.map((part) => (
              <tr key={part.name} className="border-t">
                <td className="py-1">{part.name}</td>
                <td className="py-1 text-right tabular-nums">{part.measured}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="mt-4 flex flex-wrap gap-4">
        <a className="font-medium text-[#087a43] underline underline-offset-4" href={fileHref} target="_blank" rel="noreferrer">View COA</a>
        <a className="font-medium text-[#087a43] underline underline-offset-4" href={fileHref} download>Download PDF</a>
      </div>
    </article>
  );
}
