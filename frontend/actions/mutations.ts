"use server";

import type { Client, Plan, StrapiMedia } from "@/types/typesDB";
import { strapiJson } from "@/lib/api";
import { STRAPI_BASE_URL } from "@/lib/login-register";
import { isRedirectError } from "@/lib/jwt";
import {
  sanitizeClientPayload,
  sanitizeTicketPayload,
} from "@/lib/utils";
import { Balance } from "@/types/balance";
import { Invoice } from "@/types/invoice";
import { Ticket } from "@/types/ticket";

export interface InvoicePdfResult {
  base64: string;
  filename: string;
  mime: string;
}

export async function downloadInvoicePdfAction(
  documentId: string,
): Promise<InvoicePdfResult> {
  if (!documentId) {
    throw new Error("El documentId es requerido para descargar el PDF");
  }

  try {
    const { data } = await strapiJson<{ data: Invoice }>(
      `/api/invoices/${documentId}?populate[pdf]=true`,
    );

    if (!data?.pdf?.url) {
      throw new Error("La factura no tiene un PDF adjunto.");
    }

    const pdfUrl = data.pdf.url.startsWith("http")
      ? data.pdf.url
      : `${STRAPI_BASE_URL}${data.pdf.url}`;

    const response = await fetch(pdfUrl, { cache: "no-store" });
    if (!response.ok) {
      throw new Error("No se pudo obtener el PDF desde el servidor.");
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    return {
      base64: buffer.toString("base64"),
      filename: data.pdf.name || `factura-${data.invoice_nro}.pdf`,
      mime: data.pdf.mime || "application/pdf",
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error downloading invoice PDF:", error);
    throw new Error(
      error instanceof Error
        ? error.message
        : "Error al descargar el PDF de la factura",
    );
  }
}

export async function createClientAction(
  data: Partial<Omit<Client, "documentId" | "contrato">>,
): Promise<{ data: Client }> {
  try {
    const payload = sanitizeClientPayload(data);
    const response = await strapiJson<{
      data: Client;
      meta: Record<string, unknown>;
    }>("/api/clientes", {
      method: "POST",
      body: JSON.stringify({ data: payload }),
    });
    return { data: response.data };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error creating client:", error);
    throw new Error(
      error instanceof Error
        ? `Error al crear el cliente: ${error.message}`
        : "Error al crear el cliente",
    );
  }
}

export async function updateClientAction(
  documentId: string,
  data: Partial<Omit<Client, "documentId">>,
): Promise<{ data: Client }> {
  if (!documentId) {
    throw new Error("El documentId es requerido para actualizar el cliente");
  }

  try {
    const payload = sanitizeClientPayload(data);
    const response = await strapiJson<{
      data: Client;
      meta: Record<string, unknown>;
    }>(`/api/clientes/${documentId}`, {
      method: "PUT",
      body: JSON.stringify({ data: payload }),
    });
    return { data: response.data };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error updating client:", error);
    throw new Error(
      error instanceof Error
        ? `Error al actualizar el cliente: ${error.message}`
        : "Error al actualizar el cliente",
    );
  }
}

export async function uploadFileAction(
  formData: FormData,
): Promise<StrapiMedia[]> {
  try {
    return await strapiJson<StrapiMedia[]>("/api/upload", {
      method: "POST",
      body: formData,
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error uploading file:", error);
    throw new Error(
      error instanceof Error
        ? `Error al subir el archivo: ${error.message}`
        : "Error al subir el archivo",
    );
  }
}

export async function createPlanAction(
  data: Partial<Plan>,
): Promise<{ data: Plan }> {
  try {
    return await strapiJson<{ data: Plan }>("/api/plans", {
      method: "POST",
      body: JSON.stringify({ data }),
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error creating plan:", error);
    throw new Error(
      error instanceof Error
        ? `Error al crear el plan: ${error.message}`
        : "Error al crear el plan",
    );
  }
}

export async function createBalanceAction(
  data: Partial<Balance>,
): Promise<{ data: Balance }> {
  try {
    return await strapiJson<{ data: Balance }>("/api/balances", {
      method: "POST",
      body: JSON.stringify({ data }),
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error creating balance:", error);
    throw new Error(
      error instanceof Error
        ? `Error al crear el balance: ${error.message}`
        : "Error al crear el balance",
    );
  }
}

export async function updateBalanceAction(
  documentId: string,
  data: Partial<Omit<Balance, "documentId" | "id_balance">>,
): Promise<{ data: Balance }> {
  if (!documentId) {
    throw new Error("El documentId es requerido para actualizar el balance");
  }

  try {
    return await strapiJson<{ data: Balance }>(`/api/balances/${documentId}`, {
      method: "PUT",
      body: JSON.stringify({ data }),
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error updating balance:", error);
    throw new Error(
      error instanceof Error
        ? `Error al actualizar el balance: ${error.message}`
        : "Error al actualizar el balance",
    );
  }
}

export async function deleteBalanceAction(
  documentId: string,
): Promise<{ data: Balance | null }> {
  if (!documentId) {
    throw new Error("El documentId es requerido para eliminar el balance");
  }

  try {
    return await strapiJson<{ data: Balance | null }>(
      `/api/balances/${documentId}`,
      {
        method: "DELETE",
      },
    );
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error deleting balance:", error);
    throw new Error(
      error instanceof Error
        ? `Error al eliminar el balance: ${error.message}`
        : "Error al eliminar el balance",
    );
  }
}

export type InvoiceCreatePayload = Omit<
  Partial<Invoice>,
  "cliente" | "users_permissions_user"
> & {
  cliente?: string;
  users_permissions_user?: string;
};

export async function createInvoiceAction(
  data: InvoiceCreatePayload,
): Promise<{ data: Invoice }> {
  try {
    return await strapiJson<{ data: Invoice }>("/api/invoices", {
      method: "POST",
      body: JSON.stringify({ data }),
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error creating invoice:", error);
    throw new Error(
      error instanceof Error
        ? `Error al crear la factura: ${error.message}`
        : "Error al crear la factura",
    );
  }
}

export async function createTicketAction(
  data: Partial<Ticket>,
): Promise<{ data: Ticket }> {
  try {
    const payload = {
      ...sanitizeTicketPayload(data),
      nro_ticket:
        data.nro_ticket || Math.floor(100000 + Math.random() * 900000),
      priority: data.priority || "MEDIUM",
      ticket_status: data.ticket_status || "PENDIENTE",
    };
    return await strapiJson<{ data: Ticket }>("/api/tickets", {
      method: "POST",
      body: JSON.stringify({ data: payload }),
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error creating ticket:", error);
    throw new Error(
      error instanceof Error
        ? `Error al crear el ticket: ${error.message}`
        : "Error al crear el ticket",
    );
  }
}

export async function updateTicketAction(
  documentId: string,
  data: Partial<Ticket>,
): Promise<{ data: Ticket }> {
  if (!documentId) {
    throw new Error("El documentId es requerido para actualizar el ticket");
  }

  try {
    return await strapiJson<{ data: Ticket }>(`/api/tickets/${documentId}`, {
      method: "PUT",
      body: JSON.stringify({ data: sanitizeTicketPayload(data) }),
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("Error updating ticket:", error);
    throw new Error(
      error instanceof Error
        ? `Error al actualizar el ticket: ${error.message}`
        : "Error al actualizar el ticket",
    );
  }
}