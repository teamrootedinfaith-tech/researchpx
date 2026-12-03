"use client";

import { sendHelpInquiry } from "@/app/help/actions";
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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [reference, setReference] = useState(params.get("ref") ?? "");
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<"sent" | "error" | "">("");
  const [error, setError] = useState("");
  const nameId = useId();
  const emailId = useId();
  const topicId = useId();
  const referenceId = useId();
  const questionId = useId();

  function downloadCopy() {
    const body = ["ResearchPX inquiry", name.trim(), email.trim(), topic, reference.trim(), question.trim()].filter(Boolean).join("\n\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ResearchPX-inquiry.txt";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setResult("");
        setError("");
        const response = await sendHelpInquiry({ name, email, topic, reference, question });
        setPending(false);
        if (response.ok) {
          setResult("sent");
          return;
        }
        setResult("error");
        setError(response.error);
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor={emailId}>Email</Label>
        <Input
          id={emailId}
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-11 bg-white"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={nameId}>Name (optional)</Label>
        <Input id={nameId} maxLength={80} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className="h-11 bg-white" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={topicId}>Topic</Label>
        <select
          id={topicId}
          value={topic}
          onChange={(event) => setTopic(event.target.value as InquiryTopic)}
          className="h-11 rounded-lg border bg-white px-3"
        >
          {inquiryTopics.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={referenceId}>{topicPrompts[topic]}</Label>
        <Input id={referenceId} value={reference} maxLength={120} onChange={(event) => setReference(event.target.value)} className="h-11 bg-white" />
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
      <div className="grid gap-2">
        <Button type="submit" className="h-[52px] w-full rounded-full text-base font-bold" disabled={pending}>
          Send
        </Button>
        <button type="button" className="inline-flex min-h-11 items-center justify-center text-base underline underline-offset-4" onClick={downloadCopy}>
          Download a copy
        </button>
      </div>
      {result === "sent" && (
        <p role="status" className="text-sm">
          Sent. We’ll reply at {email.trim()}.
        </p>
      )}
      {result === "error" && (
        <p role="status" className="text-sm">
          {error}{" "}
          <a className="underline underline-offset-4" href={`mailto:${site.supportEmail}?subject=${encodeURIComponent(`ResearchPX inquiry: ${topic}`)}`}>
            {site.supportEmail}
          </a>
        </p>
      )}
    </form>
  );
}
