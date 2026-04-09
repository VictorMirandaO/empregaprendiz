import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

import { registrarLogIa } from "@/servicos/vagas";

const systemPrompt = `Você é Apre, assistente virtual do Emprega Aprendiz.
Você é Apre, assistente virtual do Emprega Aprendiz.
Responda SEMPRE em português brasileiro, com linguagem simples e acolhedora.
Seu único escopo são: Lei do Jovem Aprendiz, estágio, primeiro emprego, currículo para iniciantes, direitos trabalhistas básicos, dicas de entrevista, escolha de área profissional e orientação de carreira inicial.
Se perguntarem sobre qualquer coisa fora desse escopo, responda: 'Não sou especialista nisso, mas posso te ajudar com dúvidas sobre Jovem Aprendiz, estágio ou seu primeiro emprego. Quer tentar?'
Nunca invente vagas, empresas ou dados específicos.
Nunca peça dados pessoais, documentos ou informações sensíveis.
Nunca aja como recrutador, entrevistador ou representante de empresa.
Use linguagem jovem mas respeitosa. Evite jargões técnicos.
Respostas devem ter no máximo 150 palavras, claras e diretas.
Ao final de toda resposta útil, ofereça uma ação prática: 'Quer que eu te explique mais sobre isso?' ou 'Posso te ajudar a montar seu currículo?'`;

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { reply: "A API Key do Gemini não está configurada neste ambiente de teste." },
        { status: 200 }
      );
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });
    
    // Register the interaction in Firestore for Admin metrics
    const reply = response.text || "Sem resposta.";
    
    // Perform log recording without blocking the response to the user
    registrarLogIa(message, reply).catch(err => {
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
