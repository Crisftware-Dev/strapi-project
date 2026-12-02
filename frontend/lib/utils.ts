import { AppliedDiscount, Client, FileItem, Plan } from "@/types/typesDB";
import type { Ticket } from "@/types/ticket";
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatTicketNumber(
  ticket: Pick<Ticket, "nro_ticket" | "documentId">,
) {
  if (ticket.nro_ticket) {
    return `TKT-${String(ticket.nro_ticket).padStart(4, "0")}`;
  }

  if (ticket.documentId) {
    return `TKT-${ticket.documentId.slice(0, 6)}`;
  }

  return "TKT";
}

export function formatFullName(...parts: Array<string | null | undefined>) {
  return parts
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" ")
    .trim();
}

export function formatTicketDate(value?: Date | string | null) {
  if (!value) return "Sin fecha";

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Sin fecha";

  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function buildPageList(current: number, total: number): (number | "...")[] {
  if (total <= 1) return [];

  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "...")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);

  return pages;
}

export function toStrapiTime(value?: string | null): string | null {
  if (!value) return null;

  const match = value
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\.\d{1,3})?$/);

  if (!match) return null;

  const [, hours, minutes, seconds = "00"] = match;
  return `${hours.padStart(2, "0")}:${minutes}:${seconds}.000`;
}

export function toInputTime(value?: string | null): string {
  if (!value) return "";

  const match = value.match(/^(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : "";
}

const TICKET_WRITABLE_FIELDS = [
  "nro_ticket",
  "description",
  "ticket_detail",
  "priority",
  "ticket_status",
  "ticket_closure",
  "scaled_to",
] as const;

export function sanitizeTicketPayload(data: Partial<Ticket>) {
  const {
    cliente,
    client,
    assigned_to,
    type_support,
    support_reason,
    scheduled_time,
    scheduled_date,
  } = data;

  const has = (key: keyof Ticket) =>
    Object.prototype.hasOwnProperty.call(data, key);

  const payload: Record<string, unknown> = {};

  for (const field of TICKET_WRITABLE_FIELDS) {
    if (has(field) && data[field] !== undefined) {
      payload[field] = data[field];
    }
  }

  if (has("cliente") || has("client")) {
    payload.cliente = (cliente ?? client)?.documentId ?? null;
  }

  if (has("assigned_to")) {
    payload.assigned_to = assigned_to?.documentId ?? null;
  }

  if (has("type_support")) {
    payload.type_support = type_support?.documentId ?? null;
  }

  if (has("support_reason")) {
    payload.support_reason = support_reason?.documentId ?? null;
  }

  if (has("scheduled_time")) {
    payload.scheduled_time = toStrapiTime(scheduled_time);
  }

  if (has("scheduled_date")) {
    const date =
      typeof scheduled_date === "string" ? scheduled_date.split("T")[0] : "";
    payload.scheduled_date = date || null;
  }

  return payload;
}


export function sanitizeClientPayload(data: Partial<Omit<Client, "documentId">>) {
  const payload = { ...data };

  // Relaciones de solo lectura
  // const readOnly = ['seller_user', 'assigned_installer'];
  // readOnly.forEach(key => delete payload[key as keyof typeof payload]);

  // Relations
  if (payload.plans) {
    payload.plans = payload.plans.map(p => p.documentId) as unknown as Plan[];
  }

  if (payload.applied_discount) {
    payload.applied_discount = (payload.applied_discount.documentId || null) as unknown as AppliedDiscount;
  }

  // Componentes
  if (payload.discountLaw) {
    if (!payload.discountLaw.disability && !payload.discountLaw.oldAge) {
      payload.discountLaw = null;
    } else {
      payload.discountLaw = {
        disability: payload.discountLaw.disability,
        oldAge: payload.discountLaw.oldAge,
      };
    }
  }

  if (payload.contact) {
    payload.contact = {
      telephone: payload.contact.telephone ?? "",
      phoneSms: payload.contact.phoneSms ?? "",
      phoneTwo: payload.contact.phoneTwo ?? "",
    };
  }

  if (payload.location) {
    payload.location = {
      latitude: payload.location.latitude ?? "",
      longitude: payload.location.longitude ?? "",
    };
  }

  if (payload.reference) {
    payload.reference = payload.reference.map(ref => ({
      identificacion: ref.identificacion ?? "",
      fullnames: ref.fullnames ?? "",
      relationship: ref.relationship ?? "",
      phone: ref.phone ?? 0,
    }));
  }

  // Files
  if (payload.files?.length) {
    payload.files = payload.files.map((f: FileItem) => ({
      name: f.name,
      filename: f.filename,
      file: f.file?.[0]?.id ? [f.file[0].id] : [],
    }))as unknown as FileItem[];
    }

  return payload;
}
