import { fetchTypeSupports } from "@/lib/endpoint-api";
import { TypeSupport } from "@/types/ticket";
import { useQuery } from "@tanstack/react-query";

export function useTypeSupports(enabled: boolean = true) {
  return useQuery({
    queryKey: ["typeSupports"],
    queryFn: fetchTypeSupports,
    staleTime: 1000 * 60 * 10,
    enabled,
    select: (response: { data: TypeSupport[] }) => response.data,
  });
}
