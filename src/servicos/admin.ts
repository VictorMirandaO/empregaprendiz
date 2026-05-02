import { db } from "./firebase"
import { collection, getDocs, query, orderBy, limit, getCountFromServer } from "firebase/firestore"

export async function buscarMetricas() {
  if (!db) return { totalUsuarios: 0, vagasAtivas: 0, totalInteresses: 0 }
  
  const snapUsers = await getCountFromServer(collection(db, "usuarios"))
  const snapInteracoes = await getCountFromServer(collection(db, "interacoes_vitrine"))
  
  return {
    totalUsuarios: snapUsers.data().count,
    vagasAtivas: 0, // deprecado
    totalInteresses: snapInteracoes.data().count
  }
}

export async function buscarUltimosUsuarios(qtd: number = 8) {
  if (!db) return []
  const q = query(collection(db, "usuarios"), orderBy("criadoEm", "desc"), limit(qtd))
  const snap = await getDocs(q)
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export async function buscarQuantidadeLogsIa() {
  if (!db) return 0
  const snap = await getCountFromServer(collection(db, "logs_ia"))
  return snap.data().count
}
