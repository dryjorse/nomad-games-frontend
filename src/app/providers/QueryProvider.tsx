"use client";

import { ERROR_MESSAGES } from "@/shared/common/constants";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { notification } from "antd";
import { type FC, type PropsWithChildren, useState } from "react";

const QueryProvider: FC<PropsWithChildren> = ({ children }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { refetchOnWindowFocus: false, retry: false },
          mutations: {
            onError: (error) => {
              const errorMessage = (
                error as unknown as {
                  response: {
                    data: {
                      code: keyof typeof ERROR_MESSAGES;
                      message: string;
                    };
                  };
                }
              )?.response?.data.code;
              notification.error({
                title: ERROR_MESSAGES[errorMessage] || "An error occurred",
              });
            },
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

export default QueryProvider;
