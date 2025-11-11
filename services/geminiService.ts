import { GoogleGenAI } from "@google/genai";
import { TextFormat } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getPrompt = (text: string, fromFormat: TextFormat, toFormat: 'Markdown' | 'JSON'): string => {
  const commonInstructions = `Your response must be only the ${toFormat} content, without any surrounding text, commentary, or markdown formatting like \`\`\`${toFormat.toLowerCase()}\`\`\`.`;
  switch (`${fromFormat}-to-${toFormat}`) {
    case `${TextFormat.PLAIN}-to-Markdown`:
      return `You are an expert text formatter. Convert the following plain text into a well-structured Markdown document. Infer headings, lists, and emphasis where appropriate. ${commonInstructions}\nThe text is:\n\n---\n\n${text}`;
    case `${TextFormat.PLAIN}-to-JSON`:
      return `You are an expert data structurer. Analyze the following plain text and convert it into a structured JSON object. Extract key-value pairs and infer nested structures where appropriate. ${commonInstructions}\nThe text is:\n\n---\n\n${text}`;
    case `${TextFormat.MARKDOWN}-to-JSON`:
      return `You are an expert data converter. Convert the following Markdown document into a single, well-structured JSON object. Use headings as keys and represent lists as arrays of strings or objects. ${commonInstructions}\nThe Markdown is:\n\n---\n\n${text}`;
    case `${TextFormat.JSON}-to-Markdown`:
      return `You are an expert document generator. Convert the following JSON object into a human-readable Markdown document. Use the JSON keys as headings and format arrays as bulleted lists. Preserve the structure of the JSON in the Markdown output. ${commonInstructions}\nThe JSON is:\n\n---\n\n${text}`;
    default:
      throw new Error(`Unsupported conversion from ${fromFormat} to ${toFormat}`);
  }
};

const convertText = async (text: string, fromFormat: TextFormat, toFormat: 'Markdown' | 'JSON'): Promise<string> => {
  try {
    const prompt = getPrompt(text, fromFormat, toFormat);
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let resultText = response.text.trim();
    
    // Clean up potential markdown code blocks
    if (toFormat === 'JSON') {
       if (resultText.startsWith('```json')) {
           resultText = resultText.substring(7);
       }
       if (resultText.endsWith('```')) {
           resultText = resultText.substring(0, resultText.length - 3);
       }
    } else if (toFormat === 'Markdown') {
       if (resultText.startsWith('```markdown')) {
           resultText = resultText.substring(11);
       }
       if (resultText.endsWith('```')) {
           resultText = resultText.substring(0, resultText.length - 3);
       }
    }

    return resultText.trim();
  } catch (error) {
    console.error("Error during Gemini API call:", error);
    if (error instanceof Error) {
        return `Error converting text: ${error.message}`;
    }
    return "An unknown error occurred during conversion.";
  }
};


export const convertToMarkdown = (text: string, fromFormat: TextFormat): Promise<string> => {
  return convertText(text, fromFormat, 'Markdown');
};

export const convertToJson = (text: string, fromFormat: TextFormat): Promise<string> => {
  return convertText(text, fromFormat, 'JSON');
};
