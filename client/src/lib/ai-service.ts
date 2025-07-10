import { apiRequest } from "./queryClient";

interface AIGenerationRequest {
  title: string;
  company: string;
  mediaType?: string;
  category?: string;
  extractedText?: string;
}

interface AIGenerationResponse {
  content: string;
  [key: string]: any;
}

export async function generateAIContent(request: AIGenerationRequest): Promise<AIGenerationResponse> {
  const response = await apiRequest('POST', '/api/ai/generate-content', request);
  return await response.json();
}
