"use client";

import { loadPersona, useAppState } from "@/lib/profile-store";
import { useApi } from "@/lib/use-api";
import type { Persona } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function PersonaPicker() {
  const { personaId } = useAppState();
  const { data: personas = [] } = useApi<Persona[]>("/api/personas");

  const items = [
    ...personas.map((p) => ({ value: p.id, label: `${p.name}: ${p.summary}` })),
    { value: "custom", label: "Your own numbers" },
  ];

  return (
    <Select
      items={items}
      value={personaId ?? "custom"}
      onValueChange={(value) => {
        const persona = personas.find((p) => p.id === value);
        if (persona) loadPersona(persona);
      }}
    >
      <SelectTrigger aria-label="Sample profile" className="min-w-52 bg-card">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
