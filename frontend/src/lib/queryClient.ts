import { QueryClient } from "@tanstack/react-query";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";

export const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1 } },
});

export const persister = createAsyncStoragePersister({
    storage: window.localStorage,
});

export async function resetQueryCache() {
    queryClient.clear();
    await persister.removeClient();
}