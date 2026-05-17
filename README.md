# Hono + React

## Bootstrap a project

Go to bun web page, grab the instructions and install bun.

Create a folder for the project.

Init the project with bun: `bun init` (select "Blank" variant).
Check everything works by running `bun index.ts`.

Add scripts to the package.json, so we can run our project easily.

```
  ...

  "scripts": {
    "start": "bun index.ts",
    "dev": "bun --watch index.ts"
  },
```

### Absolute imports

To use absolute path imports, e.g. `import { ComponentA } from 'src/components/A'` (notice path starts with `src`), we need to add the `paths` parameter to the `compilerOptions` of `tsconfig.json`.

```
    ...

    // Absolute imports
    "paths": {
      "src/*": ["./src/*"]
    }
```

### Check code for errors

#### TypeScript Compiler

Let's add a new `check-typescript` script to our `package.json`.

```
    "check-typescript": "tsc --noEmit",
```

#### ESLint

Add ESLint to the project:

```
bun create @eslint/config@latest
```

Add a new script to our `package.json`.

```
    "check-eslint": "eslint './src/**/*.{js,ts,jsx,tsx}'"
```

#### Lint Script

Let's combine TypeScript and ESLint checks so we can run both at once.
Add a new lint script to our package.json.

```
    "lint": "bun check-typescript && bun eslint"
```

### Prettier

