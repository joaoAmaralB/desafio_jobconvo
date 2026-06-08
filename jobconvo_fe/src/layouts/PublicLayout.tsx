import Navbar from "@/components/NavBars/PublicNavbar"
import { Outlet } from "react-router"

export const PublicLayout = () => {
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
