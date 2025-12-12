'use server';

import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
});

export async function scanImage(formData: FormData) {
  const file = formData.get('image') as File;
  
  if (!file) {
    return { success: false, error: 'No image provided' };
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = buffer.toString('base64');
    const dataUrl = `data:${file.type};base64,${base64Image}`;

    const prompt = `
    Analyze this image of a handwritten bullet journal page. 
    Identify tasks, events, and notes based on these standard bullet journal symbols at the start of each line:
    - '•' or '.' or '·' = Task (TODO)
    - 'X' or 'x' = Task (COMPLETED)
    - '/' or '\\' = Task (IN_PROGRESS)
    - 'O' or 'o' or '0' = Event (PENDING/TODO)
    - '●' or '⬤' or filled circle = Event (COMPLETED)
    - '-' = Note
       feeling

    TRAINING DATA (FEW-SHOT EXAMPLES):
    Use these examples to understand the handwriting style and expected output format.

    Example 1 Input (Messy):
    . subwit project Sajre
    O Doctor APPoinment
    / coding feature update
    x Morming workout
    ● office training session

    CRITICAL INSTRUCTIONS:
    - Return ONLY the raw JSON array.
    - **Formatting**: For 'NOTE' type entries or emotions, use **Start with Bold** for the main topic and *italics* for feelings. 
    - Use standard Markdown in the "title" field if capturing rich text.
    - Example Output Format:
    [
      { "title": "**Diet**: Add more fiber", "type": "NOTE", "status": "TODO" },
      { "title": "*Feeling anxious* about the deadline", "type": "NOTE", "status": "TODO", "mood": "anxious" }
    ]

    Example 1 Output (Cleaned):
    [
      { "title": "Submit project report", "type": "TASK", "status": "TODO" },
      { "title": "Doctor Appointment", "type": "EVENT", "status": "EVENT_PENDING" },
      { "title": "Coding feature update", "type": "TASK", "status": "IN_PROGRESS" },
      { "title": "Morning workout", "type": "TASK", "status": "COMPLETED" },
      { "title": "Office training session", "type": "EVENT", "status": "EVENT_COMPLETED" }
    ]

    Example 2 Output (Cleaned):
    [
      { "title": "**Health**: Add more fiber into diet", "type": "NOTE", "status": "TODO" },
      { "title": "Try to adopt intermittent fasting", "type": "TASK", "status": "IN_PROGRESS" },
      { "title": "Database design", "type": "TASK", "status": "COMPLETED" },
      { "title": "Support automation team for DB Integration", "type": "EVENT", "status": "EVENT_PENDING" },
      { "title": "UAT", "type": "EVENT", "status": "EVENT_COMPLETED" }
    ]

    CRITICAL INSTRUCTIONS:
    - Apply the same logic from the training data to the new image.
    - Aggressively autocorrect spelling errors (e.g., "rwrimd" -> "Appointment").
    - Capitalize the first letter of the title.
    - Return ONLY the raw JSON array. No markdown blocks.
    `;

    const models = [
      "google/gemini-flash-1.5",
      "openai/gpt-4o-mini",
    ];

    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    let lastError;
    let content;

    for (const model of models) {
        let retries = 3;
        while (retries > 0) {
            try {
                console.log(`Attempting scan with model: ${model} (Retries left: ${retries})`);
                const response = await openai.chat.completions.create({
                    model: model,
                    messages: [
                        {
                            role: 'user',
                            content: [
                                { type: 'text', text: prompt },
                                {
                                    type: 'image_url',
                                    image_url: {
                                        url: dataUrl,
                                    },
                                },
                            ],
                        },
                    ],
                });

                content = response.choices[0]?.message?.content;
                if (content) break; // Success
            } catch (error: any) {
                console.error(`Model ${model} failed:`, error?.message || error);
                lastError = error;
                
                if (error?.status === 429) {
                    console.log("Rate limited. Waiting 2s...");
                    await sleep(2000);
                    retries--;
                    continue; // Retry same model
                }
                
                // If not 429, break to next model
                break;
            }
        }
        if (content) break; // Found content, stop model loop
    }
    
    if (!content) {
      throw lastError || new Error('All models failed to respond');
    }

    // Clean up if markdown code blocks are returned despite instructions
    const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
    
    // Robust JSON extraction: find the first '[' and the last ']'
    const jsonStartIndex = cleanContent.indexOf('[');
    const jsonEndIndex = cleanContent.lastIndexOf(']');
    
    let parsableContent = cleanContent;
    if (jsonStartIndex !== -1 && jsonEndIndex !== -1) {
        parsableContent = cleanContent.substring(jsonStartIndex, jsonEndIndex + 1);
    }

    let parsedData;
    try {
        parsedData = JSON.parse(parsableContent);
    } catch (e) {
        console.error("Failed to parse JSON:", parsableContent);
        return { success: false, error: 'Failed to parse AI response' };
    }

    return { success: true, data: parsedData };

  } catch (error) {
    console.error('Scan error:', error);
    return { success: false, error: 'Failed to scan image' };
  }
}
