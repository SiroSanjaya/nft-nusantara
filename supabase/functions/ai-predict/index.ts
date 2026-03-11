import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { collection, currentPrice, rarity } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `Kamu adalah AI analis NFT. Berikan prediksi harga NFT berdasarkan data yang diberikan.
Jawab dalam format JSON dengan tool calling.`,
          },
          {
            role: "user",
            content: `Prediksi harga NFT ini:
- Koleksi: ${collection}
- Harga saat ini: ${currentPrice} ETH
- Kelangkaan: ${rarity}

Berikan prediksi 7 hari, 30 hari, dan 90 hari ke depan dengan confidence level.`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "predict_price",
              description: "Return price predictions for an NFT",
              parameters: {
                type: "object",
                properties: {
                  predictions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        period: { type: "string" },
                        predicted_price: { type: "number" },
                        confidence: { type: "number" },
                        trend: { type: "string", enum: ["bullish", "bearish", "neutral"] },
                        reasoning: { type: "string" },
                      },
                      required: ["period", "predicted_price", "confidence", "trend", "reasoning"],
                    },
                  },
                  overall_sentiment: { type: "string" },
                },
                required: ["predictions", "overall_sentiment"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "predict_price" } },
      }),
    });

    if (!response.ok) {
      const t = await response.text();
      console.error("AI predict error:", response.status, t);
      return new Response(JSON.stringify({ error: "Prediction failed" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      const predictions = JSON.parse(toolCall.function.arguments);
      return new Response(JSON.stringify(predictions), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "No predictions generated" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("predict error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
