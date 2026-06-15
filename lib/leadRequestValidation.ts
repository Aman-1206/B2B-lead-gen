import type { LeadRequest } from "@/lib/generateMockLeads";

const knownCountryNames = new Set([
  "india",
  "ind",
  "united states",
  "united states of america",
  "usa",
  "us",
  "united kingdom",
  "uk",
  "great britain",
  "england",
  "canada",
  "australia",
  "new zealand",
  "singapore",
  "uae",
  "united arab emirates",
  "germany",
  "france",
  "italy",
  "spain",
  "netherlands",
  "japan",
  "china",
  "brazil",
  "mexico",
]);

function normalizeToken(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function isKnownCountry(value: string) {
  return knownCountryNames.has(normalizeToken(value));
}

export function validateLeadRequest(payload: Partial<LeadRequest>) {
  const errors: string[] = [];
  const name = payload.name?.trim() || "";
  const companyType = payload.companyType?.trim() || "";
  const city = payload.city?.trim() || "";
  const country = payload.country?.trim() || "";
  const countryToken = normalizeToken(country);

  if (!name) {
    errors.push("Name is required.");
  }

  if (!companyType) {
    errors.push("Company type is required.");
  }

  if (!city) {
    errors.push("City is required.");
  }

  if (!country) {
    errors.push("Country is required.");
  }

  if (country && /\d/.test(country)) {
    errors.push("Country should contain a country name, not numbers or a postal code.");
  }

  if (country && !isKnownCountry(country) && countryToken.length < 3) {
    errors.push("Country should be a valid country name.");
  }

  const testLeadCount = Number(payload.testLeadCount);
  const numberOfLeads = Number(payload.numberOfLeads);

  if (!Number.isFinite(testLeadCount) || testLeadCount < 1 || testLeadCount > 15) {
    errors.push("Test leads must be between 1 and 15.");
  }

  if (!Number.isFinite(numberOfLeads) || numberOfLeads < 1 || numberOfLeads > 15) {
    errors.push("Final leads must be between 1 and 15.");
  }

  return errors;
}
