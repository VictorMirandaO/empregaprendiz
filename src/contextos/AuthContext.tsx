"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { 
  User, 
  onAuthStateChanged, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut
} from "firebase/auth"
import { auth, googleProvider } from "@/servicos/firebase"

interface AuthContextType {
  user: User | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signIn: (email: string, pass: string) => Promise<any>
  signUp: (email: string, pass: string, nome: string) => Promise<any>
  logOut: () => Promise<void>
  updateUserPhotoUrl: (photoURL: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!auth) {
      setLoading(false)
      return
    }
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signInWithGoogle = async () => {
    if (!auth) return
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (error) {
      console.error("Erro ao fazer login com Google", error)
    }
  }

  const signIn = async (email: string, pass: string) => {
    if (!auth) throw new Error("Autenticação indisponível")
    return await signInWithEmailAndPassword(auth, email, pass)
  }

  const signUp = async (email: string, pass: string, nome: string) => {
    if (!auth) throw new Error("Autenticação indisponível")
    const cred = await createUserWithEmailAndPassword(auth, email, pass)
    if (cred.user) {
      await updateProfile(cred.user, { displayName: nome })
    }
    return cred
  }

  const logOut = async () => {
    if (!auth) return
    try {
      await firebaseSignOut(auth)
    } catch (error) {
      console.error("Erro ao sair", error)
    }
  }

  const updateUserPhotoUrl = async (photoURL: string) => {
    if (!auth?.currentUser) return
    try {
      await updateProfile(auth.currentUser, { photoURL })
      // Forçar atualização do state para re-renderizar a foto
      setUser({ ...auth.currentUser } as User)
    } catch (error) {
      console.error("Erro ao atualizar foto", error)
      throw error
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signIn, signUp, logOut, updateUserPhotoUrl }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
