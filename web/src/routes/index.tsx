import { createFileRoute } from '@tanstack/react-router'

import { TotalSpent } from '@/widgets'

export const Route = createFileRoute('/')({
  component: Index
})

// eslint-disable-next-line react-refresh/only-export-components
function Index() {
  return (
    <div className="p-2">
      <h3 className="mb-2">Welcome Home!</h3>
      <TotalSpent />
    </div>
  )
}
