import { useQuery } from '@tanstack/react-query'
import type { InferResponseType } from 'hono/client'

import { Skeleton } from '@/shadcn/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/shadcn/components/ui/table'
import { api } from '@/utils'

const getExpences = async () => {
  const res = await api.v1.expences.$get()
  if (!res.ok) {
    throw new Error('fetch error')
  }

  const data = await res.json()
  return data
}

export const Expences = () => {
  const { data, error, isPending } = useQuery({
    queryKey: ['expences'],
    queryFn: () => getExpences()
  })

  if (error) {
    return <p>Error: {error.message}</p>
  }

  return (
    <>
      <h1 className="mt-4 text-center">Expences</h1>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isPending ? <BodySkeleton /> : <BodyData expences={data.expences} />}
        </TableBody>
      </Table>
    </>
  )
}

const BodySkeleton = () => {
  return Array(3)
    .fill(0)
    .map((_, i) => (
      <TableRow key={i}>
        <TableCell>
          <Skeleton className="h-4" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4" />
        </TableCell>
      </TableRow>
    ))
}

type Expences = InferResponseType<typeof api.v1.expences.$get>['expences']

type BodyDataProps = {
  expences: Expences
}

const BodyData = ({ expences }: BodyDataProps) => {
  return expences.map(({ id, title, amount }) => {
    return (
      <TableRow key={id}>
        <TableCell>{id}</TableCell>
        <TableCell>{title}</TableCell>
        <TableCell>{amount}</TableCell>
      </TableRow>
    )
  })
}
