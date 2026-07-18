import { GoogleGenerativeAI } from '@google/generative-ai'

// Check if API key is available
const apiKey = import.meta.env.VITE_GEMINI_API_KEY
if (!apiKey || apiKey === 'your_gemini_api_key_here') {
  console.error('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your .env file.')
}

const genAI = new GoogleGenerativeAI(apiKey)

export async function generateSummary(text) {
  try {
    // Check for valid API key
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      throw new Error('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your .env file.')
    }

    // Use the latest Gemini Flash model
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    
    const prompt = `Analyze the following text and provide:
1. A short summary (2-3 sentences)
2. Key points (bullet points, 5-7 items)
3. Important topics (list of main themes)

Format the response as JSON with this structure:
{
  "summary": "short summary text",
  "keyPoints": ["point 1", "point 2", ...],
  "topics": ["topic 1", "topic 2", ...]
}

Text to analyze:
${text.substring(0, 10000)}`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const responseText = response.text()
    
    // Parse the JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    } else {
      throw new Error('Failed to parse AI response')
    }
  } catch (error) {
    // Handle specific error types
    if (error.message.includes('API key')) {
      throw new Error('Invalid or missing Gemini API key. Please check your .env file.')
    } else if (error.message.includes('quota') || error.message.includes('limit')) {
      throw new Error('API quota exceeded. Please try again later.')
    } else if (error.message.includes('network') || error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.')
    } else {
      throw new Error(`Failed to generate summary: ${error.message}`)
    }
  }
}
