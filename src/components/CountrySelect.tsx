import type { Country } from "../types";
import clsx from "clsx";

// Omit 'value' and 'onChange' from the standard HTML attributes to avoid
// conflicts with our simplified, developer-friendly props.
type CountrySelectProps = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "value" | "onChange"
> & {
  countries: Country[];
  value: string;
  onChange: (value: string) => void;
};

export default function CountrySelect({
  countries,
  value,
  onChange,
  className,
  ...rest
}: CountrySelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={clsx("p-2 border rounded bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600", className)}
      {...rest}
    >
      {countries.map((country) => (
        <option key={country.code} value={country.dial_code}>
          {country.flag && `${country.flag} `}{country.name} ({country.dial_code})
        </option>
      ))}
    </select>
  );
}