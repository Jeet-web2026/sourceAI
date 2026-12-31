import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getAccessToken, refreshAccessToken } from "../services/api";

export const ME_KEY = ["me"] as const;
const FIFTEEN_MIN = 15 * 60 * 1000;
const ONE_DAY = 24 * 60 * 60 * 1000;

export type CurrentUser = {
    id: string;
    name: string;
    email: string;
    isEmailVerified: boolean;
    lastLoginAt: string;
    signedUpAt: string;
};

export type UpdateProfilePayload = {
    name: string;
    gender: string;
    company: string;
    location: string;
    dob?: string;
};

const fetchMe = async (): Promise<CurrentUser> => {
    if (!getAccessToken()) await refreshAccessToken();
    const res = await api.get("/v1/user/me");
    return res.data.data ?? res.data;
};

export function useCurrentUser() {
    return useQuery({
        queryKey: ME_KEY,
        queryFn: fetchMe,
        staleTime: FIFTEEN_MIN,
        gcTime: ONE_DAY,
        retry: false,
        refetchOnWindowFocus: false,
    });
}

export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: UpdateProfilePayload) => api.patch("/v1/user/me", payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ME_KEY }),
    });
}