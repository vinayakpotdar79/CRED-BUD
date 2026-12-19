"use client";

import { Trash2 } from "lucide-react";
import { NumberField } from "@/components/shared/number-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile, useAppState } from "@/lib/profile-store";
import type { Card } from "@/lib/types";

export function ProfileForm() {
  const { profile, personaId } = useAppState();
  const { cards } = profile;
  const setCard = (index: number, patch: Partial<Card>) =>
    updateProfile({ cards: cards.map((card, i) => (i === index ? { ...card, ...patch } : card)) });

  return (
    <form onSubmit={(e) => e.preventDefault()} className="panel grid gap-5 p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{personaId ? "Sample details" : "Your details"}</h2>
      <NumberField label="Credit score" value={profile.score} min={300} max={900} onChange={(score) => updateProfile({ score })} />

      <fieldset className="grid gap-3">
        <legend className="mb-2 text-sm font-medium">Credit cards</legend>
        {cards.map((card, index) => (
          <div key={index} className="grid gap-3 rounded-xl bg-muted/60 p-3">
            <div className="flex gap-2">
              <Input
                aria-label={`Name of card ${index + 1}`}
                value={card.name}
                maxLength={40}
                className="h-10 bg-card"
                onChange={(e) => setCard(index, { name: e.target.value })}
                onBlur={(e) => !e.target.value.trim() && setCard(index, { name: `Card ${index + 1}` })}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label={`Remove ${card.name}`}
                onClick={() => updateProfile({ cards: cards.filter((_, i) => i !== index) })}
              >
                <Trash2 />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="Limit (₹)" value={card.limit} min={1} max={10_000_000} onChange={(limit) => setCard(index, { limit })} />
              <NumberField label="Used now (₹)" value={card.balance} min={0} max={10_000_000} onChange={(balance) => setCard(index, { balance })} />
            </div>
          </div>
        ))}
        {cards.length < 10 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => updateProfile({ cards: [...cards, { name: `Card ${cards.length + 1}`, limit: 100_000, balance: 0 }] })}
          >
            Add a card
          </Button>
        )}
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Missed payments, 12 months" value={profile.missedPayments} min={0} max={24} onChange={(missedPayments) => updateProfile({ missedPayments })} />
        <NumberField label="Overdue now (₹)" value={profile.overdueAmount} min={0} max={100_000_000} onChange={(overdueAmount) => updateProfile({ overdueAmount })} />
        <NumberField label="Applications, 6 months" value={profile.enquiries} min={0} max={50} onChange={(enquiries) => updateProfile({ enquiries })} />
        <NumberField label="Oldest account, years" value={profile.oldestAccountYears} min={0} max={60} step={0.5} onChange={(oldestAccountYears) => updateProfile({ oldestAccountYears })} />
      </div>

      <Label className="flex items-center gap-2">
        <Checkbox checked={profile.hasSecuredLoan} onCheckedChange={(checked) => updateProfile({ hasSecuredLoan: checked === true })} />
        I have a home, car or other secured loan
      </Label>
    </form>
  );
}
