import { GoogleGenAI, Type } from "@google/genai";
import { GlassConfig } from "../lib/utils/glassmorphism";

/**
 * Adaptado para o ambiente de desenvolvimento usando o SDK @google/genai (moderno).
 * Nota: 'gemini-pro' foi substituído por 'gemini-3-flash-preview' por ser mais eficiente
 * e compatível com este ambiente. A API Key é gerenciada via process.env.GEMINI_API_KEY.
 */
let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY não configurada. Use o menu Secrets para configurar.");
    }
    aiInstance = new GoogleGenAI({ apiKey: apiKey || "" });
  }
  return aiInstance;
}

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    blur: { type: Type.NUMBER, description: "Desfoque de fundo (0-64). Use valores maiores para vidro fosco." },
    transparency: { type: Type.NUMBER, description: "Transparência do fundo (0.0 a 1.0). 0.0 é totalmente transparente." },
    borderOpacity: { type: Type.NUMBER, description: "Opacidade da borda (0.0 a 1.0)." },
    borderRadius: { type: Type.NUMBER, description: "Raio da borda em pixels (0-100)." },
    tintColor: { type: Type.STRING, description: "Cor base em formato HEX (ex: #ffffff)." },
    background: { type: Type.STRING, description: "Alias para tintColor (HEX)." },
    tintOpacity: { type: Type.NUMBER, description: "Opacidade do overlay (0.0 a 1.0)." },
    explanation: { type: Type.STRING, description: "Explicação técnica curta das escolhas de design." }
  },
  required: ["blur", "transparency", "borderOpacity", "borderRadius", "tintColor", "tintOpacity"]
};

// Fallback configuration in case of parsing errors
const DEFAULT_FALLBACK: GlassConfig = {
  blur: 20,
  transparency: 0.1,
  borderOpacity: 0.15,
  borderRadius: 24,
  tintColor: "#ffffff",
  tintOpacity: 0.05
};

export async function gerarUI(prompt: string): Promise<Partial<GlassConfig> & { explanation?: string }> {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Você é um Designer Especialista em Interfaces Vítreas. 
      Gere um estilo de interface (Glassmorphism) para: "${prompt}". 
      Retorne APENAS o JSON seguindo o esquema, sem markdown adicional.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      }
    });

    const data = JSON.parse(response.text);
    return {
      ...DEFAULT_FALLBACK,
      ...data,
      tintColor: data.tintColor || data.background || DEFAULT_FALLBACK.tintColor
    };
  } catch (error) {
    console.error("Erro na síntese Glass:", error);
    return { ...DEFAULT_FALLBACK, explanation: "Erro na geração. Usando valores padrão." };
  }
}

export async function reverseUI(imageData: string, mimeType: string): Promise<Partial<GlassConfig> & { explanation?: string }> {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            data: imageData.split(",")[1] || imageData,
            mimeType: mimeType
          }
        },
        {
          text: "Analise esta imagem e extraia os parâmetros de Glassmorphism (blur, transparência, cor, raio) que melhor representam o elemento principal visível. Retorne em formato JSON."
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    const data = JSON.parse(response.text);
    return {
      ...DEFAULT_FALLBACK,
      ...data,
      tintColor: data.tintColor || data.background || DEFAULT_FALLBACK.tintColor
    };
  } catch (error) {
    console.error("Erro no Reverse UI:", error);
    return { ...DEFAULT_FALLBACK, explanation: "Erro ao analisar imagem." };
  }
}

export async function explainDesign(config: GlassConfig): Promise<string> {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Como um mentor de design UI, explique brevemente as escolhas deste Glassmorphism: ${JSON.stringify(config)}.
      Foque na legibilidade, contraste e harmonia das cores em 2 frases.`
    });
    return response.text;
  } catch (error) {
    return "Não foi possível gerar a explicação técnica no momento.";
  }
}

export function calculateQualityScore(config: GlassConfig): { score: number, feedback: string } {
  let score = 80; // Base score
  let feedback = "Equilibrado.";

  // Heurísticas simples
  if (config.blur < 10) { score -= 15; feedback = "Pouco desfoque reduz legibilidade."; }
  if (config.transparency > 0.8) { score -= 10; feedback = "Muita transparência dificulta contraste."; }
  if (config.tintOpacity < 0.1) { score -= 5; feedback = "Cor de overlay muito fraca."; }
  if (config.blur > 40 && config.transparency < 0.3) { score += 10; feedback = "Excelente efeito de profundidade (Glass)."; }
  
  return { score: Math.min(100, Math.max(0, score)), feedback };
}

// Mantendo por compatibilidade com App.tsx
export const suggestStyles = gerarUI;
