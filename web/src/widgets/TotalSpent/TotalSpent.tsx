import { useState } from 'react'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/shadcn/components/ui/card'

export const TotalSpent = () => {
  /* eslint-disable-next-line */
  const [totalSpent, setTotalSpent] = useState(123)

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Total Spent</CardTitle>
        <CardDescription>The total amount you have spent:</CardDescription>
      </CardHeader>
      <CardContent>{totalSpent}</CardContent>
    </Card>
  )
}
