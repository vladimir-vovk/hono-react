import { createRootRoute, Link, Outlet } from '@tanstack/react-router'

// eslint-disable-next-line react-refresh/only-export-components
const RootLayout = () => (
  <div className="m-auto w-3xl">
    <nav className="flex gap-2 p-2">
      <Link to="/" className="[&.active]:font-bold">
        Home
      </Link>
      <Link to="/about" className="[&.active]:font-bold">
        About
      </Link>
      <Link to="/expences" className="[&.active]:font-bold" activeOptions={{ exact: true }}>
        Expences
      </Link>
      <Link to="/expences/create" className="[&.active]:font-bold">
        Create
      </Link>
    </nav>

    <hr className="mb-2" />

    <main>
      <Outlet />
    </main>
  </div>
)

export const Route = createRootRoute({ component: RootLayout })
