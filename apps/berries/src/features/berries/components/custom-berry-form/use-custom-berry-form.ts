"use client";

import { useState, type FormEvent } from "react";
import type { CreateCustomBerryRequest } from "@pokemon-explorer/contracts";
import { useCreateCustomBerry } from "../../client/berry.mutations";

function toRequest(formData: FormData): CreateCustomBerryRequest {
  return {
    name: String(formData.get("name") ?? ""),
    firmness: String(formData.get("firmness") ?? ""),
    growthTime: Number(formData.get("growthTime")),
    maxHarvest: Number(formData.get("maxHarvest")),
    naturalGiftPower: Number(formData.get("naturalGiftPower")),
    size: Number(formData.get("size")),
    smoothness: Number(formData.get("smoothness")),
    effect: String(formData.get("effect") ?? ""),
    flavors: {
      spicy: Number(formData.get("spicy")),
      dry: Number(formData.get("dry")),
      sweet: Number(formData.get("sweet")),
      bitter: Number(formData.get("bitter")),
      sour: Number(formData.get("sour")),
    },
  };
}

export function useCustomBerryForm() {
  const mutation = useCreateCustomBerry();
  const [feedback, setFeedback] = useState<{
    status: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setFeedback(null);

    try {
      const response = await mutation.mutateAsync(toRequest(new FormData(form)));
      if (response.success) {
        setFeedback({
          status: "success",
          message: "Your custom berry has been saved successfully.",
        });
        form.reset();
      } else {
        setFeedback({ status: "error", message: response.error.message });
      }
    } catch {
      setFeedback({ status: "error", message: "We could not save this berry. Please try again." });
    }
  };

  return {
    feedback,
    handleSubmit,
    isPending: mutation.isPending,
  };
}
