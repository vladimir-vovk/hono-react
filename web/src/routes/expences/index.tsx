import { createFileRoute } from '@tanstack/react-router'

import { Expences } from '@/pages'

export const Route = createFileRoute('/expences/')({
  component: Expences
})
