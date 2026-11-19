import { Client, User } from "./typesDB";

export interface SupportReason {
  documentId?: string;
  reason_name: string;
  slug: string;
  active: boolean;
}

export interface TypeSupport {
  documentId?: string;
  name_support: string;
  slug: string;
  active: boolean;
  support_reasons: SupportReason[];
}

export interface TicketPagination {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

export interface TicketsResponse {
  data: Ticket[];
  meta: {
    pagination: TicketPagination;
  };
}

export interface Ticket {
  documentId: string;
  nro_ticket: number;
  description?: string;
  ticket_detail: string;
  priority: string;
  ticket_status: string;
  subject?: string;
  scheduled_date?: Date | string;
  scheduled_time?: string;
  ticket_closure?: Date | string;
  scaled_to?: string;
  type_support?: TypeSupport;
  support_reason?: SupportReason;
  assigned_to?: User;
  cliente?: Client;
  client?: Client;
  createdAt?: string;
  updatedAt?: string;
}