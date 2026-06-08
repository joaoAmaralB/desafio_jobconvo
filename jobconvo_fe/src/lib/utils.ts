import { clsx, type ClassValue } from "clsx"
import { toast } from "sonner"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

type ToastTypes = "success" | "error" | "info" | "warning"

export function showToast(type: ToastTypes, message: string) {
  switch (type) {
    case "success":
      toast.success(message)
      break
    case "error":
      toast.error(message)
      break
    case "info":
      toast.info(message)
      break
    case "warning":
      toast.warning(message)
      break
  }
}

export const formatCurrency = (value: number | string) => {
  const numericValue = typeof value === "string" ? parseFloat(value) : value
  return numericValue.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

export const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }
  return new Date(dateString).toLocaleDateString("pt-BR", options)
}
