import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    try {
      // Clone response to avoid consuming body twice
      const clonedRes = res.clone();
      const errorData = await clonedRes.json();
      throw new Error(errorData.message || res.statusText);
    } catch (jsonError) {
      try {
        const text = await res.text();
        throw new Error(text || res.statusText);
      } catch (textError) {
        throw new Error(res.statusText || 'Unknown error');
      }
    }
  }
}

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || "";

// Removed legacy Mock API. All requests use real backend via apiRequest/getQueryFn.

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const fullUrl = `${API_BASE}${url}`;
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Include cookies for session-based auth
  };

  if (data) {
    if (data instanceof FormData) {
      // If data is FormData, don't set Content-Type (browser will set it with boundary)
      delete (options.headers as any)['Content-Type'];
      options.body = data;
    } else {
      options.body = JSON.stringify(data);
    }
  }

  const response = await fetch(fullUrl, options);
  await throwIfResNotOk(response);
  return response;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const path = queryKey.join("/") as string;
    const fullUrl = `${API_BASE}${path}`;
    
    try {
      const response = await fetch(fullUrl, {
        credentials: 'include', // Include cookies for session-based auth
      });
      
      if (response.status === 401 && unauthorizedBehavior === "returnNull") {
        return null;
      }
      
      await throwIfResNotOk(response);
      return await response.json();
    } catch (error) {
      if (unauthorizedBehavior === "returnNull" && error instanceof Error && 
          (error.message.includes('authentication') || error.message.includes('401'))) {
        return null;
      }
      throw error;
    }
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});