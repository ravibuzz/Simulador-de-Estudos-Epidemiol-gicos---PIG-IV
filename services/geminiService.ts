
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { TabnetData, ArticleHit, EcologicalStep, PICOResponse, Scenario } from "../types";

let apiKey = '';

export const setApiKey = (key: string) => {
  apiKey = key;
};

export const getGeminiClient = () => {
  if (!apiKey) throw new Error("API Key not set");
  return new GoogleGenAI({ apiKey });
};

const tabnetSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    system: { type: Type.STRING },
    columns: { type: Type.ARRAY, items: { type: Type.STRING } },
    source: { type: Type.STRING },
    rows: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          values: { type: Type.ARRAY, items: { type: Type.NUMBER } }
        },
        required: ["label", "values"]
      }
    }
  },
  required: ["title", "columns", "rows", "source", "system"]
};

export const generateTabnetData = async (disease: string, region: string, rowType: string, colType: string, system: string): Promise<TabnetData> => {
  const ai = getGeminiClient();
  const isCorrectSystem = 
    (disease.includes('Mortalidade') && system === 'SIM') ||
    (disease.includes('Internações') && system === 'SIH') ||
    ((disease.includes('Dengue') || disease.includes('Tuberculose') || disease.includes('AIDS') || disease.includes('Hanseníase')) && system === 'SINAN') ||
    (system === 'SINASC' && disease.includes('Nascidos'));

  let prompt = '';

  if (!isCorrectSystem) {
      prompt = `Generate a JSON response representing an EMPTY or ERROR dataset from DATASUS.
      The user searched for ${disease} in the ${system} system, which is INCORRECT.
      Title: "Dados não disponíveis para esta seleção".
      Rows: empty array.
      Source: "DATASUS - ${system}".
      System: "${system}".
      Return JSON only.`;
  } else {
      prompt = `Generate a fictitious but realistic dataset for an Ecological Study (medical).
      Context: Brazil, DATASUS/${system} simulation.
      Disease/Topic: ${disease}
      Region: ${region}
      Row Variable: ${rowType}
      Column Variable: ${colType}
      
      Provide 6-8 rows of data. 
      Ensure the numbers are epidemiologically plausible.
      For 'values', use integers.
      Return JSON only adhering to the schema.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: tabnetSchema
      }
    });
    
    if (response.text) {
        return JSON.parse(response.text) as TabnetData;
    }
    throw new Error("No data generated");
  } catch (error) {
    console.error("Gemini Tabnet Error", error);
    return {
        title: "Erro de Conexão",
        system: system,
        source: "Simulação Offline",
        columns: ["2020", "2021", "2022"],
        rows: [{label: "Dados Simulados", values: [10, 20, 30]}]
    };
  }
};

const pubmedSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      title: { type: Type.STRING },
      authors: { type: Type.STRING },
      journal: { type: Type.STRING },
      year: { type: Type.STRING },
      abstract: { type: Type.STRING }
    },
    required: ["id", "title", "authors", "year", "abstract"]
  }
};

export const searchPubMed = async (query: string): Promise<ArticleHit[]> => {
  const ai = getGeminiClient();
  const prompt = `Generate 3 fictitious scientific paper citations.
  Search Query: ${query}
  Focus: Ecological studies, epidemiology in Brazil.
  Abstract should be detailed (approx 60 words).
  Language: English (since it is PubMed).
  Return JSON array.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: pubmedSchema
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as ArticleHit[];
    }
    return [];
  } catch (error) {
      return [];
  }
};

const picoSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        feedback: { type: Type.STRING },
        isCorrect: { type: Type.BOOLEAN },
        suggestion: { type: Type.STRING }
    },
    required: ["feedback", "isCorrect"]
}

export const validatePICO = async (p: string, i: string, c: string, o: string, scenario: Scenario): Promise<PICOResponse> => {
    const ai = getGeminiClient();
    const prompt = `
    You are a Professor of Epidemiology acting as a game engine.
    Language: PORTUGUESE (PT-BR).
    Scenario (THE TRUTH): "${scenario.title}" - ${scenario.description}.
    Correct Keywords: ${scenario.recommendedKeywords.join(', ')}.

    User Input (PECO/PICO Strategy):
    P (População/Agregado): ${p}
    E/I (Exposição/Intervenção): ${i}
    C (Comparação): ${c}
    O (Outcome/Desfecho): ${o}

    Task: Evaluate if the User Input MATCHES the Scenario AND is an Ecological Study (Aggregated Data).
    
    Rules:
    1. PECO: Since this is an ecological study, the 'I' usually stands for Exposure (Exposição) to a risk factor or environmental condition, not a clinical intervention. Accept "Exposure" logic.
    2. Ecological Fallacy Check: If the User Input talks about "Patients", "Individual Charts", "Subject Interview" -> FAIL. Must be "Municípios", "Regions", "Notification Rates", "Data from System".
    3. Topic Check: If P, I, C, or O discuss a completely different disease -> FAIL.
    
    Return JSON with:
    - isCorrect: boolean
    - feedback: A helpful explanation in Portuguese. Don't use markdown asterisks in the feedback text.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: "application/json", responseSchema: picoSchema }
        });
        return JSON.parse(response.text) as PICOResponse;
    } catch (e) {
        return { isCorrect: true, feedback: "Sistema offline, validado automaticamente." };
    }
}

export const askTutor = async (currentStep: EcologicalStep, userQuestion: string, context: string): Promise<string> => {
    const ai = getGeminiClient();
    
    const prompt = `You are 'ChatGPT', a helpful research assistant for medical students learning PIG IV (Epidemiology).
    Language: STRICTLY PORTUGUESE (PT-BR).
    Context: Student is playing a simulation game.
    Game State: ${context}
    Student Question: ${userQuestion}
    
    Instructions:
    - Use **bold** for key concepts.
    - Be brief and encouraging.
    - If asked about PICO/PECO, explain that in ecological studies, we often use PECO (Exposure) instead of Intervention.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "Olá! Posso ajudar com sua pesquisa?";
    } catch (e) {
        return "Estou analisando seus dados... (Erro de conexão simulado).";
    }
}