[Prettier](https://prettier.io/) is an opinionated code formatter. Let's install it.

```
bun add -D prettier
```

We will also need `.prettierrc.js` config file in the project root.

```
export default {
  semi: false,
  trailingComma: 'none',
  singleQuote: true,
  printWidth: 100,
  tabWidth: 2,
  useTabs: false,
}
```

#### Sort Imports

Unsorted imports look ugly. Also, it could be hard to read and add new imports. So why not sort them automatically? We can do it with [trivago/prettier-plugin-sort-imports](https://github.com/trivago/prettier-plugin-sort-imports).

```
bun add -D @trivago/prettier-plugin-sort-imports
```

Add plugin configuration to the Prettier config `.prettierrc.js`.

```
export default {
  // ... prettier config here

  plugins: ['@trivago/prettier-plugin-sort-imports'],
  importOrderSeparation: true,
  importOrderSortSpecifiers: true,
  importOrderCaseInsensitive: true,
  importOrder: [
    '<THIRD_PARTY_MODULES>',
    // '^(.*)/components/(.*)$', // Add any folders you want to be separate
    '^src/(.*)$',
    '^(.*)/(?!generated)(.*)/(.*)$', // Everything not generated
    '^(.*)/generated/(.*)$', // Everything generated
    '^[./]' // Absolute path imports
  ]
}
```

Add a new prettier script to our `package.json`.

```
"format": "prettier --plugin '@trivago/prettier-plugin-sort-imports' --log-level error --no-error-on-unmatched-pattern --write src/**/*.{js,ts,jsx,tsx}"
```

### Husky

> [Husky](https://github.com/typicode/husky) improves your commits and more 🐶 woof!

We will use Husky to check if our commit messages follow the [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/) rules, run the lint check, and format staged code with Prettier and ESLint.

```
bun add --dev husky
bun add --dev @commitlint/config-conventional @commitlint/cli
bun add --dev lint-staged
```

Create a config for commitlint with `commitlint.config.js` file.

```
export default {
  extends: ['@commitlint/config-conventional']
}
```

Setup lint-staged with package.json > lint-staged configuration:

```
...
  "lint-staged": {
    "**/*.{js,jsx,ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ]
  },
...
```

Configure Husky with:

```
git init
bunx husky init
```

> The `init` command simplifies setting up Husky in a project. It creates a `pre-commit` script in `.husky/` and updates the prepare script in `package.json`.

To add a pre-commit hook we need to replace everything inside the `.husky/pre-commit` file with:

```
bunx --no-install lint-staged
```

To add a commit message hook we need to create the `.husky/commit-msg` file with:

```
bun run lint && bunx --no-install commitlint --edit "$1"
```

## Setup Bun Server

Change the `index.ts` file to:

```
const hostname = '127.0.0.1'
const port = process.env.PORT || 3000

Bun.serve({
  hostname,
  port,
  fetch(req) {
    return new Response('Hello world!')
  }
})

console.log(`The server is running on ${hostname}:${port}...`)
```

Run `bun dev` and open the `localhost:3000` in your browser to check that everything works.

## Add Hono

```
bun i hono
```

Add the `server/app.ts` file:

```
import { Hono } from 'hono'
import { logger } from 'hono/logger'

export const app = new Hono()

app.use(logger())

app.get('/ping', (c) => {
  return c.json({ message: 'pong' })
})
```

Now, import the `app` inside the `server/index.ts` and change `fetch` to the `app.fetch`. So all requests will be handled by the Hono.

```
import { app } from './app'

const hostname = '127.0.0.1'
const port = process.env.PORT || 3000

Bun.serve({
  hostname,
  port,
  fetch: app.fetch
})

console.log(`The server is running on ${hostname}:${port}...`)
```

Let's create more routes. Add the `server/routes` folder and create a new `expences.ts` file.

```
import { Hono } from 'hono'

export const expencesRoute = new Hono()

expencesRoute.get('/', (c) => {
  return c.json({ expences: [] })
})
```

Add created route to our main `app.ts`.

```
...
import { expencesRoute } from './v1/expences'

...
app.route('/api/v1/expences', expencesRoute)
```

## Data Types and Validation with Zod

Let's install `zod` and `zod-validator` first.

```
bun i zod
bun i @hono/zod-validator
```

Now we can add more routes to the `server/v1/expences.ts` using `zod` to describe our types and validate data.

```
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

expencesRoute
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
```

## Add Web App

```
bun create vite@latest
```

We can call it a 'web' or 'frontend' (or what ever you like). Choose 'React' using 'TypeScript'.
Now we have a separate `web` folder inside our project.

Let's update the `web/package.json` to use `bun` to run the `vite`.

```
  ...
  "scripts": {
    "dev": "bunx --bun vite",
    "build": "bunx --bun vite build",
    ...
```

To check everything working `cd web`, run `bun dev` and go to `localhost:5173`.

### Tailwind CSS

[Install](https://tailwindcss.com/docs/installation/using-vite) Tailwind CSS.

```
bun add --dev tailwindcss postcss autoprefixer @tailwindcss/vite
bunx tailwindcss init -p
```

Add plugin to the `vite.config.ts`.

```
...
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
})
```

Import `tailwind` inside `web/src/index.css`.

```
@import "tailwindcss";
```

Update the `web/src/App.tsx`.

```
export const App = () => {
  return <h1 className="text-3xl font-bold underline">Hello world!</h1>
}
```

Check everything works by restarting the web: `bun dev`.

Add tailwind [support](https://tailwindcss.com/docs/editor-setup) for your editor.
Install [Prettier pluging](https://github.com/tailwindlabs/prettier-plugin-tailwindcss) for sorting tailwind classes.

```
bun i --dev prettier-plugin-tailwindcss
```

Update Prettier `.prettierrc.js` config.

```
  ...
  plugins: ['@trivago/prettier-plugin-sort-imports', 'prettier-plugin-tailwindcss'],
```

### Shadcn

Add shadcd following the official [doc](https://ui.shadcn.com/docs/installation/vite#existing-vite-project).

### Enable Vite Proxy in Development

To be able to call api endpoints on the same host as frontend app, let's setup a vite proxy inside `vite.config.ts`.
(add the `server` config)

```
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
```

### Serve Web Build in Production

To be able to serve our frontend app with our backend service we need to update the `server/app.ts`.

```
...
import { serveStatic } from 'hono/bun'

...
// We have the api handlers above.
// If none of them matched return "not found".
app.get('/api/*', (c) => c.notFound())

// Serve static if it's not related to api.
app.get('*', serveStatic({ root: './web/dist/' }))
app.get('*', serveStatic({ path: './web/dist/index.html' }))
```

### Add Build Script

```
    "build": "bun build ./server/index.ts --outdir ./server/dist --target bun && cd web && bun run build",
```

## Deploy on VPS

Add a Dockerfile.

```
FROM oven/bun:1 AS base
WORKDIR /app
ENV NODE_ENV="production"

FROM base AS build
COPY package.json bun.lock ./
COPY web/package.json web/bun.lock ./web/
RUN bun install
WORKDIR /app/web
RUN bun install
WORKDIR /app
COPY . .
RUN bun run build

FROM oven/bun:1 AS release
WORKDIR /app
COPY --from=build /app/server/dist ./server/dist
COPY --from=build /app/web/dist ./web/dist
COPY package.json bun.lock ./
RUN bun install --production --ignore-scripts
EXPOSE 3000
CMD ["bun", "run", "start"]
```

Add Docker build command.

```
    "docker:build": "docker build -t vvovk/hono-react:$(bun -p \"require('./package.json').version\") -t vvovk/hono-react:latest --platform='linux/amd64' .",

```

Push image to the docker hub.

```
docker push vvovk/hono-react:latest
```

Turn off root and password login with ssh. Set up VPS with docker compose, nginx, cert-bot.
Run the image with `docker compose up -d` (add `restart: unless-stopped`).

## Hono RPC

Export the "app type" from `server/app.ts`. We will need it to create a hono client on the web.

```
export type AppType = typeof apiRoutes
```

Notice that we need to add handlers to the `new Hono()` object itself, so that hono client could determine types correctly.

```
...
export const expencesRoute = new Hono()
  .get('/', (c) => {
    return c.json({ expences: db })
  })
...
```

Now we need to install the `hono` package on the client.

```
bun i hono
```

And create the `web/utils/api.ts` file with hono client `api` export.

```
import { hc } from 'hono/client'

import type { AppType } from '../../../server/app'

const client = hc<AppType>('/')
export const api = client.api
```

Now we can import the `api` hono client at any component and get the data we need.

```
import { api } from '@/utils'
...
const res = await api.v1.expences['total-spent'].$get()
const data = await res.json()
...
```

Let's add an alias to the `web` config, so we can access the `server` code easier.
Update the `web/tsconfig.app.json` -> `compilerOptions`.

```
   ...
    /* Import aliases */
    "paths": {
      "@/*": ["./src/*"],
      "@server/*": ["../server/*"]
    }
    ...
```

Update the `web/vite.config.ts` -> `resolve`.

```
  ...
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@server': path.resolve(__dirname, '../server')
    }
    ...
```

## TanStack Query

Install the library for the `web`.

```
bun add @tanstack/react-query
```

Update the `web/main.tsx`.

```
...
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

...
const client = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>
  </StrictMode>
)
```

Update the `web/src/widgets/TotalSpent/TotalSpent.tsx`.

```
import { api } from '@/utils'
import { useQuery } from '@tanstack/react-query'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/shadcn/components/ui/card'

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
```

## TanStack Router

Install the library.

```
bun add @tanstack/react-router
```

Install vite plugin.

```
bun add -D @tanstack/router-plugin
```

Update the `vite.config.ts`.

```
...
import { tanstackRouter } from '@tanstack/router-plugin/vite'
...
    // Add to plugins
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true
    })
    ...
```

Add router according to the [manual](https://tanstack.com/router/latest/docs/installation/manual).

## TanStack Form

Install the library.

```
bun add @tanstack/react-form
```

Follow the [Quick Start](https://tanstack.com/form/latest/docs/framework/react/quick-start) quide.
