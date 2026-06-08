import { Link, useNavigate } from "react-router"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { userOptions } from "@/contexts/AuthContext"

export default function Navbar() {
  const navigate = useNavigate()

  const handleLogin = (role: userOptions) => {
    navigate(`/login?userType=${role}`)
  }

  return (
    <div className="w-full">
      <header className="flex w-full items-center px-6 py-2 shadow-md">
        <Link to="/">
          <h1 className="text-2xl font-semibold">Desafio JobConvo</h1>
        </Link>
        <NavigationMenu className="w-full max-w-none justify-end">
          <NavigationMenuList className="w-full gap-4">
            <NavigationMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger className="px-4 py-2 text-lg font-medium">
                  Entrar
                </DropdownMenuTrigger>

                <DropdownMenuContent align="start">
                  <DropdownMenuItem
                    className="text-md font-light"
                    onClick={() => handleLogin("candidate")}
                  >
                    Entrar como Candidato
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    className="text-md font-light"
                    onClick={() => handleLogin("company")}
                  >
                    Entrar como Empresa
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </header>
    </div>
  )
}
