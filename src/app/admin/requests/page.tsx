import { setRequestStatus } from "@/app/admin/actions";
import { requireStaff } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { query } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { BODY_LABELS, type BodyType } from "@/types/car";
import type { CarRequest } from "@/types/carRequest";

export default async function AdminRequests() {
  await requireStaff();
  const requests = await query<CarRequest>("select * from car_requests order by array_position(array['new','contacted','closed'], status), id desc limit 200");
  return (
    <>
      <h1 className="mb-8 text-4xl">Car requests</h1>
      {requests.length === 0 && <p>No requests yet. They appear here when a customer uses "Ask for a car".</p>}
      <ul>
        {requests.map((r) => (
          <li key={r.id} className="grid gap-x-8 gap-y-3 border-b border-bark/30 py-5 md:grid-cols-[1fr_16rem_13rem]">
            <div>
              <h2 className="text-lg">{r.wanted}</h2>
              <p>{[r.body && BODY_LABELS[r.body as BodyType], r.min_year && `${r.min_year} or newer`, r.max_price && `up to ${formatMoney(r.max_price)}`].filter(Boolean).join(", ")}</p>
              {r.notes && <p className="mt-1 max-w-prose whitespace-pre-line">{r.notes}</p>}
            </div>
            <div className="min-w-0 break-words"><p className="font-semibold">{r.name}</p><p><a className="underline" href={`tel:${r.phone}`}>{r.phone}</a></p><p><a className="underline" href={`mailto:${r.email}`}>{r.email}</a></p><p>{formatDate(r.created_at)}</p></div>
            <form action={setRequestStatus} className="flex items-start gap-2">
              <input type="hidden" name="id" value={r.id} />
              <select name="status" defaultValue={r.status} key={r.status} aria-label={`Status of the request from ${r.name}`} className="field">
                <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
              </select>
              <button className="min-h-12 px-2 font-semibold underline">Save</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
