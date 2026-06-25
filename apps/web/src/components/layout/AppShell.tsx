import { Link } from '@tanstack/react-router'
import { ChefHat, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { useToastProvider } from '../../hooks/useToast.ts'
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from '../ui/toast.tsx'
import { Button } from '../ui/button.tsx'

export const AppShell = ({ children }: { children: ReactNode }) => {
  const { toasts, dismiss } = useToastProvider()

  return (
    <ToastProvider>
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto flex h-14 items-center justify-between px-4">
            <Link to="/" className="flex items-center gap-2 font-semibold">
              <ChefHat className="h-5 w-5" />
              <span>Nicely Cooked</span>
            </Link>
            <nav className="flex items-center gap-2">
              <Link to="/recipes">
                <Button variant="ghost" size="sm">Recipes</Button>
              </Link>
              <Link to="/recipes/new">
                <Button size="sm">
                  <Plus className="h-4 w-4" />
                  New Recipe
                </Button>
              </Link>
            </nav>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">{children}</main>
      </div>
      {toasts.map((t) => (
        <Toast key={t.id} variant={t.variant} onOpenChange={(open) => { if (!open) dismiss(t.id) }}>
          <div className="grid gap-1">
            <ToastTitle>{t.title}</ToastTitle>
            {t.description && <ToastDescription>{t.description}</ToastDescription>}
          </div>
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  )
}
