"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Cache por 5 minutos por padrão
            staleTime: 5 * 60 * 1000,
            // Manter dados em cache por 10 minutos
            gcTime: 10 * 60 * 1000,
            // Retry automático em caso de erro
            retry: 1,
            // Refetch ao focar a janela
            refetchOnWindowFocus: false,
            // Não refetch ao reconectar
            refetchOnReconnect: true,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

