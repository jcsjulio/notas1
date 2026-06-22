var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var aiClient = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json({ limit: "15mb" }));
  app.use(import_express.default.urlencoded({ limit: "15mb", extended: true }));
  app.get("/api/config", (req, res) => {
    res.json({
      hasGeminiKey: !!process.env.GEMINI_API_KEY
    });
  });
  app.post("/api/gemini/tts", async (req, res) => {
    try {
      const { text, voice = "Zephyr" } = req.body;
      if (!text || text.trim() === "") {
        return res.status(400).json({ error: "Texto n\xE3o fornecido para s\xEDntese de voz." });
      }
      const ai = getGeminiClient();
      const cleanText = text.length > 500 ? text.substring(0, 500) : text;
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: `Diga com clareza e de forma natural, em portugu\xEAs: ${cleanText}` }] }],
        config: {
          responseModalities: [import_genai.Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice }
              // Puck, Charon, Kore, Fenrir, Zephyr
            }
          }
        }
      });
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new Error("N\xE3o foi poss\xEDvel gerar fluxo de \xE1udio da resposta do Gemini.");
      }
      res.json({ audio: base64Audio });
    } catch (error) {
      console.error("[TTS ERROR]", error);
      res.status(500).json({ error: error.message || "Erro ao gerar \xE1udio com Gemini TTS." });
    }
  });
  app.post("/api/gemini/search", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt || prompt.trim() === "") {
        return res.status(400).json({ error: "Prompt n\xE3o fornecido para pesquisa." });
      }
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analise a seguinte solicita\xE7\xE3o de busca e crie uma resposta bem estruturada em portugu\xEAs. Adicione informa\xE7\xF5es atualizadas e confi\xE1veis. 
Seja conciso, formatando como uma resposta amig\xE1vel e leg\xEDvel. 
Solicita\xE7\xE3o: ${prompt}`,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });
      const text = response.text || "";
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks.map((chunk) => ({
        title: chunk.web?.title || "Fonte externa",
        uri: chunk.web?.uri || ""
      })).filter((chunk) => chunk.uri !== "");
      res.json({ text, sources });
    } catch (error) {
      console.error("[SEARCH ERROR]", error);
      res.status(500).json({ error: error.message || "Erro ao realizar busca com Gemini." });
    }
  });
  app.post("/api/gemini/analyze-image", async (req, res) => {
    try {
      const { image, mimeType = "image/jpeg", userPrompt } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Nenhuma imagem foi recebida." });
      }
      const ai = getGeminiClient();
      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
      const systemPrompt = `Voc\xEA \xE9 um scanner inteligente e assistente de anota\xE7\xF5es pessoais.
Analise a imagem enviada (que pode ser um documento, receita, foto de caderno, lousa, link desenhado ou captura de tela).
Voc\xEA deve extrair os dados e sugerir como convert\xEA-la em uma anota\xE7\xE3o, lembrete ou link salvo.
Responda JSON estruturado seguindo rigorosamente o esquema de propriedades solicitado.

Instru\xE7\xF5es para os campos:
- title: Um t\xEDtulo curto, elegante e descritivo em portugu\xEAs para a anota\xE7\xE3o
- content: Conte\xFAdo completo formatado em Markdown limpo (portugu\xEAs). Extraia textos, tabelas ou listas leg\xEDveis. Se for uma foto de paisagem ou objeto, descreva-a de forma inspiradora.
- type: Classifique obrigatoriamente como 'nota' (para textos gerais), 'lembrete' (se houver prazos, datas ou tarefas a cumprir) ou 'link' (se o foco principal for extrair uma URL relevante).
- date: Digite uma data sugerida (YYYY-MM-DD) apenas se for do tipo 'lembrete' ou houver um evento futuro, caso contr\xE1rio deixe como string vazia "".
- summary: Um resumo muito curto de 1 frase explicando o que a IA identificou nesta imagem.`;
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType
            }
          },
          {
            text: userPrompt ? `${systemPrompt}
Contexto adicional do usu\xE1rio: ${userPrompt}` : systemPrompt
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              title: { type: import_genai.Type.STRING },
              content: { type: import_genai.Type.STRING },
              type: {
                type: import_genai.Type.STRING,
                description: "Classifica\xE7\xE3o obrigat\xF3ria do item: 'nota', 'lembrete', ou 'link'"
              },
              date: {
                type: import_genai.Type.STRING,
                description: "Data sugerida no formato YYYY-MM-DD se aplic\xE1vel, sen\xE3o string vazia"
              },
              summary: {
                type: import_genai.Type.STRING,
                description: "Resumo curto de 1 frase descrevendo o conte\xFAdo capturado"
              }
            },
            required: ["title", "content", "type", "summary"]
          }
        }
      });
      const responseText = response.text;
      if (!responseText) {
        throw new Error("Nenhum resultado de an\xE1lise de imagem retornado pela IA.");
      }
      const analyzedResult = JSON.parse(responseText);
      res.json(analyzedResult);
    } catch (error) {
      console.error("[IMAGE ANALYZER ERROR]", error);
      res.status(500).json({ error: error.message || "Erro ao analisar imagem com Gemini Pro." });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SERVER] Express Server running on port ${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
