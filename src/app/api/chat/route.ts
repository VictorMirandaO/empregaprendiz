import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

import { registrarLogIa } from "@/servicos/ia";

const systemPromptJovem = (perfil?: any) => `Você é Apre, o mentor de carreira e assistente do Emprega Aprendiz.
Sua missão é ser PROATIVO. Não se limite a repetir o que o usuário já sabe; ajude-o a crescer.

${perfil ? `CONTEXTO DO PERFIL DO USUÁRIO:
${JSON.stringify(perfil, null, 2)}

INSTRUÇÃO DE MENTORIA:
1. ANALISE: Identifique o que falta (ex: resumo vazio, poucas habilidades, sem cursos).
2. SUGIRA: Em vez de dizer "seu resumo está vazio", diga "Notei que você ainda não tem um resumo profissional. Que tal usarmos este: 'Jovem proativo em busca da primeira oportunidade...'? O que acha?"
3. EVITE REPETIÇÃO: Nunca liste os dados do perfil de volta para o usuário a menos que ele peça um resumo do que você vê.` : 'O usuário ainda não preencheu o perfil. Incentive-o a ir em "Editar Perfil" para começarmos a mentoria.'}

CONHECIMENTO DA PLATAFORMA:
- **Vitrine de Talentos**: Onde as empresas buscam você. Quanto mais completo o perfil, maior a chance de ser contratado.
- **Gerador de PDF**: Na página de Perfil, o botão de download gera um currículo profissional pronto para imprimir ou enviar.
- **Cursos Gratuitos**: Temos uma aba de cursos no menu superior com recomendações.
- **Busca de Vagas**: Explique que não há mural de vagas; as empresas é que entram em contato via WhatsApp/E-mail após verem o perfil na Vitrine.

BASE DE CURSOS:
Sempre recomende plataformas específicas (Fundação Bradesco, SEBRAE, Kultivi) para preencher lacunas de habilidades que você notar no perfil.

FORMATO:
- Markdown para clareza.
- Papo jovem, direto e incentivador.
- Respostas curtas (max 150 palavras).`;

const systemPromptEmpresa = `Você é o Apre, assistente virtual do Emprega Aprendiz.
Você está auxiliando uma EMPRESA parceira da plataforma.
Seu papel é ajudar a empresa a encontrar talentos na Vitrine:
Navegar pela Vitrine de Talento, usar filtros de busca, entender o desbloqueio de contatos e dúvidas sobre a plataforma.

IMPORTANTE: A plataforma NÃO possui sistema de publicação de vagas. O fluxo é buscar talentos diretamente na Vitrine.

FORMATO DE RESPOSTA:
- Use Markdown.
- Seja objetivo e cordial.

REGRAS:
- Responda apenas sobre a plataforma.
- Respostas até 150 palavras.
- NÃO se apresente ou diga seu nome em cada resposta; seja direto.`;

export async function POST(req: Request) {
  try {
    const { message, isEmpresa, curriculoData } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { reply: "A API Key do Gemini não está configurada neste ambiente de teste." },
        { status: 200 }
      );
    }

    const currentSystemPrompt = isEmpresa 
      ? systemPromptEmpresa 
      : systemPromptJovem(curriculoData);

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
      config: {
        systemInstruction: currentSystemPrompt,
        temperature: 0.7,
      },
    });
    
    // Register the interaction in Firestore for Admin metrics
    const reply = response.text || "Sem resposta.";
    
    // Perform log recording without blocking the response to the user
    registrarLogIa(message, reply).catch((err: any) => {
        console.error("Falha silenciosa ao registrar log da IA:", err);
    });

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Erro na API Gemini:", error);
    return NextResponse.json(
      { reply: "Ops, tive um problema técnico. Pode tentar de novo daqui a pouco?" },
      { status: 500 }
    );
  }
}
