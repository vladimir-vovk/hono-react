import { createFileRoute } from '@tanstack/react-router'

import { CreateExpence } from '@/pages'

export const Route = createFileRoute('/expences/create')({
  component: CreateExpence
})
