"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  ReactNode,
} from "react";
import { createTicketAction, updateTicketAction } from "@/actions/mutations";
import { Ticket, TicketPagination } from "@/types/ticket";
import { useTickets } from "@/hooks/useTickets";
import { useTicketById } from "@/hooks/useTicketById";
import { toInputTime } from "@/lib/utils";

export type EditableTicketData = Partial<
  Omit<Ticket, "documentId" | "nro_ticket">
>;

export type FieldValue = string | number | boolean | null;

export interface TicketContextState {
  tickets: Ticket[];
  ticketsPagination: TicketPagination;
  ticketPage: number;
  setTicketPage: (page: number) => void;
  isLoadingTickets: boolean;
  isFetchingTickets: boolean;

  selectedTicketId: Ticket | null;
  setSelectedTicketId: (ticket: Ticket | null) => void;
  isUpdatingTicket: boolean;
  canEdit: boolean;
  handleUpdateTicket: (documentId: string, data: EditableTicketData) => Promise<boolean>;
  
  formData: EditableTicketData;
  setFormData: React.Dispatch<React.SetStateAction<EditableTicketData>>;
  handleField: (field: keyof EditableTicketData, value: FieldValue) => void;
  resetFormData: (ticket?: Ticket) => void;
  isCreatingTicket: boolean;
  handleCreateTicket: () => Promise<boolean>;
  
  notification: string | null;
  setNotification: (msg: string | null) => void;
  refetchTickets: () => void;
}

export const TicketContext = createContext<TicketContextState | undefined>(undefined);

const DEFAULT_TICKET_FORM: EditableTicketData = {
  priority: "MEDIUM",
  ticket_status: "PENDIENTE",
  ticket_detail: "",
  description: "",
  scaled_to: "",
  scheduled_date: "",
  scheduled_time: "",
};

const EMPTY_TICKET_PAGINATION: TicketPagination = {
  page: 1,
  pageSize: 20,
  pageCount: 1,
  total: 0,
};

export function TicketProvider({ children }: { children: ReactNode }) {
  const [selectedTicketId, setSelectedTicketId] = useState<Ticket | null>(null);
  const [formData, setFormData] = useState<EditableTicketData>(DEFAULT_TICKET_FORM);
  const [notification, setNotification] = useState<string | null>(null);
  const [isUpdatingTicket, setIsUpdatingTicket] = useState<boolean>(false);
  const [isCreatingTicket, setIsCreatingTicket] = useState<boolean>(false);
  const [ticketPage, setTicketPage] = useState(1);

  const {
    data: ticketsResponse,
    isLoading: isLoadingTickets,
    isFetching: isFetchingTickets,
    refetch: refetchTickets,
  } = useTickets(ticketPage, true);

  const tickets = ticketsResponse?.data ?? [];
  const ticketsPagination = ticketsResponse?.meta.pagination ?? {
    ...EMPTY_TICKET_PAGINATION,
    page: ticketPage,
  };

  useEffect(() => {
    if (
      ticketsPagination.pageCount > 0 &&
      ticketPage > ticketsPagination.pageCount
    ) {
      setTicketPage(ticketsPagination.pageCount);
    }
  }, [ticketPage, ticketsPagination.pageCount]);

  const { data: selectedTicket, isLoading: isLoadingDetail } = useTicketById(
    selectedTicketId?.documentId ?? "",
  );

  const handleField = useCallback(
    (field: keyof EditableTicketData, value: FieldValue) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 5000);
    return () => clearTimeout(timer);
  }, [notification]);

  const handleCreateTicket = useCallback(async (): Promise<boolean> => {
    setIsCreatingTicket(true);
    try{
      await createTicketAction(formData);
      setNotification("Ticket creado correctamente");
      refetchTickets();
      return true;
    } catch (err) {
      console.error(err);
      setNotification("Error al crear ticket");
      return false;
    } finally {
      setIsCreatingTicket(false);
    }
  }, [formData, refetchTickets])

  const handleUpdateTicket = useCallback(async (documentId: string, data: EditableTicketData): Promise<boolean> => {
    setIsUpdatingTicket(true);
    try {
      await updateTicketAction(documentId, data);
      setNotification("Ticket actualizado correctamente");
      refetchTickets();
      return true;
    } catch (err) {
      console.error(err);
      setNotification("Error al actualizar ticket");
      return false;
    } finally {
      setIsUpdatingTicket(false);
    }
  }, [refetchTickets])

  const resetFormData = useCallback((ticket?: Ticket) => {
    if (ticket) {
      setFormData({
        description: ticket.description || "",
        ticket_detail: ticket.ticket_detail || "",
        priority: ticket.priority || "MEDIUM",
        ticket_status: ticket.ticket_status || "PENDIENTE",
        subject: ticket.subject || "",
        scheduled_date: ticket.scheduled_date || "",
        scheduled_time: toInputTime(ticket.scheduled_time),
        ticket_closure: ticket.ticket_closure,
        scaled_to: ticket.scaled_to || "",
        type_support: ticket.type_support,
        support_reason: ticket.support_reason,
        assigned_to: ticket.assigned_to,
        cliente: ticket.cliente ?? ticket.client,
      });
    } else {
      setFormData(DEFAULT_TICKET_FORM);
    }
  }, []);

  useEffect(() => {
    if (selectedTicket) {
      resetFormData(selectedTicket);
    } else {
      resetFormData();
    }
  }, [selectedTicket, resetFormData]);

  const canEdit = useMemo(() => {
    if (!selectedTicket) return false;
    return selectedTicket.ticket_status !== "RESUELTO";
  }, [selectedTicket]);

  return (
    <TicketContext.Provider
      value={{
        tickets,
        ticketsPagination,
        ticketPage,
        setTicketPage,
        isLoadingTickets,
        isFetchingTickets,
        selectedTicketId,
        isCreatingTicket,
        isUpdatingTicket,
        setSelectedTicketId,
        formData,
        setFormData,
        resetFormData,
        handleField,
        handleCreateTicket,
        handleUpdateTicket,
        canEdit,
        notification,
        setNotification,
        refetchTickets,
      }}
    >
      {children}
    </TicketContext.Provider>
  );
}

export function useTicketContext() {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error("useTicketContext must be used within a TicketProvider");
  }
  return context;
}



/// AUN FALTA HACER LA VALIDACION CORRECTA, SOLO POR EL MOMENTO NO QUISE DEJAR ERRORES DE VISTA