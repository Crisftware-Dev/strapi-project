"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SupportI } from "@/components/icons/Icons";
import { TicketProvider, useTicketContext } from "@/contexts/ticket-context";
import ModalGeneral from "@/components/ui/ModalGeneral";
import SearchClient from "@/components/ui/search-client";
import { useUsers } from "@/hooks/useUsers";
import { useTypeSupports } from "@/hooks/useTypeSupports";
import { toInputTime } from "@/lib/utils";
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

const PRIORIDAD_COLOR: Record<string, string> = {
  LOW: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800",
  MEDIUM:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800",
  HIGH: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800",
  "VERY HIGH":
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-800",
  Alta: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  Media:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  Baja: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

const PRIORIDAD_LABEL: Record<string, string> = {
  LOW: "Baja",
  MEDIUM: "Media",
  HIGH: "Alta",
  "VERY HIGH": "Muy Alta",
  Alta: "Alta",
  Media: "Media",
  Baja: "Baja",
};

const ESTADO_COLOR: Record<string, string> = {
  PENDIENTE:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800",
  AGENDADO:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800",
  "RE-AGENDADO":
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-800",
  RESUELTO:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800",
  RECHAZADO:
    "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border border-rose-200 dark:border-rose-800",
  Abierto: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  "En proceso":
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Cerrado: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

const ESTADO_LABEL: Record<string, string> = {
  PENDIENTE: "Pendiente",
  AGENDADO: "Agendado",
  "RE-AGENDADO": "Re-agendado",
  RESUELTO: "Resuelto",
  RECHAZADO: "Rechazado",
  Abierto: "Abierto",
  "En proceso": "En proceso",
  Cerrado: "Cerrado",
};

function SoporteContratosContent() {
  const {
    tickets,
    isLoadingTickets,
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
    <div className="max-w-4xl mx-auto p-4 space-y-5">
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
            Tickets registrados ({tickets.length})
          </span>
          {isLoadingTickets && (
            <span className="text-[11px] text-purple-600 dark:text-purple-400 animate-pulse">
              Cargando...
            </span>
          )}
        </div>

        {tickets.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-500 dark:text-gray-400">
            No hay tickets registrados en este momento. Haz clic en{" "}
            <strong className="text-purple-600 dark:text-purple-400">
              + Nuevo ticket
            </strong>{" "}
            para registrar uno.
          </div>
        ) : (
          <ul className="divide-y divide-gray-50 dark:divide-gray-800">
            {tickets.map((t: Ticket) => {
              const ticketId = t.nro_ticket
                ? `TKT-${String(t.nro_ticket).padStart(4, "0")}`
                : t.documentId
                  ? `TKT-${t.documentId.slice(0, 6)}`
                  : "TKT";
              const priorityKey = t.priority || "MEDIUM";
              const statusKey = t.ticket_status || "PENDIENTE";
              const displayDate = t.scheduled_date
                ? String(t.scheduled_date).split("T")[0]
                : t.createdAt
                  ? new Date(t.createdAt).toLocaleDateString()
                  : "Sin fecha";

              return (
                <li
                  key={t.documentId || t.nro_ticket}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
                >
                  <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400 w-20 shrink-0">
                    {ticketId}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-800 dark:text-gray-200 font-medium truncate">
                      {t.ticket_detail || t.subject || "Sin asunto"}
                    </p>
                    {t.description && (
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                        {t.description}
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium ${PRIORIDAD_COLOR[priorityKey] || PRIORIDAD_COLOR.MEDIUM}`}
                  >
                    {PRIORIDAD_LABEL[priorityKey] || priorityKey}
                  </span>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium ${ESTADO_COLOR[statusKey] || ESTADO_COLOR.PENDIENTE}`}
                  >
                    {ESTADO_LABEL[statusKey] || statusKey}
                  </span>
                  <span className="shrink-0 text-[11px] text-gray-400">
                    {displayDate}
                  </span>
                  <Button
                    onClick={() => handleEdit(t.documentId)}
                    className={"text-[11px] font-mono  w-20 shrink-0"}
                  >
                    Editar
                  </Button>
                </li>
              );
            })}
          </ul>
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
  const wasModalOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && wasModalOpenRef.current) void refetchUsers();
    wasModalOpenRef.current = isOpen;
  }, [isOpen, refetchUsers]);

  useEffect(() => {
    if (!openTicket || !ticketId) {
      hydratedTicketIdRef.current = null;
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

  const selectedClient = formData.cliente ?? formData.client;
  const hasClient = Boolean(selectedClient);
  const supportReasons = formData.type_support?.support_reasons ?? [];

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
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="soporte-ticket-detail"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Asunto / Detalle del ticket{" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                id="soporte-ticket-detail"
                type="text"
                required
                value={formData.ticket_detail || ""}
                onChange={(e) => handleField("ticket_detail", e.target.value)}
                placeholder="Ej: Pérdida intermitente de conectividad"
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="soporte-tipo-soporte"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Tipo de soporte
              </label>
              <select
                id="soporte-tipo-soporte"
                value={formData.type_support?.documentId ?? ""}
                onChange={(e) => handleTypeSupportChange(e.target.value)}
                className={inputCls}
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
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="soporte-motivo"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Motivo
              </label>
              <select
                id="soporte-motivo"
                value={formData.support_reason?.documentId ?? ""}
                onChange={(e) => handleSupportReasonChange(e.target.value)}
                disabled={!formData.type_support}
                className={inputCls}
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
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="soporte-prioridad"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Prioridad
              </label>
              <select
                id="soporte-prioridad"
                value={formData.priority || "MEDIUM"}
                onChange={(e) => handleField("priority", e.target.value)}
                className={inputCls}
              >
                <option value="LOW">Baja (LOW)</option>
                <option value="MEDIUM">Media (MEDIUM)</option>
                <option value="HIGH">Alta (HIGH)</option>
                <option value="VERY HIGH">Muy Alta (VERY HIGH)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="soporte-estado"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Estado inicial
              </label>
              <select
                id="soporte-estado"
                value={formData.ticket_status || "PENDIENTE"}
                onChange={(e) => handleField("ticket_status", e.target.value)}
                className={inputCls}
              >
                <option value="PENDIENTE">Pendiente</option>
                <option value="AGENDADO">Agendado</option>
                <option value="RE-AGENDADO">Re-agendado</option>
                <option value="RESUELTO">Resuelto</option>
                <option value="RECHAZADO">Rechazado</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="soporte-asignado"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Asignado a
              </label>
              <select
                id="soporte-asignado"
                value={formData.assigned_to?.documentId ?? ""}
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
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="soporte-escalado"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Escalado a / Área
              </label>
              <select
                id="soporte-escalado"
                value={formData.scaled_to || ""}
                onChange={(e) => handleField("scaled_to", e.target.value)}
                className={inputCls}
              >
                <option value="">Seleccione...</option>
                {AREAS_SOPORTE.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="soporte-fecha"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Fecha programada
              </label>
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
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="soporte-hora"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Hora programada
              </label>
              <input
                id="soporte-hora"
                type="time"
                value={toInputTime(formData.scheduled_time)}
                onChange={(e) => handleField("scheduled_time", e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="soporte-descripcion"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Descripción detallada
              </label>
              <textarea
                id="soporte-descripcion"
                rows={4}
                value={formData.description || ""}
                onChange={(e) => handleField("description", e.target.value)}
                placeholder="Detalla la incidencia técnica, pruebas realizadas o notas del caso..."
                className={`${inputCls} resize-none`}
              />
            </div>
          </fieldset>
        </div>
      </form>
    </ModalGeneral>
  );
}
