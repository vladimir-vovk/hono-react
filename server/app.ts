import { Hono } from 'hono'
import { serveStatic } from 'hono/bun'
import { logger } from 'hono/logger'

import { expencesRoute } from 's/v1/expences'

export const app = new Hono({ strict: false })

app.use(logger())

app.get('/ping', (c) => {
  return c.json({ message: 'pong' })
})

app.route('/api/v1/expences', expencesRoute)

app.get('*', serveStatic({ root: './web/dist/' }))
app.get('*', serveStatic({ path: './web/dist/index.html' }))
