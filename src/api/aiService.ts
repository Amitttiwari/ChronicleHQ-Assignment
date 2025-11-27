import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY;

export async function generateContinuation(input: string, instruction?: string): Promise<string> {
  // Prioritize Groq Key
  if (GROQ_KEY) {
    return generateWithGroq(input, GROQ_KEY, instruction);
  }

  // Fallback to checking if Gemini Key is actually a Groq Key (starts with gsk_)
  if (GEMINI_KEY && GEMINI_KEY.startsWith("gsk_")) {
    return generateWithGroq(input, GEMINI_KEY, instruction);
  }

  // Default to Gemini if key exists
  if (GEMINI_KEY) {
    return generateWithGemini(input, GEMINI_KEY, instruction);
  }

  throw new Error("No valid API Key found. Please set VITE_GROQ_API_KEY or VITE_GEMINI_API_KEY in your .env file.");
}

async function generateWithGemini(input: string, apiKey: string, instruction?: string): Promise<string> {
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    let prompt = `You are a versatile AI assistant. If the text below is a question, answer it. If it's a story, continue it. Keep it brief (2-3 sentences).\n\nText: "${input}"`;

    if (instruction) {
      switch (instruction) {
        case 'simplify':
          prompt = `Simplify the following text. Use simpler language and sentence structures so it's easier to understand.\n\nText: "${input}"`;
          break;
        case 'fix_grammar':
          prompt = `Fix the grammar and spelling in the following text. Do not change the meaning or style significantly.\n\nText: "${input}"`;
          break;
        case 'summarize':
          prompt = `Summarize the following text into a concise paragraph.\n\nText: "${input}"`;
          break;
        case 'change_tone':
          prompt = `Rewrite the following text to have a more professional and engaging tone.\n\nText: "${input}"`;
          break;
        case 'improve':
          prompt = `Improve the writing quality of the following text. Enhance flow, vocabulary, and clarity.\n\nText: "${input}"`;
          break;
        case 'regenerate':
          prompt = `Regenerate the previous output or continue the text with a fresh perspective.\n\nText: "${input}"`;
          break;
        case 'continue':
        default:
          prompt = `Continue the following text naturally. Keep it brief (2-3 sentences).\n\nText: "${input}"`;
          break;
      }
    }

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate text with Gemini.");
  }
}

async function generateWithGroq(input: string, apiKey: string, instruction?: string): Promise<string> {
  try {
    let systemPrompt = "You are a versatile AI assistant. If the user asks a question, answer it concisely. If the user is writing a story, continue the narrative naturally. Keep it brief (2-3 sentences).";

    if (instruction) {
      switch (instruction) {
        case 'longer':
          systemPrompt = "You are an editor. Expand upon the user's text significantly. Add more detail, depth, and context. Keep the tone consistent.";
          break;
        case 'shorter':
          systemPrompt = "You are an editor. Shorten the user's text. Make it more concise while retaining the core meaning.";
          break;
        case 'simplify':
          systemPrompt = "You are an editor. Simplify the user's text. Use simpler language and sentence structures so it's easier to understand.";
          break;
        case 'continue':
          systemPrompt = "You are a co-writer. Continue the user's text naturally. Keep it brief (2-3 sentences).";
          break;
      }
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: input
          }
        ],
        model: "llama-3.1-8b-instant", // Fast and good for text
        temperature: 0.7,
        max_tokens: instruction === 'longer' ? 300 : 100
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || "Groq API request failed");
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "";
  } catch (error: any) {
    console.error("Groq API Error:", error);
    throw new Error(error.message || "Failed to generate text with Groq.");
  }
}
