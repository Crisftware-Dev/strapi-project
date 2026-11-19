"use server";

import type {
  Client,
  User,
  Plan,
  AppliedDiscount,
  ClientSearchFilters,
  ClientSearchResponse,
} from "@/types/typesDB";
import type { Invoice } from "@/types/invoice";
import { strapiJson } from "./api";
import { Balance } from "@/types/balance";
import {
  Ticket,
  TicketPagination,
  TicketsResponse,
  TypeSupport,
} from "@/types/ticket";

const CLIENT_POPULATE = [
  "populate[plans]=true",
  "populate[reference]=true",
  "populate[discountLaw]=true",
  "populate[contact]=true",
  "populate[files][populate][file]=true",
  "populate[applied_discount]=true",
  "populate[location]=true",
  "populate[seller_user]=true",
  "populate[assigned_installer]=true",
].join("&");

const CLIENT_SEARCH_PARAMS = [
  "fields[0]=nombres",
  "fields[1]=apellidos",
  "fields[2]=identificacion",
  "fields[3]=contrato",
  "fields[4]=ciudad",
  "fields[5]=estado",
  "fields[6]=tipoPlan",
  "populate[contact][fields][0]=telephone",
  "populate[contact][fields][1]=phoneSms",
  "populate[contact][fields][2]=phoneTwo",
  "populate[plans][fields][0]=plan",
  "pagination[pageSize]=500",
].join("&");

const CLIENT_SEARCH_FIELDS = [
  "fields[0]=nombres",
  "fields[1]=apellidos",
  "fields[2]=identificacion",
  "fields[3]=contrato",
  "fields[4]=ciudad",
  "fields[5]=estado",
  "fields[6]=tipoPlan",
  "populate[contact][fields][0]=telephone",
  "populate[contact][fields][1]=phoneSms",
  "populate[contact][fields][2]=phoneTwo",
  "populate[plans][fields][0]=plan",
].join("&");

const INVOICE_PDF_POPULATE = [
  "populate[cliente][fields][0]=nombres",
  "populate[cliente][fields][1]=apellidos",
  "populate[cliente][fields][2]=identificacion",
  "populate[cliente][fields][3]=email",
  "populate[cliente][fields][4]=ciudad",
  "populate[invoice_item]=true",
  "populate[payments]=true",
  "populate[pdf]=true",
].join("&");

const BALANCE_FILTERS = [
  "filters[cliente][documentId][$eq]={documentId}",
  "sort[0]=issued:desc",
  "sort[1]=id_balance:desc",
  "status=preview",
  "pagination[pageSize]=50",
].join("&");

const INVOICES_FILTERS = [
  "filters[cliente][documentId][$eq]={documentId}",
  "sort[0]=issue_date:desc",
  "populate[pdf]=true",
  "pagination[pageSize]=50",
].join("&");

const TICKETS_FILTERS = [
  "fields[0]=nro_ticket",
  "fields[1]=ticket_status",
  "fields[2]=priority",
  "fields[3]=scaled_to",
  "fields[4]=ticket_detail",
  "fields[5]=description",
  "fields[6]=scheduled_date",
  "fields[7]=scheduled_time",
  "fields[8]=createdAt",
  "populate[assigned_to]=true",
  "populate[cliente][fields][0]=contrato",
  "populate[cliente][fields][1]=nombres",
  "populate[cliente][fields][2]=apellidos",
  "populate[cliente][fields][3]=ciudad",
  "populate[type_support][fields][0]=name_support",
].join("&");

const SEARCH_PAGE_SIZE = 20;

export async function fetchClients(): Promise<{ data: Client[] }> {
  const response = await strapiJson<{
    data: Client[];
    meta: Record<string, unknown>;
  }>(`/api/clientes?${CLIENT_SEARCH_PARAMS}`);

  return { data: response.data };
}

export async function fetchClientsSearch(
  filters: ClientSearchFilters,
  page = 1,
  pageSize = SEARCH_PAGE_SIZE,
): Promise<ClientSearchResponse> {
  const queryParams = [CLIENT_SEARCH_FIELDS];

  let andIdx = 0;

  if (filters.nombres) {
    const value = encodeURIComponent(filters.nombres);
    queryParams.push(
      `filters[$and][${andIdx}][$or][0][nombres][$containsi]=${value}`,
      `filters[$and][${andIdx}][$or][1][apellidos][$containsi]=${value}`,
    );
    andIdx++;
  }

  if (filters.telefono) {
    const value = encodeURIComponent(filters.telefono);
    queryParams.push(
      `filters[$and][${andIdx}][$or][0][contact][telephone][$containsi]=${value}`,
      `filters[$and][${andIdx}][$or][1][contact][phoneSms][$containsi]=${value}`,
      `filters[$and][${andIdx}][$or][2][contact][phoneTwo][$containsi]=${value}`,
    );
    andIdx++;
  }

  if (filters.estado) {
    queryParams.push(
      `filters[$and][${andIdx}][estado][$eq]=${encodeURIComponent(filters.estado)}`,
    );
    andIdx++;
  }

  if (filters.plan) {
    queryParams.push(
      `filters[$and][${andIdx}][plans][plan][$eq]=${encodeURIComponent(filters.plan)}`,
    );
    andIdx++;
  }

  if (filters.medio) {
    queryParams.push(
      `filters[$and][${andIdx}][tipoPlan][$eq]=${encodeURIComponent(filters.medio)}`,
    );
    andIdx++;
  }

  queryParams.push(
    `pagination[page]=${page}`,
    `pagination[pageSize]=${pageSize}`,
  );

  const response = await strapiJson<ClientSearchResponse>(
    `/api/clientes?${queryParams.join("&")}`,
  );

  return response;
}

