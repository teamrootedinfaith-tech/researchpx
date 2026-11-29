"use client";

import { useEffect, useRef, useState } from "react";

export type ParsedAddress = {
  address1: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

type PlaceComponent = { longText?: string; shortText?: string; types?: string[] };
type PlacePrediction = {
  text?: { text?: string };
  mainText?: { text?: string };
  secondaryText?: { text?: string };
  toPlace: () => {
    fetchFields: (request: { fields: string[] }) => Promise<void>;
    addressComponents?: PlaceComponent[];
  };
};
type Suggestion = { placePrediction?: PlacePrediction };

const mapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";

let mapsLoader: Promise<void> | null = null;

function loadMaps(key: string) {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  if (mapsLoader) return mapsLoader;
  mapsLoader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly`;
    script.async = true;
    script.dataset.googleMaps = "places";
    script.onload = () => resolve();
    script.onerror = () => {
      mapsLoader = null;
      reject(new Error("maps"));
    };
    document.head.appendChild(script);
  });
  return mapsLoader;
}

function part(components: PlaceComponent[], type: string, short = false) {
  const match = components.find((item) => item.types?.includes(type));
  if (!match) return "";
  return (short ? match.shortText : match.longText) || match.longText || match.shortText || "";
}

function parseAddress(components: PlaceComponent[]): ParsedAddress {
  const street = [part(components, "street_number"), part(components, "route")].filter(Boolean).join(" ");
  const city = part(components, "locality") || part(components, "postal_town") || part(components, "sublocality") || part(components, "administrative_area_level_2");
  return {
    address1: street,
    city,
    region: part(components, "administrative_area_level_1", true),
    postalCode: part(components, "postal_code"),
    country: part(components, "country") || "United States",
  };
}

export function StreetAddressInput({
  id,
  value,
  onChange,
  onPlace,
  className,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onPlace: (address: ParsedAddress) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const session = useRef<{ token: unknown; lib: PlacesLib } | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    if (!open) return;
    function close(event: MouseEvent) {
      const target = event.target as Node | null;
      if (target && (target as HTMLElement).closest?.("[data-address-suggest]")) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  async function ensurePlaces() {
    if (!mapsKey) return null;
    try {
      await loadMaps(mapsKey);
      const lib = (await window.google?.maps?.importLibrary?.("places")) as PlacesLib | undefined;
      if (!lib?.AutocompleteSuggestion || !lib.AutocompleteSessionToken) return null;
      if (!session.current) session.current = { token: new lib.AutocompleteSessionToken(), lib };
      return session.current;
    } catch {
      return null;
    }
  }

  async function lookup(input: string) {
    const current = ++requestId.current;
    if (input.trim().length < 3) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    const ready = await ensurePlaces();
    if (!ready || current !== requestId.current) return;
    try {
      const { suggestions: next } = await ready.lib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input,
        sessionToken: ready.token,
        includedRegionCodes: ["us"],
      });
      if (current !== requestId.current) return;
      const rows = (next ?? []).filter((item) => item.placePrediction);
      setSuggestions(rows);
      setOpen(rows.length > 0);
    } catch {
      if (current === requestId.current) setOpen(false);
    }
  }

  async function choose(item: Suggestion) {
    const prediction = item.placePrediction;
    setOpen(false);
    setSuggestions([]);
    if (!prediction) return;
    try {
      const place = prediction.toPlace();
      await place.fetchFields({ fields: ["addressComponents"] });
      const parsed = parseAddress(place.addressComponents ?? []);
      if (parsed.address1 || parsed.city) onPlace(parsed);
      else onChange(prediction.text?.text || prediction.mainText?.text || value);
    } catch {
      onChange(prediction.text?.text || value);
    }
    session.current = null;
  }

  return (
    <div className="relative" data-address-suggest="">
      <input
        id={id}
        required
        value={value}
        autoComplete="off"
        className={`h-12 w-full min-w-0 rounded-lg border border-input bg-white px-2.5 text-base ${className ?? ""}`}
        onFocus={() => {
          void ensurePlaces();
        }}
        onChange={(event) => {
          onChange(event.target.value);
          void lookup(event.target.value);
        }}
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-lg border bg-white py-1 shadow-lg" role="listbox">
          {suggestions.map((item, index) => {
            const label = item.placePrediction?.text?.text || [item.placePrediction?.mainText?.text, item.placePrediction?.secondaryText?.text].filter(Boolean).join(", ");
            return (
              <li key={`${label}-${index}`}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-[#f3f7f4]"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => void choose(item)}
                >
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

type PlacesLib = {
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions: (request: { input: string; sessionToken: unknown; includedRegionCodes: string[] }) => Promise<{ suggestions?: Suggestion[] }>;
  };
  AutocompleteSessionToken: new () => unknown;
};

declare global {
  interface Window {
    google?: { maps?: { importLibrary?: (name: string) => Promise<PlacesLib> } };
  }
}
