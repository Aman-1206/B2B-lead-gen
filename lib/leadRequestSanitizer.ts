import type { LeadRequest } from "@/lib/generateMockLeads";
import { validateLeadRequest } from "@/lib/leadRequestValidation";

function splitLocation(location: string) {
  const [city = "", state = "", country = ""] = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return { city, state, country };
}

function buildLocationFromAddress(payload: Partial<LeadRequest>) {
  const parts = [payload.city, payload.country]
    .map((part) => part?.trim())
    .filter(Boolean);

  return parts.join(", ") || payload.location?.trim() || "";
}

export function sanitizeLeadRequest(payload: Partial<LeadRequest>): LeadRequest {
  const validationErrors = validateLeadRequest(payload);

  if (validationErrors.length > 0) {
    throw new Error(validationErrors[0]);
  }

  const location = buildLocationFromAddress(payload);
  const shouldBackfillFromLocation =
    !payload.city?.trim() &&
    !payload.country?.trim() &&
    Boolean(payload.location?.trim());
  const locationParts = shouldBackfillFromLocation ? splitLocation(location) : null;

  return {
    name: payload.name?.trim() || "Unknown User",
    companyType: payload.companyType?.trim() || "Business",
    leadPrompt: payload.leadPrompt?.trim() || "",
    location,
    city: payload.city?.trim() || locationParts?.city || "",
    landmark: payload.landmark?.trim() || "",
    state: payload.state?.trim() || "",
    country: payload.country?.trim() || locationParts?.country || "",
    postalCode: payload.postalCode?.trim() || "",
    testLeadCount: Math.min(15, Math.max(1, Math.round(Number(payload.testLeadCount) || 5))),
    numberOfLeads: Math.min(15, Math.max(1, Math.round(Number(payload.numberOfLeads) || 15))),
  };
}
