import { fetchUsers } from "@/lib/endpoint-api";
import { User } from "@/types/typesDB";
import { useQuery } from "@tanstack/react-query";

export function useUsers(enabled: boolean = true) {
  return useQuery({
    queryKey: ["users"],
    queryFn: () => fetchUsers(),
    staleTime: 1000 * 60 * 10,
    enabled,
    select: (response: { data: User[] }) => response.data,
  });
}
