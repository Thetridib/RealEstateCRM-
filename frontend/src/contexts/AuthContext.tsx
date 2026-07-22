import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { api, setAuthToken } from '@/services/api'
import type { User, Organization } from '@/types'

interface AuthContextType {
  user: User | null
  organization: Organization | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: { email: string; password: string; name: string; organizationName: string }) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [organization, setOrganization] = useState<Organization | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      setAuthToken(token)
      api.auth.me()
        .then((res) => {
          setUser(res.user)
          setOrganization(res.organization)
        })
        .catch(() => {
          setAuthToken(null)
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = async (email: string, password: string) => {
    const res = await api.auth.login(email, password)
    setAuthToken(res.token)
    setUser(res.user)
    setOrganization(res.organization)
  }

  const register = async (data: { email: string; password: string; name: string; organizationName: string }) => {
    const res = await api.auth.register(data)
    setAuthToken(res.token)
    setUser(res.user)
    setOrganization(res.organization)
  }

  const logout = () => {
    setAuthToken(null)
    setUser(null)
    setOrganization(null)
  }

  return (
    <AuthContext.Provider value={{ user, organization, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
