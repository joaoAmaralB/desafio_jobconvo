import { Link, useNavigate } from "react-router"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/contexts/AuthContext"

export default function Navbar() {
  const { isCandidate, isCompany, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="w-full">
      <header className="flex w-full items-center px-6 py-2 shadow-md">
        <Link to="/home">
          <h1 className="text-2xl font-semibold">Desafio JobConvo</h1>
        </Link>
        <NavigationMenu className="w-full max-w-none justify-end">
          <NavigationMenuList className="w-full gap-4">
            {isCompany ? (
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link to="/postings">
                    <span className="text-lg font-medium">
                      Ver Minhas Vagas
                    </span>
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ) : (
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link to="/postings">
                    <span className="text-lg font-medium">Ver Vagas</span>
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            )}
            {isCandidate && (
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link to="/applications">
                    <span className="text-lg font-medium">
                      Minhas Candidaturas
                    </span>
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            )}

            <NavigationMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger className="px-4 py-2 text-lg font-medium">
                  Minha Conta
                </DropdownMenuTrigger>

                <DropdownMenuContent align="start">
                  <DropdownMenuItem
                    className="text-md font-light"
                    onClick={() => navigate("/account")}
                  >
                    Editar informações
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    className="text-md font-light"
                    onClick={() => logout()}
                  >
                    Sair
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
