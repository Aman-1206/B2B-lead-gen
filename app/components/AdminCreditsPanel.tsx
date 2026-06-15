"use client";

import { FormEvent, useMemo, useState } from "react";
import type { CreditAccount } from "@/lib/credits";

type CreditAccountView = Omit<CreditAccount, "createdAt" | "updatedAt"> & {
  createdAt: string | Date;
  updatedAt: string | Date;
};

type AdminCreditsPanelProps = {
  initialAccounts: CreditAccountView[];
  mongoConfigured: boolean;
  sessionEmail: string;
};

type AdminCreditsResponse = {
  accounts?: CreditAccountView[];
  message?: string;
  error?: string;
};

export default function AdminCreditsPanel({
  initialAccounts,
  mongoConfigured,
  sessionEmail,
}: AdminCreditsPanelProps) {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [credits, setCredits] = useState("15");
  const [mode, setMode] = useState<"add" | "set">("add");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totals = useMemo(() => {
    return accounts.reduce(
      (summary, account) => {
        summary.totalCredits += account.totalCredits;
        summary.usedCredits += account.usedCredits;
        summary.remainingCredits += account.remainingCredits;
        return summary;
      },
      {
        totalCredits: 0,
        usedCredits: 0,
        remainingCredits: 0,
      },
    );
  }, [accounts]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);
    setNotice(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/credits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          name,
          credits: Number(credits),
          mode,
        }),
      });

      const data = (await response.json()) as AdminCreditsResponse;
      if (!response.ok) {
        throw new Error(data.error || "Unable to update user credits.");
      }

      setAccounts(data.accounts || []);
      setNotice(data.message || "Credits updated.");
      setEmail("");
      setName("");
      setCredits("15");
      setMode("add");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!mongoConfigured) {
    return (
      <section className="rounded-[1.75rem] border border-amber-200 bg-amber-50 px-6 py-5 text-amber-900">
        <h2 className="text-lg font-semibold">MongoDB is required for credits</h2>
        <p className="mt-2 text-sm leading-6">
          Add `MONGODB_URI` and `MONGODB_DB_NAME` to enable admin credit distribution and lead
          limits.
        </p>
      </section>
    );
  }

  return (
    <div className="grid gap-6">
      <section className="glass-card rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-teal-700">
              Credit Control
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">
              Assign or reset user balances
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Signed in as {sessionEmail}. Use add mode to top someone up, or set mode to replace
              their remaining balance directly.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/85 p-4 shadow-sm ring-1 ring-black/5">
              <p className="text-sm text-slate-500">Allocated</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">{totals.totalCredits}</p>
            </div>
            <div className="rounded-2xl bg-white/85 p-4 shadow-sm ring-1 ring-black/5">
              <p className="text-sm text-slate-500">Used</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">{totals.usedCredits}</p>
            </div>
            <div className="rounded-2xl bg-white/85 p-4 shadow-sm ring-1 ring-black/5">
              <p className="text-sm text-slate-500">Remaining</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900">
                {totals.remainingCredits}
              </p>
            </div>
          </div>
        </div>

        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">User Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="user@example.com"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                required
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">User Name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Optional display name"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">Mode</span>
              <select
                value={mode}
                onChange={(event) => setMode(event.target.value === "set" ? "set" : "add")}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
              >
                <option value="add">Add credits</option>
                <option value="set">Set remaining balance</option>
              </select>
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">
                {mode === "set" ? "Remaining Credits" : "Credits to Add"}
              </span>
              <input
                type="number"
                min={0}
                step={1}
                value={credits}
                onChange={(event) => setCredits(event.target.value)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                required
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center self-end rounded-2xl bg-slate-950 px-5 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? "Saving..." : mode === "set" ? "Set balance" : "Add credits"}
            </button>
          </div>
        </form>

        {error ? (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        {notice ? (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {notice}
          </div>
        ) : null}
      </section>

      <section className="rounded-[1.75rem] border border-slate-200 bg-white/85 p-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">User balances</h2>
            <p className="text-sm text-slate-600">
              Each final generated lead consumes one credit from the remaining balance.
            </p>
          </div>
          <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
            {accounts.length} tracked user{accounts.length === 1 ? "" : "s"}
          </div>
        </div>

        {accounts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No credit accounts yet. Add credits to create the first one.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="px-3 py-3 font-semibold">User</th>
                  <th className="px-3 py-3 font-semibold">Allocated</th>
                  <th className="px-3 py-3 font-semibold">Used</th>
                  <th className="px-3 py-3 font-semibold">Remaining</th>
                  <th className="px-3 py-3 font-semibold">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map((account) => (
                  <tr key={account.email} className="align-top">
                    <td className="px-3 py-4">
                      <p className="font-semibold text-slate-900">
                        {account.name || "Unnamed user"}
                      </p>
                      <p className="mt-1 break-words text-slate-600">{account.email}</p>
                    </td>
                    <td className="px-3 py-4 text-slate-800">{account.totalCredits}</td>
                    <td className="px-3 py-4 text-slate-800">{account.usedCredits}</td>
                    <td className="px-3 py-4">
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                        {account.remainingCredits} credits
                      </span>
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {new Date(account.updatedAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
