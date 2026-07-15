"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { useTeamSearch } from "@/hooks/useTeamSearch";
import { cn } from "@/lib/utils";
import { Loader2, Shield } from "lucide-react";

interface Props {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  side: "team1" | "team2";
}

export function TeamCombobox({ label, placeholder, value, onChange, side }: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { data: suggestions, isFetching } = useTeamSearch(value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative flex-1">
      <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
        <Shield className={cn("h-3.5 w-3.5", side === "team1" ? "text-flood-500" : "text-flood-500")} />
        {label}
      </label>
      <div className="relative">
        <Input
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          autoComplete="off"
          className="pl-4 pr-4 text-lg font-semibold"
        />
        {isFetching && (
          <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {open && suggestions && suggestions.length > 0 && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-lg border border-border bg-card shadow-xl animate-fade-up">
          {suggestions.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                onChange(s.name);
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-right hover:bg-muted transition-colors"
            >
              {s.logo ? (
                <Image src={s.logo} alt={s.name} width={24} height={24} className="rounded-full bg-white/10" />
              ) : (
                <Shield className="h-5 w-5" />
              )}
              <span className="flex-1 text-sm font-medium">{s.name}</span>
              <span className="text-xs text-muted-foreground">
                {s.national ? "منتخب" : s.country}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
