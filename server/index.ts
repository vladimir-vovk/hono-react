import { app } from './app'

const hostname = '0.0.0.0'
const port = process.env.PORT || 3000

Bun.serve({
  hostname,
  port,
  fetch: app.fetch
})

console.log(`The server is running on ${hostname}:${port}...`)
