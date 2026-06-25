import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, expect, it, vi } from 'vitest'
import { RecipeForm } from './RecipeForm.tsx'

const renderForm = (onSubmit = vi.fn()) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <RecipeForm onSubmit={onSubmit} />
    </QueryClientProvider>,
  )
}

describe('RecipeForm', () => {
  it('renders required fields with accessible labels', () => {
    renderForm()
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/servings/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /save recipe/i })).toBeInTheDocument()
  })

  it('shows validation error when title is empty', async () => {
    const user = userEvent.setup()
    renderForm()
    await user.click(screen.getByRole('button', { name: /save recipe/i }))
    expect(await screen.findByText(/title is required/i)).toBeInTheDocument()
  })

  it('adds and removes ingredient rows', async () => {
    const user = userEvent.setup()
    renderForm()
    const [addIngredients] = screen.getAllByRole('button', { name: /add/i })
    await user.click(addIngredients as HTMLElement)
    const rows = screen.getAllByLabelText(/ingredient name/i)
    expect(rows.length).toBe(2)

    const [removeBtn] = screen.getAllByRole('button', { name: /remove ingredient/i })
    await user.click(removeBtn as HTMLElement)
    expect(screen.getAllByLabelText(/ingredient name/i).length).toBe(1)
  })

  it('calls onSubmit with form data when valid', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    renderForm(onSubmit)

    await user.type(screen.getByLabelText(/title/i), 'Test Recipe')
    await user.type(screen.getAllByLabelText(/ingredient name/i)[0] as HTMLElement, 'flour')
    await user.type(screen.getAllByLabelText(/step/i)[0] as HTMLElement, 'Mix ingredients')

    await user.click(screen.getByRole('button', { name: /save recipe/i }))
    expect(onSubmit).toHaveBeenCalledOnce()
    const arg = onSubmit.mock.calls[0]?.[0]
    expect(arg?.title).toBe('Test Recipe')
  })

  it('has no a11y violations', async () => {
    const { container } = renderForm()
    const results = await axe(container)
    expect(results.violations).toHaveLength(0)
  })
})
