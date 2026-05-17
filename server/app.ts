import { Hono } from 'hono'
import { serveStatic } from 'hono/bun'
import { logger } from 'hono/logger'

import { expencesRoute } from './v1/expences'

export const app = new Hono({ strict: false })

app.use(logger())

app.get('/ping', (c) => {
  return c.json({ message: 'pong' })
})

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const apiRoutes = app.basePath('/api').route('/v1/expences', expencesRoute)

app.get('/api/*', (c) => c.notFound())
app.get('*', serveStatic({ root: './web/dist/' }))
app.get('*', serveStatic({ path: './web/dist/index.html' }))

export type AppType = typeof apiRoutes
