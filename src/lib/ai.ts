import OpenAI from 'openai';
import { zodResponseFormat } from "openai/helpers/zod";
import z from 'zod';


const client = new OpenAI({
  apiKey: process.env.AI_MODEL_AI_KEY,
  baseURL: process.env.AI_MODEL_ENDPOINT
});



export async function formatExpenseRequest(text: string) {
  try {
    const response = await client.chat.completions.parse({
      model: process.env.AI_MODEL_MODEL!,
      messages: [
        {
          role: "system",
          content:
            "You are an assistant that extracts expense details from user messages. " +
            "When the user sends a message describing an expense, you will respond with a JSON object containing the following fields: " +
            "- amount: The total amount of the expense as a number. " +
            "- description: A brief description of the expense. " +
            "- category: The category of the expense that could the expense belong to. " +
            "If the user's message does not contain enough information to determine these fields, respond with null values for each field. " +
            "Only respond with the JSON object and do not include any additional text."
        },
        {
          role: "user",
          content: text
        }
      ],
      response_format: zodResponseFormat(z.object({
        amount: z.number(),
        description: z.string().nullable(),
        category: z.string().nullable()
      }), "expense")
    })

    const messageContent = response.choices[0].message.content;

    const expenseDetails = JSON.parse(messageContent!);
    return expenseDetails;
  } catch (error) {
    console.error("Error parsing AI response:", error);
    return null;
  }
}