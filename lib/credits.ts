import { getMongoClient, isMongoConfigured } from "@/lib/mongodb";

const DATABASE_NAME = process.env.MONGODB_DB_NAME || "leadgen";
const COLLECTION_NAME = "user_credits";

export type CreditAccount = {
  email: string;
  name?: string;
  totalCredits: number;
  usedCredits: number;
  remainingCredits: number;
  createdAt: Date;
  updatedAt: Date;
  updatedByEmail?: string;
};

export type CreditSummary = {
  email: string;
  name?: string;
  totalCredits: number;
  usedCredits: number;
  remainingCredits: number;
  creditsEnabled: boolean;
};

type CreditMutationInput = {
  adminEmail: string;
  email: string;
  name?: string;
  credits: number;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function normalizeName(name?: string) {
  const trimmedName = name?.trim();
  return trimmedName || undefined;
}

function sanitizeCreditAmount(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error("Credits must be a non-negative number.");
  }

  return Math.floor(value);
}

function buildEmptySummary(email: string, name?: string): CreditSummary {
  return {
    email: normalizeEmail(email),
    name: normalizeName(name),
    totalCredits: 0,
    usedCredits: 0,
    remainingCredits: 0,
    creditsEnabled: isMongoConfigured(),
  };
}

async function getCollection() {
  const client = await getMongoClient();
  return client.db(DATABASE_NAME).collection<CreditAccount>(COLLECTION_NAME);
}

function assertCreditsEnabled() {
  if (!isMongoConfigured()) {
    throw new Error("MongoDB is required to manage and enforce user credits.");
  }
}

function toCreditSummary(account: CreditAccount): CreditSummary {
  return {
    email: account.email,
    name: account.name,
    totalCredits: account.totalCredits,
    usedCredits: account.usedCredits,
    remainingCredits: account.remainingCredits,
    creditsEnabled: true,
  };
}

export async function getCreditSummary(email: string, name?: string) {
  if (!email) {
    throw new Error("Email is required.");
  }

  if (!isMongoConfigured()) {
    return buildEmptySummary(email, name);
  }

  try {
    const collection = await getCollection();
    const account = await collection.findOne({ email: normalizeEmail(email) });

    if (!account) {
      return buildEmptySummary(email, name);
    }

    return toCreditSummary(account);
  } catch (error) {
    console.error("Failed to load credit summary.", error);
    return buildEmptySummary(email, name);
  }
}

export async function listCreditAccounts() {
  if (!isMongoConfigured()) {
    return [];
  }

  try {
    const collection = await getCollection();
    return await collection.find({}).sort({ updatedAt: -1, email: 1 }).toArray();
  } catch (error) {
    console.error("Failed to load credit accounts.", error);
    return [];
  }
}

export async function addCreditsToUser({ adminEmail, email, name, credits }: CreditMutationInput) {
  assertCreditsEnabled();

  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    throw new Error("User email is required.");
  }

  const creditsToAdd = sanitizeCreditAmount(credits);
  const now = new Date();
  const collection = await getCollection();

  await collection.updateOne(
    { email: normalizedEmail },
    {
      $setOnInsert: {
        email: normalizedEmail,
        createdAt: now,
        usedCredits: 0,
      },
      $set: {
        updatedAt: now,
        updatedByEmail: normalizeEmail(adminEmail),
        ...(normalizeName(name) ? { name: normalizeName(name) } : {}),
      },
      $inc: {
        totalCredits: creditsToAdd,
        remainingCredits: creditsToAdd,
      },
    },
    { upsert: true },
  );

  return getManagedCreditSummary(normalizedEmail);
}

export async function setUserRemainingCredits({
  adminEmail,
  email,
  name,
  credits,
}: CreditMutationInput) {
  assertCreditsEnabled();

  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    throw new Error("User email is required.");
  }

  const remainingCredits = sanitizeCreditAmount(credits);
  const now = new Date();
  const collection = await getCollection();
  const existing = await collection.findOne({ email: normalizedEmail });
  const usedCredits = existing?.usedCredits ?? 0;

  await collection.updateOne(
    { email: normalizedEmail },
    {
      $set: {
        email: normalizedEmail,
        name: normalizeName(name) || existing?.name,
        totalCredits: usedCredits + remainingCredits,
        usedCredits,
        remainingCredits,
        updatedAt: now,
        updatedByEmail: normalizeEmail(adminEmail),
      },
      $setOnInsert: {
        createdAt: now,
      },
    },
    { upsert: true },
  );

  return getManagedCreditSummary(normalizedEmail);
}

export async function reserveCreditsForGeneration(email: string, requestedLeadCount: number) {
  assertCreditsEnabled();

  const normalizedEmail = normalizeEmail(email);
  const requestedCredits = sanitizeCreditAmount(requestedLeadCount);
  if (requestedCredits < 1) {
    throw new Error("At least one credit is required to generate leads.");
  }

  const collection = await getCollection();
  const result = await collection.findOneAndUpdate(
    {
      email: normalizedEmail,
      remainingCredits: { $gte: requestedCredits },
    },
    {
      $inc: {
        remainingCredits: -requestedCredits,
      },
      $set: {
        updatedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
    },
  );

  if (!result) {
    throw new Error(
      requestedCredits === 1
        ? "You need at least 1 credit to generate a lead."
        : `You need ${requestedCredits} credits to generate ${requestedCredits} leads.`,
    );
  }

  return toCreditSummary(result);
}

export async function finalizeReservedCredits(
  email: string,
  requestedLeadCount: number,
  generatedLeadCount: number,
) {
  assertCreditsEnabled();

  const normalizedEmail = normalizeEmail(email);
  const reservedCredits = sanitizeCreditAmount(requestedLeadCount);
  const usedCredits = sanitizeCreditAmount(generatedLeadCount);

  if (usedCredits > reservedCredits) {
    throw new Error("Generated lead count cannot exceed reserved credits.");
  }

  const creditsToRefund = reservedCredits - usedCredits;
  const collection = await getCollection();
  const result = await collection.findOneAndUpdate(
    { email: normalizedEmail },
    {
      $inc: {
        usedCredits,
        remainingCredits: creditsToRefund,
      },
      $set: {
        updatedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
    },
  );

  if (!result) {
    throw new Error("Unable to finalize credit usage for this account.");
  }

  return toCreditSummary(result);
}

export async function refundReservedCredits(email: string, reservedLeadCount: number) {
  assertCreditsEnabled();

  const normalizedEmail = normalizeEmail(email);
  const creditsToRefund = sanitizeCreditAmount(reservedLeadCount);
  if (creditsToRefund < 1) {
    return getManagedCreditSummary(normalizedEmail);
  }

  const collection = await getCollection();
  const result = await collection.findOneAndUpdate(
    { email: normalizedEmail },
    {
      $inc: {
        remainingCredits: creditsToRefund,
      },
      $set: {
        updatedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
    },
  );

  if (!result) {
    throw new Error("Unable to refund credits for this account.");
  }

  return toCreditSummary(result);
}

export async function getManagedCreditSummary(email: string) {
  const summary = await getCreditSummary(email);
  if (!summary.creditsEnabled) {
    throw new Error("MongoDB is required to manage and enforce user credits.");
  }

  return summary;
}
