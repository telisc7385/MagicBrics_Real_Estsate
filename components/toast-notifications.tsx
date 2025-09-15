"use client"
import { toast } from "@/hooks/use-toast"
import { CheckCircle, AlertCircle, XCircle, Info } from "lucide-react"

export interface ToastNotification {
  type: "success" | "error" | "warning" | "info"
  title: string
  description?: string
  duration?: number
}

const toastIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: Info,
}

const toastStyles = {
  success: "border-green-200 bg-green-50 text-green-800",
  error: "border-red-200 bg-red-50 text-red-800",
  warning: "border-orange-200 bg-orange-50 text-orange-800",
  info: "border-blue-200 bg-blue-50 text-blue-800",
}

export function showToast({ type, title, description, duration = 5000 }: ToastNotification) {
  const Icon = toastIcons[type]

  toast({
    description: (
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        <div>
          <div className="font-medium">{title}</div>
          {description && <div className="text-sm text-muted-foreground">{description}</div>}
        </div>
      </div>
    ),
    duration,
    className: toastStyles[type],
  })
}

// Utility functions for common toast types
export const toastSuccess = (title: string, description?: string) => showToast({ type: "success", title, description })

export const toastError = (title: string, description?: string) => showToast({ type: "error", title, description })

export const toastWarning = (title: string, description?: string) => showToast({ type: "warning", title, description })

export const toastInfo = (title: string, description?: string) => showToast({ type: "info", title, description })
