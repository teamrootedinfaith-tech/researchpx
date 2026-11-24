"use client";

import { site, topicPrompts, inquiryTopics, type InquiryTopic } from "@/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { locationSearch, locationSearchServer, subscribeToLocation } from "@/lib/browser-location";
import { useId, useState, useSyncExternalStore } from "react";

export function InquiryForm() {
  const search = useSyncExternalStore(subscribeToLocation, locationSearch, locationSearchServer);
  return <InquiryFields key={search} search={search} />;
}

function InquiryFields({ search }: { search: string }) {
  const params = new URLSearchParams(search);
  const requested = params.get("topic");
  const initialTopic = inquiryTopics.includes(requested as InquiryTopic)
    ? (requested as InquiryTopic)
    : "Product question";
  const [topic, setTopic] = useState<InquiryTopic>(initialTopic);
  const [reference, setReference] = useState(params.get("ref") ?? "");
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState("");
  const topicId = useId();
  const referenceId = useId();
  const questionId = useId();

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const body = ["ResearchPX customer care inquiry", topic, reference.trim(), question.trim()]
          .filter(Boolean)
          .join("\n\n");
        const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "ResearchPX-inquiry.txt";
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus("Draft prepared for download. No message has been sent.");
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor={topicId}>Topic</Label>
        <select
          id={topicId}
          value={topic}
          onChange={(event) => {
            setTopic(event.target.value as InquiryTopic);
            setStatus("");
          }}
          className="h-11 rounded-lg border bg-white px-3"
        >
          {inquiryTopics.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={referenceId}>{topicPrompts[topic]}</Label>
        <Input
          id={referenceId}
          value={reference}
          maxLength={120}
          onChange={(event) => setReference(event.target.value)}
          className="h-11 bg-white"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={questionId}>Your question</Label>
        <Textarea
          id={questionId}
          required
          rows={4}
          maxLength={1600}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          className="min-h-28 bg-white"
        />
      </div>
      <Button type="submit" className="h-11 w-fit px-5">
        Download inquiry draft
      </Button>
      <p role="status" className="text-sm">
        {status}
      </p>
      <p className="text-sm text-muted-foreground">
        {site.supportEmail
          ? `A future send action can deliver this draft to ${site.supportEmail}. Nothing is transmitted from this form.`
          : "Sending to customer care is not connected. Set a support inbox in src/config.ts before launch. Nothing is transmitted from this form."}
      </p>
    </form>
  );
}
