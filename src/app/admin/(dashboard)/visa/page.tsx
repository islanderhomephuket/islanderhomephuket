import { ShieldAlert, Lock } from "lucide-react";
import { getVisaServiceRecords, isStale } from "@/lib/visa-records";
import { VisaRecordForm } from "@/components/admin/visa-record-form";

export const dynamic = "force-dynamic";

/**
 * Confidential visa service records.
 *
 * Internal operational notes from service providers — not government
 * requirements, and never rendered on a public page. The table is default-deny
 * under RLS and is only readable with the service-role key, which exists only
 * on the server behind this login.
 */
export default async function AdminVisaPage() {
  const result = await getVisaServiceRecords();

  return (
    <div>
      <header>
        <h1 className="font-display text-3xl font-semibold text-ink">
          Visa service records
        </h1>
        <p className="mt-1 text-sm text-ink/55">
          Internal only. Never shown on the website.
        </p>
      </header>

      <div className="mt-6 flex gap-3 border border-sand bg-cream p-5">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-ink/50" />
        <p className="text-sm leading-relaxed text-ink/65">
          These are operational notes supplied by service providers. They are
          not official Immigration Bureau requirements, and nothing here should
          be quoted to a client as one. Verify against the current orders before
          relying on a figure, and set the status to <strong>Verified</strong>{" "}
          only once you have.
        </p>
      </div>

      {!result.ok ? (
        <div className="mt-8 border border-dashed border-sand p-8">
          <Lock className="h-8 w-8 text-ink/35" />
          <h2 className="mt-4 font-display text-lg font-semibold text-ink">
            {result.reason === "no-table"
              ? "The table does not exist yet"
              : "Supabase is not configured here"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/60">
            {result.reason === "no-table" ? (
              <>
                Run{" "}
                <code className="bg-cream px-1.5 py-0.5 text-xs">
                  supabase/migrations/2026-12-11-visa-service-records.sql
                </code>{" "}
                in the Supabase SQL editor, then reload this page.
              </>
            ) : (
              "Add the Supabase environment variables and reload."
            )}
          </p>
          <p className="mt-3 text-xs text-ink/40">{result.message}</p>
        </div>
      ) : (
        <>
          <div className="mt-10 space-y-10">
            {result.records.map((r) => (
              <section key={r.id}>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {r.provider_name}
                  </h2>
                  <span className="rounded-full border border-sand px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em] capitalize text-ink/60">
                    {r.status}
                  </span>
                  {isStale(r) && (
                    <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-amber-700">
                      Re-verify
                    </span>
                  )}
                  <span className="text-xs text-ink/45">
                    {r.last_verified_on
                      ? `Last verified ${r.last_verified_on}`
                      : "Never verified"}
                  </span>
                </div>
                <div className="mt-4">
                  <VisaRecordForm record={r} />
                </div>
              </section>
            ))}
          </div>

          <section className="mt-14">
            <h2 className="font-display text-lg font-semibold text-ink">
              Add a record
            </h2>
            <div className="mt-4">
              <VisaRecordForm />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
