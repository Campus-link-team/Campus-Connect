
import {
  createContext,
  useContext,
  useState,
} from 'react'

import {
  getCurrentUser,
  registerUser,
  loginUser,
  saveCurrentUser,
  logoutUser,
} from '../data/authStorage.js'

// 로그인 상태를 공유하는 Context
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // 저장된 로그인 정보 불러오기
  const [user, setUser] = useState(() => getCurrentUser())

  // 회원가입
  async function register(userData) {
    return await registerUser(userData)
  }

  // 로그인
  async function login(email, password) {
    const loggedInUser = await loginUser(email, password)

    saveCurrentUser(loggedInUser)
    setUser(loggedInUser)

    return loggedInUser
  }

  // 로그아웃
  function logout() {
    logoutUser()
    setUser(null)
  }

  // 로그인 여부
  const isLoggedIn = Boolean(user)

  const value = {
    user,
    isLoggedIn,
    register,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// 다른 컴포넌트에서 로그인 정보 사용
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth는 AuthProvider 내부에서 사용해야 합니다.'
    )
  }

  return context
}
