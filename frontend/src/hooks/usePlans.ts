import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";

export type Plan = {
    id: string;
    code: string;
    planName: string;
    description: string;
    planPrice: number | null;
    currency: string;
    validityDays: number | null;
    isRecommended: boolean;
    sortOrder: number;
    features: { id: string; title: string; sortOrder: number }[];
};

export function usePlans() {
    return useQuery({
        queryKey: ["plans"],
        queryFn: async () => (await api.get<{ data: Plan[] }>("/v1/plans")).data.data,
        staleTime: 5 * 60 * 1000,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),
    });
}