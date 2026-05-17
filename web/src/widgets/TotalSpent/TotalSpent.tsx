import { useQuery } from '@tanstack/react-query'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/shadcn/components/ui/card'
import { api } from '@/utils'

const totalSpent = async () => {
  const res = await api.v1.expences['total-spent'].$get()
  if (!res.ok) {
    throw new Error('server error')
  }

  const data = await res.json()
  return data
}

export const TotalSpent = () => {
  const { data, error, isPending } = useQuery({
    queryKey: ['totalSpent'],
    queryFn: totalSpent
  })

  if (isPending) {
    return <p>Loading...</p>
  }

  if (error) {
    return <p>Error: {error.message}</p>
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Total Spent</CardTitle>
        <CardDescription>The total amount you have spent:</CardDescription>
      </CardHeader>
      <CardContent>{isPending ? '...' : data.amount}</CardContent>
    </Card>
  )
}
