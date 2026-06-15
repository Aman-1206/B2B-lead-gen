import { NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/authConfig";
import { getCurrentSession } from "@/lib/authSession";
import {
  addCreditsToUser,
  listCreditAccounts,
  setUserRemainingCredits,
} from "@/lib/credits";

type CreditUpdatePayload = {
  email?: string;
  name?: string;
  credits?: number;
  mode?: "add" | "set";
};

function parseCredits(value: unknown) {
  const credits = Number(value);
  if (!Number.isFinite(credits) || credits < 0) {
    throw new Error("Credits must be a non-negative number.");
  }

  return Math.floor(credits);
}

async function requireAdminSession() {
  const session = await getCurrentSession();
  if (!session) {
    return {
      error: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
      session: null,
    };
  }

  if (!isAdminEmail(session.email)) {
    return {
      error: NextResponse.json({ error: "Admin access required." }, { status: 403 }),
      session: null,
    };
  }

  return {
    error: null,
    session,
  };
}

export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (auth.error) {
      return auth.error;
    }

    const accounts = await listCreditAccounts();
    return NextResponse.json({ accounts });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to load credit accounts.",
      },
      { status: 400 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (auth.error || !auth.session) {
      return auth.error;
    }

    const body = (await request.json()) as CreditUpdatePayload;
    const email = body.email?.trim().toLowerCase() || "";
    const name = body.name?.trim() || undefined;
    const mode = body.mode === "set" ? "set" : "add";
    const credits = parseCredits(body.credits);

    if (!email) {
      throw new Error("User email is required.");
    }

    const account =
      mode === "set"
        ? await setUserRemainingCredits({
            adminEmail: auth.session.email,
            email,
            name,
            credits,
          })
        : await addCreditsToUser({
            adminEmail: auth.session.email,
            email,
            name,
            credits,
          });

    const accounts = await listCreditAccounts();

    return NextResponse.json({
      account,
      accounts,
      message:
        mode === "set"
          ? `Remaining credits for ${email} were updated to ${credits}.`
          : `${credits} credits were added to ${email}.`,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to update user credits.",
      },
      { status: 400 },
    );
  }
}
