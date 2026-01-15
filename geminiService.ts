
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from '../constants';
import { Message, Role } from "../types";

// Lazily initialize to avoid crashing the app if API_KEY is not set at load time.
let ai: GoogleGenAI | null = null;

const getAiInstance = (): GoogleGenAI => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set. Please configure it to use the application.");
    }
    if (!ai) {
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
};

const buildHistory = (messages: Message[]) => {
    return messages.map(msg => ({
        role: msg.role === Role.USER ? 'user' : 'model',
        parts: [{ text: msg.content }]
    })).slice(0, -1); // Exclude the last user message, which will be the new prompt
};


export const getHealthWisdom = async (userQuery: string, history: Message[]): Promise<string> => {
  try {
    const aiInstance = getAiInstance();
    
    const chat = aiInstance.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.5,
            topP: 0.9,
            topK: 40,
        },
        history: buildHistory(history)
    });

    const response = await chat.sendMessage({ message: userQuery });
    
    if (response.text) {
        return response.text;
    }

    throw new Error('No content in response');
  } catch (error) {
    console.error('Error fetching from Gemini API:', error);
    if (error instanceof Error) {
        // The error from getAiInstance will be caught here and propagated.
        return `Failed to get a response from the AI. Reason: ${error.message}`;
    }
    return "An unexpected error occurred while communicating with the AI.";
  }
};
