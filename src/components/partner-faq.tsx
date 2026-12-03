"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function PartnerFaq({ items }: { items: [string, string][] }) {
  return (
    <Accordion className="grid gap-2">
      {items.map(([question, answer]) => (
        <AccordionItem key={question} value={question} className="rounded-2xl bg-white px-4">
          <AccordionTrigger className="min-h-11 py-3 text-base font-semibold hover:no-underline">{question}</AccordionTrigger>
          <AccordionContent className="text-base leading-relaxed text-[#3e574c]">
            <p>{answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
