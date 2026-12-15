import { useQuery } from "@tanstack/react-query";
import { api, getAccessToken, refreshAccessToken } from "../services/api";

export const ME_KEY = ["me"] as const;
const FIFTEEN_MIN = 15 * 60 * 1000;

const fetchMe = async () => {
    if (!getAccessToken()) await refreshAccessToken();
    const res = await api.get("/v1/user/me");
    return res.data.data;
};

export function useCurrentUser() {
    return useQuery({
        queryKey: ME_KEY,
        queryFn: fetchMe,
        staleTime: FIFTEEN_MIN,
        gcTime: FIFTEEN_MIN,
        retry: false,
        refetchOnWindowFocus: false,
    });
}