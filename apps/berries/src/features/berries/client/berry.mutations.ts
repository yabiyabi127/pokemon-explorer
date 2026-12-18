"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCustomBerryAction } from "../server/create-berry.action";
import { berryKeys } from "./berry.keys";

export function useCreateCustomBerry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCustomBerryAction,
    onSuccess: async (response) => {
      if (response.success) {
        await queryClient.invalidateQueries({ queryKey: berryKeys.lists() });
      }
    },
  });
}
