"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SupportI, UserI } from "@/components/icons/Icons";
import { TicketProvider, useTicketContext } from "@/contexts/ticket-context";
import ModalGeneral from "@/components/ui/ModalGeneral";
import SearchClient from "@/components/ui/search-client";
import {
  CompactTable,
  Headers,
  PaymentRow,
} from "@/components/ui/compact-table";
import { useUsers } from "@/hooks/useUsers";
import { useTypeSupports } from "@/hooks/useTypeSupports";
import {
  buildPageList,
  cn,
  formatFullName,
  formatTicketDate,
  formatTicketNumber,
  toInputTime,
} from "@/lib/utils";
import type { Ticket } from "@/types/ticket";
import { Button } from "@/components/ui/button";
import { useTicketById } from "@/hooks/useTicketById";

const AREAS_SOPORTE = [
  "Soporte N1",
  "Soporte N2",
  "Redes",
  "Cuadrilla",
  "Administración",
] as const;

const PILL_BASE =
  "shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border";

const DEFAULT_PILL =
  "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900/40 dark:text-slate-400 dark:border-slate-800";

function SoporteContratosContent() {
  const {
    tickets,
    ticketsPagination,
    ticketPage,
    setTicketPage,
    isLoadingTickets,
    isFetchingTickets,
    resetFormData,
    isCreatingTicket,
    notification,
    setNotification,
  } = useTicketContext();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ticketId, setTickedId] = useState("");
  const [openTicket, setOpenTicket] = useState(false);

  const { metricPending, metricScheduled, metricResolved } = useMemo(() => {
    let pending = 0;
    let scheduled = 0;
    let resolved = 0;

    tickets.forEach((t: Ticket) => {
      const status = t.ticket_status;
      if (status === "PENDIENTE" || status === "Abierto") {
        pending++;
      } else if (
        status === "AGENDADO" ||
        status === "RE-AGENDADO" ||
        status === "En proceso"
      ) {
        scheduled++;
      } else if (status === "RESUELTO" || status === "Cerrado") {
        resolved++;
      }
    });

    return {
      metricPending: pending,
      metricScheduled: scheduled,
      metricResolved: resolved,
    };
  }, [tickets]);

  const handleOpenModal = () => {
    resetFormData();
    setTickedId("");
    setOpenTicket(false);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setOpenTicket(false);
    setTickedId("");
    resetFormData();
  };

  const handleEdit = (id: string) => {
    setTickedId(id);
    setOpenTicket(true);
    setIsModalOpen(true);
  };

  return (
    <div className="w-full mx-auto p-4 space-y-5">
      {notification && (
        <div className="px-4 py-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-xs font-medium text-purple-700 dark:text-purple-300 flex justify-between items-center transition-all relative z-1000">
          <span>{notification}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-purple-500 hover:text-purple-700 text-sm ml-2"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/40">
            <SupportI className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Soporte
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Gestión y seguimiento de tickets de soporte técnico.
            </p>
          </div>
        </div>
        <button
          id="soporte-nuevo-ticket"
          type="button"
          onClick={handleOpenModal}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1"
        >
          + Nuevo ticket
        </button>
      </div>

      <TicketOpen
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          ticketId ? `Editar ticket de soporte` : `Nuevo ticket de soporte`
        }
        validator={isCreatingTicket}
        ticketId={ticketId}
        openTicket={openTicket}
      />

      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "Abiertos / Pendientes",
            value: metricPending,
            color: "text-blue-600 dark:text-blue-400",
          },
          {
            label: "En proceso / Agendados",
            value: metricScheduled,
            color: "text-amber-600 dark:text-amber-400",
          },
          {
            label: "Cerrados / Resueltos",
            value: metricResolved,
            color: "text-emerald-600 dark:text-emerald-400",
          },
        ].map((m) => (
          <div
            key={m.label}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-center shadow-sm"
          >
            <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              {m.label}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 py-2.5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Tickets registrados ({ticketsPagination.total})
          </span>
          {isFetchingTickets ? (
            <span className="text-[11px] text-purple-600 dark:text-purple-400 animate-pulse">
              Actualizando...
            </span>
          ) : (
            <span className="text-[11px] text-gray-400 dark:text-gray-500">
              Página {ticketsPagination.page} de {ticketsPagination.pageCount}
            </span>
          )}
        </div>

        {isLoadingTickets ? (
          <div className="flex flex-col items-center justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
              Cargando tickets...
            </p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-indigo-50/50 dark:bg-indigo-950/30 flex items-center justify-center mb-3">
              <UserI className="w-6 h-6 text-indigo-400 opacity-60" />
            </div>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              No hay tickets registrados
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Haz clic en{" "}
              <strong className="text-purple-600 dark:text-purple-400">
                + Nuevo ticket
              </strong>{" "}
              para registrar uno.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <CompactTable
                gridCols="88px minmax(220px,1.6fr) minmax(110px,0.8fr) minmax(150px,1.1fr) minmax(120px,0.9fr) minmax(160px,1.1fr) minmax(120px,0.9fr) 110px 100px 76px"
                className="min-w-313.5"
              >
                <Headers
                  headers={[
                    "# Ticket",
                    "Nombres, apellidos y contrato",
                    "Ciudad del cliente",
                    "Tipo de soporte",
                    "Escalado a",
                    "Asignado a",
                    "Día de creación",
                    "Estado",
                    "Prioridad",
                    "Acción",
                  ]}
                />
                {tickets.map((t: Ticket) => {
                  const client = t.cliente ?? t.client;
                  const priorityKey = t.priority || "MEDIUM";
                  const statusKey = t.ticket_status || "PENDIENTE";

                  return (
                    <PaymentRow
                      key={t.documentId || t.nro_ticket}
                      className="min-h-13"
                      cells={[
                        <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400">
                          {formatTicketNumber(t)}
                        </span>,
                        <div className="flex w-full flex-col items-start gap-0.5 px-2 text-left">
                          <span className="max-w-full truncate text-xs font-medium text-gray-800 dark:text-gray-200">
                            {formatFullName(
                              client?.nombres,
                              client?.apellidos,
                            ) || "Sin cliente"}
                          </span>
                          {client?.contrato ? (
                            <span className="text-[10px] text-gray-500 dark:text-gray-400">
                              Contrato {client.contrato}
                            </span>
                          ) : null}
                        </div>,
                        <span className="text-[11px] text-gray-600 dark:text-gray-300">
                          {client?.ciudad || "—"}
                        </span>,
                        <span className="text-[11px] text-gray-600 dark:text-gray-300">
                          {t.type_support?.name_support || "—"}
                        </span>,
                        <span className="text-[11px] text-gray-600 dark:text-gray-300">
                          {t.scaled_to || "—"}
                        </span>,
                        <span className="text-[11px] text-gray-600 dark:text-gray-300">
                          {formatFullName(
                            t.assigned_to?.fullname,
                            t.assigned_to?.lastname,
                          ) || "Sin asignar"}
                        </span>,
                        <span className="text-[11px] text-gray-500 dark:text-gray-400">
                          {formatTicketDate(t.createdAt)}
                        </span>,
                        <span className={cn(PILL_BASE, DEFAULT_PILL)}>
                          {statusKey}
                        </span>,
                        <span className={cn(PILL_BASE, DEFAULT_PILL)}>
                          {priorityKey}
                        </span>,
                        <Button
                          variant="outline"
                          onClick={() => handleEdit(t.documentId)}
                          className="h-7 px-2 text-[10px] border-indigo-200 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-900/40"
                        >
                          Editar
                        </Button>,
                      ]}
                    />
                  );
                })}
              </CompactTable>
            </div>

            {ticketsPagination.pageCount > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-indigo-50 dark:border-indigo-900/20 bg-indigo-50/10 p-3">
                <Button
                  variant="outline"
                  className="h-8 border-indigo-200 px-3 text-xs text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
                  disabled={ticketPage <= 1 || isFetchingTickets}
                  onClick={() => setTicketPage(ticketPage - 1)}
                >
                  Anterior
                </Button>

                {buildPageList(ticketPage, ticketsPagination.pageCount).map(
                  (p, idx) =>
                    p === "..." ? (
                      <span
                        key={`dots-${idx}`}
                        className="select-none px-2 text-xs text-gray-400 dark:text-gray-500"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        disabled={isFetchingTickets}
                        onClick={() => setTicketPage(p)}
                        className={cn(
                          "h-8 min-w-8 rounded-md px-2 text-xs font-medium transition-colors",
                          p === ticketPage
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-gray-950 dark:text-indigo-400 dark:hover:bg-indigo-900/50",
                        )}
                      >
                        {p}
                      </button>
                    ),
                )}

                <Button
                  variant="outline"
                  className="h-8 border-indigo-200 px-3 text-xs text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
                  disabled={
                    ticketPage >= ticketsPagination.pageCount ||
                    isFetchingTickets
                  }
                  onClick={() => setTicketPage(ticketPage + 1)}
                >
                  Siguiente
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function SoporteContratos() {
  return (
    <TicketProvider>
      <SoporteContratosContent />
    </TicketProvider>
  );
}

const inputCls = `
  w-full px-3 py-2 text-xs
  bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700
  rounded-lg text-gray-900 dark:text-gray-100
  placeholder:text-gray-400 dark:placeholder:text-gray-500
  focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400
  transition-all duration-150
`;

interface TicketOpenProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  validator: boolean;
  ticketId?: string;
  openTicket: boolean;
}

function FormField({
  label,
  htmlFor,
  colSpan2,
  children,
}: {
  label: string;
  htmlFor: string;
  colSpan2?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`${colSpan2 ? "sm:col-span-2 " : ""}flex flex-col gap-1.5`}>
      <label
        htmlFor={htmlFor}
        className="text-xs font-semibold text-gray-700 dark:text-gray-300"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function FormSelect({
  id,
  label,
  value,
  onChange,
  disabled,
  colSpan2,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  colSpan2?: boolean;
  children: React.ReactNode;
}) {
  return (
    <FormField htmlFor={id} label={label} colSpan2={colSpan2}>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={inputCls}
      >
        {children}
      </select>
    </FormField>
  );
}

export function TicketOpen({
  isOpen,
  onClose,
  title,
  validator,
  ticketId,
  openTicket,
}: TicketOpenProps) {
  const {
    handleCreateTicket,
    formData,
    setFormData,
    resetFormData,
    setNotification,
    handleField,
    handleUpdateTicket,
  } = useTicketContext();

  const {
    data: users = [],
    isFetching: isFetchingUsers,
    isError: isUsersError,
    error: usersError,
    refetch: refetchUsers,
  } = useUsers(isOpen);
  const { data: typeSupports = [] } = useTypeSupports(isOpen);
  const { data: ticket } = useTicketById(ticketId || "");
  const hydratedTicketIdRef = useRef<string | null>(null);
  const reconciledTicketIdRef = useRef<string | null>(null);
  const wasModalOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && wasModalOpenRef.current) void refetchUsers();
    wasModalOpenRef.current = isOpen;
  }, [isOpen, refetchUsers]);

  useEffect(() => {
    if (!openTicket || !ticketId) {
      hydratedTicketIdRef.current = null;
      reconciledTicketIdRef.current = null;
      return;
    }

    if (
      !ticket ||
      ticket.documentId !== ticketId ||
      hydratedTicketIdRef.current === ticketId
    ) {
      return;
    }

    resetFormData(ticket);
    hydratedTicketIdRef.current = ticketId;
  }, [openTicket, ticketId, ticket, resetFormData]);

  useEffect(() => {
    if (
      !openTicket ||
      !ticketId ||
      !ticket ||
      ticket.documentId !== ticketId ||
      typeSupports.length === 0 ||
      reconciledTicketIdRef.current === ticketId
    ) {
      return;
    }

    const typeDocumentId = ticket.type_support?.documentId;
    if (!typeDocumentId) return;

    const canonicalTypeSupport = typeSupports.find(
      (typeSupport) => typeSupport.documentId === typeDocumentId,
    );
    if (!canonicalTypeSupport) return;

    const reasonDocumentId = ticket.support_reason?.documentId;
    const canonicalSupportReason = reasonDocumentId
      ? canonicalTypeSupport.support_reasons.find(
          (reason) => reason.documentId === reasonDocumentId,
        )
      : undefined;

    setFormData((prev) => ({
      ...prev,
      type_support: canonicalTypeSupport,
      support_reason: canonicalSupportReason ?? prev.support_reason,
    }));
    reconciledTicketIdRef.current = ticketId;
  }, [openTicket, ticketId, ticket, typeSupports, setFormData]);

  const selectedClient = formData.cliente ?? formData.client;
  const hasClient = Boolean(selectedClient);
  const selectedTypeDocumentId =
    formData.type_support?.documentId ?? ticket?.type_support?.documentId;
  const selectedTypeSupport =
    (selectedTypeDocumentId
      ? typeSupports.find(
          (typeSupport) => typeSupport.documentId === selectedTypeDocumentId,
        )
      : undefined) ??
    formData.type_support ??
    ticket?.type_support;
  const supportReasons = selectedTypeSupport?.support_reasons ?? [];

  const handleTypeSupportChange = (documentId: string) => {
    const typeSupport = typeSupports.find((t) => t.documentId === documentId);
    setFormData((prev) => ({
      ...prev,
      type_support: typeSupport,
      support_reason: undefined,
    }));
  };

  const handleSupportReasonChange = (documentId: string) => {
    const supportReason = supportReasons.find(
      (r) => r.documentId === documentId,
    );
    setFormData((prev) => ({ ...prev, support_reason: supportReason }));
  };

  const handleAssignedToChange = (documentId: string) => {
    const user = users.find((u) => u.documentId === documentId);
    setFormData((prev) => ({ ...prev, assigned_to: user }));
  };

  const clientSummary = selectedClient
    ? [
        { label: "Identificación", value: selectedClient.identificacion },
        { label: "Contrato", value: String(selectedClient.contrato ?? "") },
        {
          label: "Nombres y apellidos",
          value:
            `${selectedClient.nombres ?? ""} ${selectedClient.apellidos ?? ""}`.trim(),
        },
        { label: "Dirección", value: selectedClient.ciudad },
        {
          label: "Plan",
          value: [
            selectedClient.tipoPlan,
            (selectedClient.plans ?? []).map((p) => p.plan).join(", "),
          ]
            .filter(Boolean)
            .join(" · "),
        },
      ]
    : [];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.ticket_detail?.trim()) {
      setNotification("El asunto o detalle del ticket es obligatorio.");
      return;
    }

    if (!selectedClient) {
      setNotification("Debe asociar un cliente al ticket.");
      return;
    }

    if (openTicket) {      
      const success = await handleUpdateTicket(ticketId || "", formData);
      if (success) {
        onClose();
        resetFormData();
      }
    } else {
      const success = await handleCreateTicket();
      if (success) {
        onClose();
        resetFormData();
      }
    }
  };

  return (
    <ModalGeneral
      isOpen={isOpen}
      onClose={onClose}
      onSave={() => {}}
      title={title}
      formId="soporte-ticket-modal-form"
      validator={validator}
      disabled={!hasClient}
      saveText={validator ? "Guardando..." : "Guardar ticket"}
      cancelText="Cancelar"
      maxWidth="max-w-6xl"
    >
      <form
        id="soporte-ticket-modal-form"
        onSubmit={handleSubmit}
        className="space-y-4 py-1"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Cliente asociado
            </span>
            {!openTicket && (
              <SearchClient
                showContract={true}
                onSelectClient={(client) => {
                  setFormData((prev) => ({ ...prev, cliente: client }));
                  return true;
                }}
              />
            )}
            {hasClient && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-purple-50/40 dark:bg-purple-950/20 p-3">
                {clientSummary.map((item) => (
                  <div key={item.label} className="flex flex-col">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-purple-600/70 dark:text-purple-300/70">
                      {item.label}
                    </span>
                    <span className="text-xs text-gray-800 dark:text-gray-200">
                      {item.value || "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {!hasClient && !openTicket && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">
                Seleccione un cliente para habilitar el formulario.
              </p>
            )}
          </div>

          <fieldset
            disabled={!hasClient}
            className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 border-0 p-0 m-0 min-w-0 disabled:opacity-60"
          >
            <FormField
              htmlFor="soporte-ticket-detail"
              label="Asunto / Detalle del ticket *"
              colSpan2
            >
              <input
                id="soporte-ticket-detail"
                type="text"
                required
                value={formData.ticket_detail || ""}
                onChange={(e) => handleField("ticket_detail", e.target.value)}
                placeholder="Ej: Pérdida intermitente de conectividad"
                className={inputCls}
              />
            </FormField>

            <FormSelect
              id="soporte-tipo-soporte"
              label="Tipo de soporte"
              value={formData.type_support?.documentId ?? ticket?.type_support?.documentId ?? ""}
              onChange={handleTypeSupportChange}
            >
              <option value="">Seleccione...</option>
              {typeSupports.map((type) => (
                <option
                  key={type.documentId ?? type.slug}
                  value={type.documentId ?? ""}
                >
                  {type.name_support}
                </option>
              ))}
            </FormSelect>

            <FormSelect
              id="soporte-motivo"
              label="Motivo"
              value={formData.support_reason?.documentId ?? ticket?.support_reason?.documentId ?? ""}
              onChange={handleSupportReasonChange}
              disabled={!formData.type_support}
            >
              <option value="">Seleccione...</option>
              {supportReasons.map((reason) => (
                <option
                  key={reason.documentId ?? reason.slug}
                  value={reason.documentId ?? ""}
                >
                  {reason.reason_name}
                </option>
              ))}
            </FormSelect>

            <FormSelect
              id="soporte-prioridad"
              label="Prioridad"
              value={formData.priority || "MEDIUM"}
              onChange={(v) => handleField("priority", v)}
            >
              <option value="LOW">Baja (LOW)</option>
              <option value="MEDIUM">Media (MEDIUM)</option>
              <option value="HIGH">Alta (HIGH)</option>
              <option value="VERY HIGH">Muy Alta (VERY HIGH)</option>
            </FormSelect>

            <FormSelect
              id="soporte-estado"
              label="Estado inicial"
              value={formData.ticket_status || ticket?.ticket_status || "AGENDADO"}
              onChange={(v) => handleField("ticket_status", v)}
            >
              <option value="PENDIENTE">Pendiente</option>
              <option value="AGENDADO">Agendado</option>
              <option value="RE-AGENDADO">Re-agendado</option>
              <option value="RESUELTO">Resuelto</option>
              <option value="RECHAZADO">Rechazado</option>
            </FormSelect>

            <FormField htmlFor="soporte-asignado" label="Asignado a">
              <select
                id="soporte-asignado"
                value={
                  formData.assigned_to?.documentId ?? ticket?.assigned_to?.documentId ?? ""
                }
                onChange={(e) => handleAssignedToChange(e.target.value)}
                disabled={isFetchingUsers || isUsersError}
                className={inputCls}
              >
                <option value="">
                  {isFetchingUsers
                    ? "Cargando usuarios..."
                    : isUsersError
                      ? "No se pudieron cargar"
                      : users.length === 0
                        ? "No hay usuarios activos"
                        : "Seleccione..."}
                </option>
                {users.map((user) => (
                  <option key={user.documentId} value={user.documentId ?? ""}>
                    {`${user.fullname ?? ""} ${user.lastname ?? ""}`.trim()}
                  </option>
                ))}
              </select>
              {isUsersError && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">
                  {usersError instanceof Error
                    ? usersError.message
                    : "Error al cargar los usuarios."}
                </p>
              )}
            </FormField>

            <FormSelect
              id="soporte-escalado"
              label="Escalado a / Área"
              value={formData.scaled_to || ticket?.scaled_to || ""}
              onChange={(v) => handleField("scaled_to", v)}
            >
              <option value="">Seleccione...</option>
              {AREAS_SOPORTE.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </FormSelect>

            <FormField htmlFor="soporte-fecha" label="Fecha programada">
              <input
                id="soporte-fecha"
                type="date"
                value={
                  typeof formData.scheduled_date === "string"
                    ? formData.scheduled_date.split("T")[0]
                    : ""
                }
                onChange={(e) => handleField("scheduled_date", e.target.value)}
                className={inputCls}
              />
            </FormField>

            <FormField htmlFor="soporte-hora" label="Hora programada">
              <input
                id="soporte-hora"
                type="time"
                value={toInputTime(formData.scheduled_time)}
                onChange={(e) => handleField("scheduled_time", e.target.value)}
                className={inputCls}
              />
            </FormField>

            <FormField
              htmlFor="soporte-descripcion"
              label="Descripción detallada"
              colSpan2
            >
              <textarea
                id="soporte-descripcion"
                rows={4}
                value={formData.description || ticket?.description}
                onChange={(e) => handleField("description", e.target.value)}
                placeholder="Detalla la incidencia técnica, pruebas realizadas o notas del caso..."
                className={`${inputCls} resize-none`}
              />
            </FormField>
          </fieldset>
        </div>
      </form>
    </ModalGeneral>
  );
}
