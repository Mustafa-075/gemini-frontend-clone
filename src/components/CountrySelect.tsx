import React, { useEffect, useState } from "react";
import axios from "axios";
import type { Country } from "../types";


type Props = {
  value: string;
  onChange: (val: string) => void;
};

export default function CountrySelect({ value, onChange }: Props) {
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    axios
      .get("https://restcountries.com/v3.1/all?fields=name,idd,cca2,flags")
      .then((res) => {
        if (!isMounted) return;
        const mapped: Country[] = res.data
          .map((c: any) => {
            // idd.root + suffixes can produce calling codes (e.g. +1, +91)
            const root = c.idd?.root ?? "";
            const suffixes: string[] = c.idd?.suffixes ?? [];
            const callingCode = suffixes.length ? `${root}${suffixes[0]}` : root || "";
            return {
              name: c.name?.common ?? "Unknown",
              cca2: c.cca2 ?? "",
              callingCode: callingCode || "",
              flag: c.flags?.svg ?? undefined,
            } as Country;
          })
          .sort((a: Country, b: Country) => a.name.localeCompare(b.name))
          .filter((c: Country) => c.callingCode); // keep ones with codes
        setCountries(mapped);
      })
      .catch((err) => {
        console.error("Failed to fetch countries", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="p-2 border rounded bg-white dark:bg-gray-800">
        Loading countries...
      </div>
    );
  }

  return (
    <select
      className="w-full p-2 border rounded bg-white dark:bg-gray-800"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">Select country code</option>
      {countries.map((c) => (
        <option key={c.cca2} value={c.callingCode}>
          {c.name} ({c.callingCode})
        </option>
      ))}
    </select>
  );
}
