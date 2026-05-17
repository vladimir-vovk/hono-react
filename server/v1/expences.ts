import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'
import { z } from 'zod'

const expenceSchema = z.object({
  id: z.number().int().positive().min(1),
  title: z.string().min(3).max(100),
  amount: z.number().positive()
})

type Expence = z.infer<typeof expenceSchema>

const createExpenceSchema = expenceSchema.omit({ id: true })

const db: Expence[] = [
  { id: 1, title: 'milk', amount: 50 },
  { id: 2, title: 'bread', amount: 100 },
  { id: 3, title: 'cheese', amount: 300 }
]

export const expencesRoute = new Hono()
  .get('/', (c) => {
    return c.json({ expences: db })
  })
  .post('/', zValidator('json', createExpenceSchema), (c) => {
    const data = c.req.valid('json')
    const expence: Expence = {
      id: db.length + 1,
      ...data
    }
    db.push(expence)

    c.status(201)
    return c.json({ expence })
  })
  .get('/:id{[0-9]+}', (c) => {
    const id = Number.parseInt(c.req.param('id'))
    const expence = db.find((expence) => expence.id === id)

    if (!expence) {
      return c.notFound()
    }

    return c.json({ expence })
  })
  .delete('/:id{[0-9]+}', (c) => {
    const id = Number.parseInt(c.req.param('id'))
    const index = db.findIndex((expence) => expence.id === id)

    if (index === -1) {
      return c.notFound()
    }

    const expence = db.splice(index, 1)[0]
    return c.json({ expence })
  })
  .get('total-spent', (c) => {
    const amount = db.reduce((acc, item) => {
      return acc + item.amount
    }, 0)

    return c.json({ amount })
  })
