"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function PartnerFaq({ items }: { items: [string, string][] }) {
  return (
    <Accordion className="grid gap-2">
      {items.map(([question, answer]) => (
        <AccordionItem key={question} value={question} className="rounded-2xl border border-white/10 bg-[#141816] px-4 text-[#f4f6f4]">
          <AccordionTrigger className="min-h-11 py-3 text-base font-semibold text-[#f4f6f4] hover:no-underline">{question}</AccordionTrigger>
          <AccordionContent className="text-base leading-relaxed text-[#d5ddd8]">
            <p>{answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
