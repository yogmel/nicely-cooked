import { useState, useCallback } from 'react'

export interface ToastMessage {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'destructive'
}

let toastQueue: ((msg: Omit<ToastMessage, 'id'>) => void) | null = null

export const toast = (msg: Omit<ToastMessage, 'id'>) => {
  toastQueue?.(msg)
}

export const useToastProvider = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const addToast = useCallback((msg: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev, { ...msg, id }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000)
  }, [])

  // Register globally so `toast()` can call it imperatively
  toastQueue = addToast

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return { toasts, dismiss }
}
