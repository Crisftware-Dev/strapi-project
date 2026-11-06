"use client";

import { useMemo, useState } from "react";
import { SupportI } from "@/components/icons/Icons";
import { TicketProvider, useTicketContext } from "@/contexts/ticket-context";
import ModalGeneral from "@/components/ui/ModalGeneral";
import type { Ticket } from "@/types/ticket";

const PRIORIDAD_COLOR: Record<string, string> = {
  LOW: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800",
  MEDIUM: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800",
  HIGH: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800",
  "VERY HIGH": "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-800",
  Alta: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  Media: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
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
  PENDIENTE: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800",
  AGENDADO: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800",
  "RE-AGENDADO": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-800",
  RESUELTO: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800",
  RECHAZADO: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border border-rose-200 dark:border-rose-800",
  Abierto: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  "En proceso": "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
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
    formData,
    handleField,
    resetFormData,
    handleCreateTicket,
    isCreatingTicket,
    notification,
    setNotification,
  } = useTicketContext();

  const [isModalOpen, setIsModalOpen] = useState(false);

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
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetFormData();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.ticket_detail?.trim()) {
      setNotification("El asunto o detalle del ticket es obligatorio.");
      return;
    }

    if (!formData.description?.trim()) {
      setNotification("La descripción del ticket es obligatoria.");
      return;
    }

    const success = await handleCreateTicket();
    if (success) {
      setIsModalOpen(false);
      resetFormData();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-5">
      {notification && (
        <div className="px-4 py-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-xs font-medium text-purple-700 dark:text-purple-300 flex justify-between items-center transition-all">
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

      <ModalGeneral
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={() => {}}
        title="Crear nuevo ticket de soporte"
        formId="soporte-ticket-modal-form"
        validator={isCreatingTicket}
        saveText={isCreatingTicket ? "Creando..." : "Crear ticket"}
        cancelText="Cancelar"
        maxWidth="max-w-2xl"
      >
        <form
          id="soporte-ticket-modal-form"
          onSubmit={handleSubmit}
          className="space-y-4 py-1"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="soporte-ticket-detail"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Asunto / Detalle del ticket <span className="text-red-500">*</span>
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
                htmlFor="soporte-escalado"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Escalado a / Área
              </label>
              <input
                id="soporte-escalado"
                type="text"
                value={formData.scaled_to || ""}
                onChange={(e) => handleField("scaled_to", e.target.value)}
                placeholder="Ej: Soporte N2 / Redes / Cuadrilla"
                className={inputCls}
              />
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
                value={formData.scheduled_time || ""}
                onChange={(e) => handleField("scheduled_time", e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="soporte-descripcion"
                className="text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                Descripción detallada <span className="text-red-500">*</span>
              </label>
              <textarea
                id="soporte-descripcion"
                required
                rows={4}
                value={formData.description || ""}
                onChange={(e) => handleField("description", e.target.value)}
                placeholder="Detalla la incidencia técnica, pruebas realizadas o notas del caso..."
                className={`${inputCls} resize-none`}
              />
            </div>
          </div>
        </form>
      </ModalGeneral>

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
