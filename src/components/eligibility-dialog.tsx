"use client";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useId, useState } from "react";

function ageFromDob(value: string) {
  const dob = new Date(`${value}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return Number.NaN;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const beforeBirthday =
    now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export function EligibilityDialog() {
  const { gateOpen, setGateOpen, confirmEligibility } = useCart();
  const [message, setMessage] = useState("");
  const dobId = useId();
  const checkId = useId();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <Dialog
      open={gateOpen}
      onOpenChange={(open) => {
        setGateOpen(open);
        if (!open) setMessage("");
      }}
    >
      <DialogContent overlayClassName="z-[75]" className="z-[75] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-sans text-2xl tracking-tight">Research use. 21+.</DialogTitle>
          <DialogDescription className="text-base leading-relaxed">
            Confirm your age and that this order is for laboratory research only.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const age = ageFromDob(String(data.get("dob") ?? ""));
            if (!Number.isFinite(age) || age < 21) {
              setMessage("You must be at least 21 to order.");
              return;
            }
            if (data.get("research") !== "on") {
              setMessage("Confirm that this purchase is for laboratory research only.");
              return;
            }
            setMessage("");
            event.currentTarget.reset();
            confirmEligibility();
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor={dobId}>Date of birth</Label>
            <Input id={dobId} name="dob" type="date" required max={today} className="h-11" />
          </div>
          <label htmlFor={checkId} className="flex items-start gap-3 text-sm leading-snug">
            <input id={checkId} name="research" type="checkbox" required className="mt-1 size-4 accent-[#1b4a38]" />
            <span>I am ordering for laboratory research only. Not for human or veterinary use.</span>
          </label>
          <p role="alert" className="min-h-5 text-sm text-destructive">
            {message}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" className="h-11 px-5">
              Continue
            </Button>
            <Button type="button" variant="outline" className="h-11 px-5" onClick={() => setGateOpen(false)}>
              Cancel
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            The date of birth is checked in this browser and is not stored.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
