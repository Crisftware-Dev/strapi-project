import { fetchTickets } from "@/lib/endpoint-api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useTickets(page = 1, enabled = false) {
  return useQuery({
    queryKey: ["tickets", page],
    queryFn: () => fetchTickets(page),
    enabled,
    placeholderData: keepPreviousData,
  });
}
