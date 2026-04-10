"use client";

type PendingMembership = {
  id: string;
  organizationId: string;
  organizationName: string;
  requestedAt: string;
};

type PendingMembershipsProps = {
  memberships: PendingMembership[];
};

export function PendingMemberships({ memberships }: PendingMembershipsProps) {
  if (!memberships.length) {
    return null;
  }

  return (
    <section className="mb-6 rounded-xl border border-border bg-card p-4">
      <h2 className="text-sm font-semibold">Pending organization requests</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Placeholder list while dashboard components are being finalized.
      </p>
      <ul className="mt-3 space-y-2">
        {memberships.map((membership) => (
          <li key={membership.id} className="text-sm">
            {membership.organizationName}
          </li>
        ))}
      </ul>
    </section>
  );
}
