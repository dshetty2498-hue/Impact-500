import { writeFileSync } from "node:fs";
import { headquartersCoordinates } from "../data/headquarters-coordinates.generated";
import cityTimezones from "city-timezones";
import { companies } from "../lib/data";

const rows = cityTimezones.cityMapping as Array<{
  city: string;
  city_ascii: string;
  lat: number;
  lng: number;
  iso2: string;
  state_ansi: string;
  pop: number;
}>;

const output: Record<string, [number, number]> = {};
for (const company of companies) {
  const [city, state] = company.location.split(", ").map((part) => part.trim());
  if (headquartersCoordinates[company.location]) {
    output[company.location] = headquartersCoordinates[company.location];
    continue;
  }
  const matches = rows
    .filter(
      (row) =>
        row.iso2 === "US" &&
        row.state_ansi === state &&
        [row.city, row.city_ascii].some((value) => value.toLowerCase() === city.toLowerCase()),
    )
    .sort((a, b) => b.pop - a.pop);
  if (!matches[0]) throw new Error("Missing coordinates for " + company.location);
  output[company.location] = [matches[0].lng, matches[0].lat];
}

writeFileSync(
  "data/headquarters-coordinates.generated.ts",
  `// Generated from GeoNames (CC BY 4.0), https://www.geonames.org/, supplemented by city-timezones.\nexport const headquartersCoordinates: Record<string, [number, number]> = ${JSON.stringify(output, null, 2)};\n`,
);
console.log(
  `Matched ${Object.keys(output).length} distinct cities for ${companies.length} headquarters.`,
);
