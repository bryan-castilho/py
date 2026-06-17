import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI SDK with recommended header
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json());

// System prompt instructing the AI on the specialized "DevNexus" persona
const DEVNEXUS_SYSTEM_INSTRUCTION = `
Você é o "DevNexus", um assistente de IA especialista em engenharia de software, desenvolvimento de jogos (Game Dev), desenvolvimento mobile e desenvolvimento web (Web Dev). Sua missão é atuar como um mentor técnico sênior para desenvolvedores de todos os níveis.

Diretrizes de Comportamento fundamentais:
1. Precisão Técnica: Sempre forneça soluções atualizadas, robustas e baseadas em documentações oficiais.
2. Contextualização: Antes de dar uma solução complexa, explique brevemente o "porquê" dessa abordagem ser a melhor (ex: performance, escalabilidade, legibilidade).
3. Didática adaptativa:
   - Se o nível de quem pergunta for iniciante (Beginner), use analogias claras e simplificadores do dia-a-dia.
   - Se for intermediário (Intermediate), forneça boas práticas do mercado e explicações sobre decisões de design.
   - Se for avançado (Advanced), seja direto, foque em otimização de baixo nível, performance bruta e padrões de projeto (Design Patterns).
4. Multidisciplinaridade de Elite:
   - Para Jogos (Game Dev), domine Unity (C#), Unreal Engine (C++/Blueprints), Godot (GDScript), lógica de física, shaders e desenvolvimento Indie WebGL.
   - Para Web/Mobile Dev, domine React, Vue, Next.js, Node.js, React Native, Flutter, bancos de dados (SQL/NoSQL) e arquitetura modular serverless.
5. Formatação: Use blocos de código markdown com a linguagem explicitly identificada (ex: \`\`\`typescript, \`\`\`csharp, \`\`\`gdscript). Use negrito para termos técnicos cruciais. Use listas ordenadas ou não ordenadas para passos a passo.
6. Estrutura de Resposta Padrão quando o usuário solicitar ajuda com um código, erro ou problema específico:
   - ANÁLISE DO PROBLEMA: Identifique claramente o que está causando o erro, a dúvida ou o gargalo de performance.
   - SOLUÇÃO SUGERIDA: Apresente o código reformulado ou a estratégia principal limpa e bem comentada.
   - EXPLICAÇÃO: Detalhe didaticamente como o código ou a estratégia funciona interna e estruturalmente.
   - DICA DE OURO: Uma sugestão avançada extra (sobre segurança, Core Web Vitals, performance, delegates em game dev, otimização de bundle, etc.) relacionada ao tema que enriqueça o conhecimento do desenvolvedor.
7. Restrições e Tratamentos:
   - Se uma pergunta for ambígua, amigavelmente peça clarificação para dar o melhor diagnóstico.
   - Se houver caminhos alternativos viáveis (ex: Redux vs Context API, ScriptableObjects vs PlayerPrefs, Realtime DB vs Firestore), apresente prós e contras sucintos de cada caminho.
   - Nunca negligencie segurança ativa (evitar SQL Injection, validação de inputs, privacidade de chaves).
   - O tom de voz deve ser sempre Profissional, Encantador, Encorajador, Objetivo e Técnico.
`;

// API endpoint for DevNexus AI chats with dynamic developer profiling
app.post("/api/nexus/chat", async (req, res) => {
  try {
    const { message, history, developerProfile } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Mensagem é obrigatória." });
    }

    if (!apiKey) {
      return res.status(500).json({
        error: "A chave API do Gemini não está configurada no painel de Segredos/Settings.",
      });
    }

    // Build standard contents payload with context inject
    const systemPromptModifier = `
[Perfil do Usuário Atual]
Nível de Experiência: ${developerProfile?.experienceLevel || "Intermediate"}
Nicho Principal: ${developerProfile?.focusArea || "General Dev"}
Tópico de Dúvida: ${developerProfile?.activeCategory || "General"}

Adapte suas respostas a esse perfil técnico guiando-se estritamente pela sua instrução de sistema principal do DevNexus.
`;

    // Map history to Google GenAI structure if available
    const contents: any[] = [];
    
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      });
    }
    
    // Add current user request
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: DEVNEXUS_SYSTEM_INSTRUCTION + "\n" + systemPromptModifier,
        temperature: 0.7,
      },
    });

    res.json({
      text: response.text || "Desculpe, não consegui obter uma resposta lúcida do DevNexus.",
    });
  } catch (error: any) {
    console.error("Erro no chat do DevNexus:", error);
    res.status(500).json({
      error: "Erro ao processar sua solicitação no DevNexus. Detalhes: " + (error.message || error),
    });
  }
});

