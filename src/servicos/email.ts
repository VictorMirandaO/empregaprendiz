import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export async function hashSenha(senha: string) {
  const msgBuffer = new TextEncoder().encode(senha);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function gerarCodigoAtivacao() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Retorna no formato XYZ-123 (6 caracteres alphanuméricos divididos no meio)
  return `${code.slice(0, 3)}-${code.slice(3, 6)}`;
}

export async function enviarEmailAtivacao(paraEmail: string, codigoAtivacao: string, nomeEmpresa: string) {
  if (!db) return false;
  
  try {
    // Integração nativa com a extensão "Trigger Email" do Firebase.
    // Basta adicionar um documento na coleção configurada (geralmente 'mail')
    await addDoc(collection(db, "mail"), {
      to: paraEmail,
      message: {
        subject: `Emprega Aprendiz - Código de Ativação: ${codigoAtivacao}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #111;">
            <h2 style="color: #0A0A0A;">Olá, ${nomeEmpresa}</h2>
            <p>Obrigado por se cadastrar na plataforma <strong>Emprega Aprendiz</strong>.</p>
            <p>Para ativar o seu acesso de empresa e começar a recrutar os melhores talentos, por favor insira o código abaixo na tela de ativação:</p>
            
            <div style="background-color: #F3F4F6; padding: 24px; text-align: center; border-radius: 12px; margin: 30px 0; border: 1px solid #E5E7EB;">
              <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0045F6; font-family: monospace;">${codigoAtivacao}</span>
            </div>
            
            <p style="font-size: 14px; color: #666;">Se você não solicitou este cadastro, pode ignorar este e-mail em segurança.</p>
            <br/>
            <p style="font-weight: bold;">Equipe Emprega Aprendiz</p>
          </div>
        `
      },
      createdAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error("Erro ao solicitar envio de email:", error);
    return false;
  }
}
