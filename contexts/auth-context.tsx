'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react'
import type { User, UserRole } from '@/types'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, name: string) => Promise<void>
  googleAuth: (credential: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}

// SSR-safe localStorage helper
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    if (typeof window === 'undefined') return null
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key: string, value: string): void => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(key, value)
    } catch (error) {
      if (
        error instanceof DOMException &&
        error.name === 'QuotaExceededError'
      ) {
        // Fallback to sessionStorage or gracefully handle
        console.warn(
          'localStorage quota exceeded, falling back to sessionStorage'
        )
        try {
          sessionStorage.setItem(key, value)
        } catch {
          console.error(
            'Failed to store data in both localStorage and sessionStorage'
          )
        }
      }
    }
  },
  removeItem: (key: string): void => {
    if (typeof window === 'undefined') return
    try {
      localStorage.removeItem(key)
    } catch {
      // Ignore errors
    }
  },
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ⚠️ WARNING: DEVELOPMENT ONLY - DO NOT USE IN PRODUCTION
// These hardcoded credentials are for development and testing purposes only.
// In production, implement proper authentication with a backend API.
// See: ai-chat/lib/env.ts for environment variable configuration.
const USER_CREDENTIALS = [
  // Students (s101-s120)
  { email: 's1012025@college.edu', password: 'S!9f_t8GpvL2', role: 'student' as UserRole },
  { email: 's1022025@college.edu', password: 'E7p#Du2!bAkX', role: 'student' as UserRole },
  { email: 's1032025@college.edu', password: 'Tr8^s1Lp0ZwA', role: 'student' as UserRole },
  { email: 's1042025@college.edu', password: 'Vx_1Qw2e4!Lm', role: 'student' as UserRole },
  { email: 's1052025@college.edu', password: 'Kn!6H9as8_Lq', role: 'student' as UserRole },
  { email: 's1062025@college.edu', password: 'G$aP7mtQ!4e0', role: 'student' as UserRole },
  { email: 's1072025@college.edu', password: 'An2^Qw7_bZtK', role: 'student' as UserRole },
  { email: 's1082025@college.edu', password: 'Yi9@m2Zr6!P4', role: 'student' as UserRole },
  { email: 's1092025@college.edu', password: 'Ue!5H8qp1#Ls', role: 'student' as UserRole },
  { email: 's1102025@college.edu', password: 'Pr7!J2lP_qxF', role: 'student' as UserRole },
  { email: 's1112025@college.edu', password: 'Li!0S2kq5@Vw', role: 'student' as UserRole },
  { email: 's1122025@college.edu', password: 'Xb!9Gt3_v7Lp', role: 'student' as UserRole },
  { email: 's1132025@college.edu', password: 'Hu_7j#Pq8!St', role: 'student' as UserRole },
  { email: 's1142025@college.edu', password: 'Wa6!L9sm@2Xp', role: 'student' as UserRole },
  { email: 's1152025@college.edu', password: 'Tq!4D7un_8Vp', role: 'student' as UserRole },
  { email: 's1162025@college.edu', password: 'Cw#5Hr2_k8Vm', role: 'student' as UserRole },
  { email: 's1172025@college.edu', password: 'Rn#4Vt9!j7Wp', role: 'student' as UserRole },
  { email: 's1182025@college.edu', password: 'Mb0!Jx7_t4Lo', role: 'student' as UserRole },
  { email: 's1192025@college.edu', password: 'Lj!6Qp1_f2Gt', role: 'student' as UserRole },
  { email: 's1202025@college.edu', password: 'Ys5@F2bl!7Lc', role: 'student' as UserRole },
  // HODs
  { email: 'hod.cse@college.edu', password: 'hodCSE2025@', role: 'hod' as UserRole, department: 'CSE' },
  { email: 'hod.ece@college.edu', password: 'hodECE2025@', role: 'hod' as UserRole, department: 'ECE' },
  { email: 'hod.mechanical@college.edu', password: 'hodMech2025@', role: 'hod' as UserRole, department: 'Mechanical' },
  // Departments
  { email: 'cse@college.edu', password: 'deptCSE#2025', role: 'department' as UserRole, department: 'CSE' },
  { email: 'ece@college.edu', password: 'deptECE#2025', role: 'department' as UserRole, department: 'ECE' },
  { email: 'mechanical@college.edu', password: 'deptMech#2025', role: 'department' as UserRole, department: 'Mechanical' },
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is already logged in (from localStorage)
    const token = safeLocalStorage.getItem('token')
    const storedUser = safeLocalStorage.getItem('user')

    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        // Invalid stored user data, clear it
        safeLocalStorage.removeItem('token')
        safeLocalStorage.removeItem('user')
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))

    // Simple validation
    if (!email || !password) {
      throw new Error('Email and password are required')
    }

    // Find matching credentials
    const userCred = USER_CREDENTIALS.find(
      cred => cred.email === email && cred.password === password
    )

    if (!userCred) {
      throw new Error('Invalid email or password')
    }

    // Create user object based on credentials
    const user: User = {
      id: Date.now().toString(),
      name: userCred.role === 'student' 
        ? `Student ${email.split('@')[0].slice(1, 4)}`
        : userCred.role === 'hod'
        ? `HOD ${userCred.department}`
        : `${userCred.department} Department`,
      email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      role: userCred.role,
      ...(userCred.department && { department: userCred.department }),
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    // Store token and user
    const token = btoa(JSON.stringify({ email, timestamp: Date.now() }))
    safeLocalStorage.setItem('token', token)
    safeLocalStorage.setItem('user', JSON.stringify(user))

    setUser(user)
  }

  const signup = async (_email: string, _password: string, _name: string) => {
    // Disable signup for this demo - only use hardcoded credentials
    await new Promise(resolve => setTimeout(resolve, 500))
    throw new Error('Registration is disabled. Please use provided credentials to login.')
  }

  const googleAuth = async (_credential: string) => {
    // Disable Google auth for this demo - only use hardcoded credentials
    await new Promise(resolve => setTimeout(resolve, 500))
    throw new Error('Google authentication is disabled. Please use provided credentials to login.')
  }

  const logout = () => {
    safeLocalStorage.removeItem('token')
    safeLocalStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        signup,
        googleAuth,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
