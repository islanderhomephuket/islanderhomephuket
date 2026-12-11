/**
 * The editor for one confidential visa service record.
 *
 * Deliberately plain: a server-action form with no client JavaScript, because
 * nothing here needs to be interactive and the less this page does, the fewer
 * ways it has to leak.
 *
 * Note the two membership fields. They are in different fieldsets with their
 * own units in the label — "Membership duration (years)" and "Membership fee
 * (THB, one-time)" — and nothing on this page renders them in one sentence.
 * The business's note says 20 years and THB 6,000; those are two facts, and
 * one must never be read as the price of the other.
 */

import {
  saveVisaRecordAction,
  deleteVisaRecordAction,
} from "@/app/admin/actions";
import type { VisaServiceRecord } from "@/lib/visa-records";

const field =
  "mt-1.5 w-full border border-sand bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-ink/40";
const label = "text-xs font-semibold uppercase tracking-[0.1em] text-ink/55";

function Text({
  name,
  title,
  defaultValue,
  placeholder,
  hint,
}: {
  name: string;
  title: string;
  defaultValue?: string | number | null;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className={label}>{title}</span>
      <input
        name={name}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className={field}
      />
      {hint && <span className="mt-1 block text-xs text-ink/45">{hint}</span>}
    </label>
  );
}

function Area({
  name,
  title,
  defaultValue,
  hint,
  rows = 4,
}: {
  name: string;
  title: string;
  defaultValue?: string | null;
  hint?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className={label}>{title}</span>
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue ?? ""}
        className={field}
      />
      {hint && <span className="mt-1 block text-xs text-ink/45">{hint}</span>}
    </label>
  );
}

export function VisaRecordForm({ record }: { record?: VisaServiceRecord }) {
  return (
    <form
      action={saveVisaRecordAction}
      className="border border-sand bg-paper p-6"
    >
      {record && <input type="hidden" name="id" value={record.id} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <Text
          name="provider_name"
          title="Service provider name"
          defaultValue={record?.provider_name}
        />
        <Text
          name="provider_contact"
          title="Provider contact details"
          defaultValue={record?.provider_contact}
        />
        <Text
          name="membership_programme"
          title="Membership programme"
          defaultValue={record?.membership_programme}
        />
        <Text
          name="processing_estimate"
          title="Processing estimate"
          defaultValue={record?.processing_estimate}
          placeholder="approx. 1 month + 15 days"
        />
      </div>

      <fieldset className="mt-7 border border-sand p-5">
        <legend className="px-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink/55">
          Membership — duration and fee are separate figures
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Text
            name="membership_duration_years"
            title="Membership duration (years)"
            defaultValue={record?.membership_duration_years}
            hint="How long the membership runs. A duration, not a price."
          />
          <Text
            name="membership_fee_thb"
            title="Membership fee (THB, one-time)"
            defaultValue={record?.membership_fee_thb}
            hint="A one-time fee in baht. Not the price of the whole duration."
          />
        </div>
      </fieldset>

      <div className="mt-7 grid gap-5 sm:grid-cols-3">
        <Text
          name="visa_fee_thb"
          title="Visa fee (THB)"
          defaultValue={record?.visa_fee_thb}
          hint="Per 12-month period."
        />
        <Text
          name="government_fees_thb"
          title="Government fees (THB)"
          defaultValue={record?.government_fees_thb}
        />
        <Text
          name="service_fees_thb"
          title="Service fees (THB)"
          defaultValue={record?.service_fees_thb}
        />
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <Area
          name="required_documents"
          title="Required documents"
          defaultValue={record?.required_documents?.join("\n")}
          hint="One per line. Document NAMES only — never upload the documents themselves."
        />
        <Area
          name="applicable_property_types"
          title="Applicable property types"
          defaultValue={record?.applicable_property_types?.join("\n")}
          hint="One per line."
        />
      </div>

      <div className="mt-7 grid gap-5">
        <Area
          name="eligibility_restrictions"
          title="Eligibility restrictions"
          defaultValue={record?.eligibility_restrictions}
          rows={3}
        />
        <Area
          name="internal_comments"
          title="Internal comments"
          defaultValue={record?.internal_comments}
          rows={3}
          hint="Never shown on the website."
        />
      </div>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Last verification date</span>
          <input
            type="date"
            name="last_verified_on"
            defaultValue={record?.last_verified_on ?? ""}
            className={field}
          />
        </label>
        <label className="block">
          <span className={label}>Status</span>
          <select
            name="status"
            defaultValue={record?.status ?? "draft"}
            className={field}
          >
            <option value="draft">Draft</option>
            <option value="verified">Verified</option>
            <option value="expired">Expired</option>
          </select>
        </label>
      </div>

      <div className="mt-8 flex items-center gap-4">
        <button
          type="submit"
          className="bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-paper hover:bg-ink/85"
        >
          {record ? "Save record" : "Add record"}
        </button>
        {record && (
          <button
            type="submit"
            formAction={deleteVisaRecordAction}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/45 hover:text-ink"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