export async function fetchClientByContrato(
  contrato: string,
): Promise<{ data: Client[] }> {
  const params = [
    CLIENT_SEARCH_PARAMS,
    `filters[contrato][$eq]=${encodeURIComponent(contrato)}`,
    "pagination[pageSize]=10",
  ].join("&");

  const response = await strapiJson<{
    data: Client[];
    meta: Record<string, unknown>;
  }>(`/api/clientes?${params}`);

  return { data: response.data };
}

export async function fetchClientById(
  documentId: string,
): Promise<{ data: Client }> {
  if (!documentId) {
    throw new Error("El documentId es requerido para obtener el cliente");
  }

  const response = await strapiJson<{
    data: Client;
    meta: Record<string, unknown>;
  }>(`/api/clientes/${documentId}?${CLIENT_POPULATE}`);

  return { data: response.data };
}

export async function fetchUser() {
  const getUser = await strapiJson<User>("/api/users/me");

  return {
    documentId: getUser.documentId,
    fullname: getUser.fullname,
    lastname: getUser.lastname,
  };
}

export async function fetchPlans() {
  const response = await strapiJson<{
    data: Plan[];
    meta: Record<string, unknown>;
  }>("/api/plans");

  return { data: response.data };
}

export async function fetchUsers(): Promise<{ data: User[] }> {
  const params = [
    "fields[0]=fullname",
    "fields[1]=lastname",
    "filters[blocked][$eq]=false",
    "pagination[pageSize]=200",
  ].join("&");

  const users = await strapiJson<User[] | null>(`/api/users?${params}`);

  return { data: users ?? [] };
}

export async function fetchTypeSupports() {
  const params = [
    "populate[support_reasons]=true",
    "filters[active][$eq]=true",
    "pagination[pageSize]=200",
  ].join("&");

  const response = await strapiJson<{
    data: TypeSupport[];
    meta: Record<string, unknown>;
  }>(`/api/type-supports?${params}`);

  return { data: response.data };
}

export async function fetchAppliedDiscount() {
  const response = await strapiJson<{
    data: AppliedDiscount[];
    meta: Record<string, unknown>;
  }>("/api/applied-discounts");

  return { data: response.data };
}

export async function fetchInvoiceById(
  documentId: string,
): Promise<{ data: Invoice }> {
  if (!documentId) {
    throw new Error("El documentId es requerido para obtener la factura");
  }

  const response = await strapiJson<{
    data: Invoice;
    meta: Record<string, unknown>;
  }>(`/api/invoices/${documentId}?${INVOICE_PDF_POPULATE}`);

  return { data: response.data };
}

export async function fecthBalancesById(documentId: string) {
  if (!documentId) {
    throw new Error("El documentId es requerido para obtener los saldos pendientes");
  }

  const params = BALANCE_FILTERS.replace(
    "{documentId}",
    encodeURIComponent(documentId),
  );

  const response = await strapiJson<{
    data: Balance[];
    meta: Record<string, unknown>;
  }>(`/api/balances?${params}`);

  return { data: response.data };
}

export async function fecthInvoicesById(documentId: string) {
  if (!documentId) {
    throw new Error("El documentId es requerido para obtener las facturas");
  }

  const params = INVOICES_FILTERS.replace(
    "{documentId}",
    encodeURIComponent(documentId),
  );

  const response = await strapiJson<{
    data: Invoice[];
    meta: Record<string, unknown>;
  }>(`/api/invoices?${params}`);

  return { data: response.data };
}

export async function fetchTickets(page = 1): Promise<TicketsResponse> {
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const response = await strapiJson<TicketsResponse>(
    `/api/tickets?${TICKETS_FILTERS}&pagination[page]=${safePage}&pagination[pageSize]=20`,
  );

  const pagination: TicketPagination = response?.meta?.pagination ?? {
    page: safePage,
    pageSize: 20,
    pageCount: 1,
    total: response?.data?.length ?? 0,
  };

  return { data: response?.data ?? [], meta: { pagination } };
}

export async function fetchTicketById(documentId: string) {
  if (!documentId) {
    throw new Error("El documentId es requerido para obtener el ticket");
  }

  const response = await strapiJson<{
    data: Ticket;
    meta: Record<string, unknown>;
  }>(`/api/tickets/${documentId}?populate=*`);

  return { data: response.data };
}

export async function fetchTicketsById(documentId: string) {
  if (!documentId) {
    throw new Error("El documentId es requerido para obtener los tickets");
  }

  const params = TICKETS_FILTERS.replace(
    "{documentId}",
    encodeURIComponent(documentId),
  );

  const response = await strapiJson<{
    data: Ticket[];
    meta: Record<string, unknown>;
  }>(`/api/tickets?${params}`);

  return { data: response.data };
}