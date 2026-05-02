import { db } from "./firebase"
import { collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp, getCountFromServer } from "firebase/firestore"

export interface IaLog {
  id: string
  mensagemUsuario: string
  respostaIa: string
  criadoEm: Date | any
}

export async function registrarLogIa(mensagemUsuario: string, respostaIa: string) {
  if (!db) return
  await addDoc(collection(db, "logs_ia"), {
    mensagemUsuario,
    respostaIa,
    criadoEm: serverTimestamp()
  })
}

export async function buscarLogsIa(qtd: number = 20): Promise<IaLog[]> {
  if (!db) return []
  const q = query(collection(db, "logs_ia"), orderBy("criadoEm", "desc"), limit(qtd))
  const snap = await getDocs(q)
  return snap.docs.map(doc => {
    const data = doc.data()
    return {
      id: doc.id,
      ...data,
      criadoEm: data.criadoEm?.toDate() || new Date()
    } as IaLog
  })
}

export async function buscarQuantidadeLogsIa(): Promise<number> {
  if (!db) return 0
  const snap = await getCountFromServer(collection(db, "logs_ia"))
  return snap.data().count
}

export function formatarDataRelativa(data: Date | null | undefined): string {
  if (!data) return "Data desconhecida"
  const agora = new Date()
  const d = new Date(data)
  const diffMs = agora.getTime() - d.getTime()
  const diffHoras = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDias = Math.floor(diffHoras / 24)

  if (diffHoras < 1) return "Agora mesmo"
  if (diffHoras < 24) return `Há ${diffHoras} ${diffHoras === 1 ? "hora" : "horas"}`
  if (diffDias === 1) return "Ontem"
  if (diffDias < 7) return `Há ${diffDias} dias`
  return d.toLocaleDateString("pt-BR")
}
