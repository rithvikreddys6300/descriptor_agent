import Together from "together-ai";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import { calculateCreditCost } from "@/lib/credits";
import { getUserByEmail, deductCredits } from "@/lib/db";

const together = new Together();

export async function POST(req: Request) {
  const json = await req.json();
  const result = z
    .object({
      imageUrl: z.string(),
      languages: z.array(z.string()),
      model: z.string(),
      length: z.string(),
      email: z.string().email().optional(),
    })
    .safeParse(json);

  if (result.error) {
    return new Response(result.error.message, { status: 422 });
  }

  const { languages, imageUrl, model, length, email } = result.data;

  // Check credits if email is provided
  if (email) {
    const user = await getUserByEmail(email);
    if (!user) {
      return new Response(
        JSON.stringify({ error: "User not found. Please purchase credits first." }),
        { status: 403 }
      );
    }

    // Extract model version (11b or 90b) from model string
    const modelVersion = model.includes("90B") ? "90b" : "11b";
    const creditCost = calculateCreditCost(modelVersion, length);

    if (user.credits < creditCost) {
      return new Response(
        JSON.stringify({
          error: "Insufficient credits",
          required: creditCost,
          available: user.credits,
        }),
        { status: 402 }
      );
    }

    // Deduct credits before making API call
    await deductCredits(
      user.id,
      creditCost,
      `Generated ${length} description using ${modelVersion} model`,
      { model, length, languages: languages.length }
    );
  }

  let descriptions;
  let rawResponse;

  try {
    const res = await together.chat.completions.create({
      model,
      temperature: 0.2,
      stream: false,
      messages: [
        {
          role: "system",
          content: `
          You are a helpful product description generator that ONLY responses with JSON.
          `,
        },
        {
          role: "user",
          // @ts-expect-error need to fix the TypeScript library type
          content: [
            {
              type: "text",
              text: `Given this product image, return JSON of a Amazon-like ${length} sales product description in each of these languages. ${languages
                .map((language) => `"${language}"`)
                .join(", ")}

              Return a JSON object in the following shape: [{language: string, description, string},...]

              It is very important for my career that you follow these instructions exactly. PLEASE ONLY RETURN JSON, NOTHING ELSE.
              `,
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
              },
            },
          ],
        },
      ],
    });

    rawResponse = res.choices[0].message?.content;
    descriptions = JSON.parse(rawResponse || "[]");
    console.log({ rawResponse, descriptions });
  } catch (error) {
    const productDescriptionSchema = z.array(
      z.object({
        language: z.string().describe("the language specified"),
        description: z
          .string()
          .describe("the description of the product in the language specified"),
      }),
    );
    const jsonSchema = zodToJsonSchema(
      productDescriptionSchema,
      "productDescriptionSchema",
    );

    const extract = await together.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "Parse out the valid JSON from this text.Only answer in JSON.",
        },
        {
          role: "user",
          content: rawResponse || "",
        },
      ],
      model: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      // @ts-expect-error need to type the schema format
      response_format: { type: "json_object", schema: jsonSchema },
    });

    descriptions = JSON.parse(extract?.choices?.[0]?.message?.content || "[]");
    console.log(error);
  }

  // Get updated user credits if email provided
  let remainingCredits;
  if (email) {
    const user = await getUserByEmail(email);
    remainingCredits = user?.credits;
  }

  return Response.json({ descriptions, remainingCredits });
}

export const runtime = "edge";
