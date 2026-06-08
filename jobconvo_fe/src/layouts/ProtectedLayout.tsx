import Navbar from "@/components/NavBars/PrivateNavbar"
import { useAuth } from "@/contexts/AuthContext"
import { Navigate, Outlet } from "react-router"

export default function ProtectedLayout() {
  const { loading, isAuthenticated } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Carregando...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="flex min-h-screen min-w-full flex-col bg-gray-100">
      <Navbar />
      <main className="flex w-full flex-1 p-4">
        <Outlet />
      </main>
      <footer className="w-full items-center justify-center bg-primary p-4 text-center text-white">
        Desenvolvido por{" "}
        <a
          href="https://github.com/joaoAmaralB"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          João Pedro Amaral Bonfim
        </a>
      </footer>
    </div>
  )
}
