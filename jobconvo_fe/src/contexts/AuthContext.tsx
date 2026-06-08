import { api } from "@/axios"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"

export type userOptions = "candidate" | "company" | null
type AuthContextType = {
  email: string | null
  userType: userOptions
  loading: boolean
  isAuthenticated: boolean
  isCompany: boolean
  isCandidate: boolean
  refreshUser: () => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState<string | null>(null)
  const [userType, setUserType] = useState<userOptions>(null)
  const [loading, setLoading] = useState(true)

  const clearUser = () => {
    setEmail(null)
    setUserType(null)
  }

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.me()

      setEmail(response.data.email)
      setUserType(response.data.user_type)
    } catch {
      clearUser()
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  function logout() {
    api.logout().then(() => {
      clearUser()
      window.location.href = "/login"
    })
  }

  return (
    <AuthContext.Provider
      value={{
        email,
        userType,
        loading,
        isAuthenticated: !!email,
        isCompany: userType === "company",
        isCandidate: userType === "candidate",
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider")
  }

  return context
}
