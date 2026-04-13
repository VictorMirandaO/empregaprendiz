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
import { buscarEmpresaPorId } from "@/servicos/empresas"

export type UserType = "jovem" | "empresa"

interface AuthContextType {
  user: User | null
  userType: UserType | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signIn: (email: string, pass: string) => Promise<any>
  signUp: (email: string, pass: string, nome: string) => Promise<any>
  logOut: () => Promise<void>
  updateUserPhotoUrl: (photoURL: string) => Promise<void>
  refreshUserType: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userType, setUserType] = useState<UserType | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchUserType = async (uid: string) => {
    try {
      const emp = await buscarEmpresaPorId(uid)
      setUserType(emp ? "empresa" : "jovem")
    } catch (e) {
      setUserType("jovem")
    }
  }

  useEffect(() => {
    if (!auth) {
      setLoading(false)
      return
    }
    
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        await fetchUserType(currentUser.uid)
      } else {
        setUserType(null)
      }
      setUser(currentUser)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const refreshUserType = async () => {
    if (auth?.currentUser) {
      await fetchUserType(auth.currentUser.uid)
    }
  }

  const signInWithGoogle = async () => {
    if (!auth) return
    try {
      await signInWithPopup(auth, googleProvider)
      if (auth.currentUser) await fetchUserType(auth.currentUser.uid)
    } catch (error) {
      console.error("Erro ao fazer login com Google", error)
    }
  }

  const signIn = async (email: string, pass: string) => {
    if (!auth) throw new Error("Autenticação indisponível")
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass)
      if (cred.user) await fetchUserType(cred.user.uid)
      return cred
    } catch (error: any) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        throw new Error('E-mail não cadastrado ou senha incorreta.')
      }
      if (error.code === 'auth/wrong-password') {
        throw new Error('Senha incorreta.')
      }
      if (error.code === 'auth/too-many-requests') {
        throw new Error('Muitas tentativas. Aguarde alguns minutos.')
      }
      if (error.code === 'auth/user-disabled') {
        throw new Error('Esta conta foi desativada. Entre em contato com o suporte.')
      }
      throw new Error('Erro ao fazer login. Tente novamente.')
    }
  }

  const signUp = async (email: string, pass: string, nome: string) => {
    if (!auth) throw new Error("Autenticação indisponível")
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass)
      if (cred.user) {
        await updateProfile(cred.user, { displayName: nome })
        // Aqui não precisa dar fetchUserType pois o profile jovem demora a salvar e o padrão já é jovem. 
        // Se fosse signUp de empresa, seria lidado na página específica com refreshUserType.
        setUserType("jovem") 
      }
      return cred
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('Este e-mail já está cadastrado. Tente fazer login ou use outro e-mail.')
      }
      if (error.code === 'auth/weak-password') {
        throw new Error('A senha deve ter pelo menos 6 caracteres.')
      }
      if (error.code === 'auth/invalid-email') {
        throw new Error('E-mail inválido. Verifique e tente novamente.')
      }
      throw new Error('Erro ao criar conta. Tente novamente.')
    }
  }

  const logOut = async () => {
    if (!auth) return
    try {
      await firebaseSignOut(auth)
      setUserType(null)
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
    <AuthContext.Provider value={{ user, userType, loading, signInWithGoogle, signIn, signUp, logOut, updateUserPhotoUrl, refreshUserType }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