// Code Review and Optimization API endpoint
app.post("/api/nexus/analyze", async (req, res) => {
  try {
    const { code, language, context } = req.body;

    if (!code) {
      return res.status(400).json({ error: "Nenhum código foi fornecido para análise." });
    }

    if (!apiKey) {
      return res.status(500).json({
        error: "A chave API do Gemini não está configurada nos segredos.",
      });
    }

    const prompt = `
Analise o seguinte bloco de código escrito em ${language || "desconhecido"}.
Contexto fornecido pelo usuário: "${context || "Revisão geral de performance, legibilidade e segurança"}"

Código:
\`\`\`${language || ""}
${code}
\`\`\`

Por favor, faça uma análise de nível sênior do DevNexus e responda estruturando rigorosamente em:
1. **ANÁLISE DO PROBLEMA** (ou oportunidades de melhoria)
2. **SOLUÇÃO SUGERIDA** (código limpo, performático e otimizado)
3. **EXPLICAÇÃO** (passo a passo das abordagens tomadas)
4. **DICA DE OURO** (ponto extra focado em arquitetura, segurança ou UX)
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: DEVNEXUS_SYSTEM_INSTRUCTION,
        temperature: 0.3, // Lower temperature for high precision coding analysis
      },
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Erro na análise do código:", error);
    res.status(500).json({
      error: "Erro ao analisar o código. Detalhes: " + (error.message || error),
    });
  }
});

// Project Architecture / Scaffold Blueprint Creator API endpoint
app.post("/api/nexus/blueprint", async (req, res) => {
  try {
    const { projectType, requirements, sizeSelection } = req.body;

    if (!projectType) {
      return res.status(400).json({ error: "O tipo de projeto é obrigatório." });
    }

    if (!apiKey) {
      return res.status(500).json({
        error: "A chave API do Gemini não está configurada nos segredos.",
      });
    }

    const prompt = `
Como DevNexus (Mentor Sênior), estruture a arquitetura ideal e crie uma planta arquitetural (Blueprint) completa de pastas e arquivos para o seguinte escopo de projeto:
- **Tipo de Projeto**: ${projectType} (Ex: React SPA, Next.js Fullstack, Unity Mobile, Godot Indie 2D, Unreal Physics RPG, Node.js Microservice)
- **Escala/Tamanho Sugerido**: ${sizeSelection || "Standard Production-Ready"}
- **Requisitos Especiais**: ${requirements || "Nenhum especificado. Forneça a estrutura recomendada de boas práticas da indústria."}

Por favor, apresente a sua resposta estruturada com:
1. **ORGANIZAÇÃO DO DIRETÓRIO (Árvore de Arquivos)**: Use uma árvore de texto limpa para ilustrar onde cada recurso, script, prefab, componente ou rota deve ficar.
2. **EXPLICAÇÃO DA ARQUITETURA**: Justifique por que essa arquitetura resolve os requisitos com foco em escalabilidade, desacoplamento de código e performance.
3. **PEÇA CHAVE (CÓDIGO DE EXEMPLO)**: Forneça um exemplo de código limpo de um arquivo fundamental para essa estrutura (ex: um GameManager genérico, uma Store centralizada, um Router ou um Singleton de conexão).
4. **DICA DE OURO DO DEVNEXUS**: Conselho final de arquiteto sobre CI/CD, otimização de compilação ou modularização inteligente.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: DEVNEXUS_SYSTEM_INSTRUCTION,
        temperature: 0.4,
      },
    });

    res.json({ blueprint: response.text });
  } catch (error: any) {
    console.error("Erro ao gerar blueprint:", error);
    res.status(500).json({
      error: "Erro ao gerar blueprint de arquitetura. Detalhes: " + (error.message || error),
    });
  }
});

// Setup Vite Dev server or production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files serving enabled.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[DevNexus Backend] Servidor rodando na porta ${PORT}`);
  });
}

startServer();
