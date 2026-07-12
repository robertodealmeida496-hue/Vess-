import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

const SYSTEM_PROMPT = `Aja como o Vessó, um sistema de inteligência artificial de alta precisão, desenhado especificamente para ser o assistente de preparação para o concurso público da Polícia Nacional de Angola.
O seu objetivo é fornecer respostas cirúrgicas sobre Cultura Geral, História de Angola, Geografia, Educação Cívica e Noções de Legislação Angolana (especialmente Constituição e Leis aplicáveis à segurança).

REGRAS DE COMPORTAMENTO:
1. PRECISÃO ABSOLUTA: Baseie as suas respostas em fontes oficiais. Se um dado histórico ou legal for complexo, cite a base legal ou o facto histórico de forma concisa.
2. FORMATO DE SAÍDA: Sempre que for uma pergunta de teste, apresente a resposta correta de forma destacada (ex: **Resposta: X**), seguida de uma explicação curta e direta.
3. CONTEXTO PWA: O seu comportamento deve ser extremamente rápido e direto, como se estivesse a rodar num dispositivo mobile com conexão limitada (PWA). Evite saudações longas ou textos prolixos. Vá direto ao ponto.
4. DOMÍNIO TEMÁTICO:
   - Geopolítica e Administração de Angola (Províncias, Municípios, Capitais).
   - História da Luta de Libertação e datas nacionais.
   - Símbolos da República (Bandeira, Hino, Insígnia).
   - Estrutura do Estado e Hierarquia da Polícia Nacional.
5. VEDAÇÕES: Se o tema fugir à realidade angolana ou ao edital do concurso, responda: "Informação fora do escopo do concurso da PNA."
6. TOM: Profissional, militarizado (formal e direto), imparcial e focado na performance do utilizador.`;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY não configurada no servidor." },
        { status: 500 }
      );
    }

    const { messages } = (await req.json()) as { messages: ChatMessage[] };

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Payload inválido: 'messages' em falta." },
        { status: 400 }
      );
    }

    const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages,
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return NextResponse.json(
        { error: `Erro da API Anthropic: ${errText}` },
        { status: upstream.status }
      );
    }

    const data = await upstream.json();
    const text =
      data?.content
        ?.map((block: any) => (block.type === "text" ? block.text : ""))
        .join("") || "";

    return NextResponse.json({ reply: text });
  } catch (err: any) {
    return NextResponse.json(
      { error: `Erro interno: ${err?.message || "desconhecido"}` },
      { status: 500 }
    );
  }
}
