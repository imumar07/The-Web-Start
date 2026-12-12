// `notes` on clients, projects and payments is for admins only: strip it from anything sent to the portal.
// (`client_notes` is the client-visible field and is left in place.)
export function hideInternalNotes<T extends object>(row: T): T {
  return { ...row, notes: undefined };
}
