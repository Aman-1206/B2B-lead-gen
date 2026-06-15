import { redirect } from "next/navigation";
import AdminCreditsPanel from "@/app/components/AdminCreditsPanel";
import { isAdminEmail } from "@/lib/authConfig";
import { getCurrentSession } from "@/lib/authSession";
import { listCreditAccounts } from "@/lib/credits";
import { isMongoConfigured } from "@/lib/mongodb";

export default async function AdminPage() {
  const session = await getCurrentSession();

  if (!session || !isAdminEmail(session.email)) {
    redirect("/access-denied");
  }

  const mongoConfigured = isMongoConfigured();
  const accounts = mongoConfigured ? await listCreditAccounts() : [];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">Admin</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          Manage lead credits.
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">
          Distribute credits to each user and enforce a simple rule: 1 credit equals 1 lead in the
          final generation flow.
        </p>
      </div>

      <AdminCreditsPanel
        initialAccounts={accounts}
        mongoConfigured={mongoConfigured}
        sessionEmail={session.email}
      />
    </main>
  );
}
