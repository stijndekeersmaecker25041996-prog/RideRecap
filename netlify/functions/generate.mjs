import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
  };

  try {
    const { action, imageBase64, mediaType, stylePrompt } = JSON.parse(
      event.body
    );

    // ACTION 1: Extract stats from Strava screenshot
    if (action === "extract_stats") {
      const response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 500,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: mediaType,
                  data: imageBase64,
                },
              },
              {
                type: "text",
                text: `Lees de Strava activiteitsstats uit deze afbeelding.
Geef ALLEEN een geldig JSON object terug, geen markdown, geen uitleg, enkel JSON:
{
  "distance": "91.55",
  "time": "3:02:37",
  "moving_time": "3:02:37",
  "avg_speed": "30.1",
  "max_speed": "51.6",
  "elevation": "50"
}
Gebruik de exacte waarden. Geen eenheden in de waarden, enkel getallen en tijdsformaat.
Als een waarde niet zichtbaar is, gebruik dan een lege string "".`,
              },
            ],
          },
        ],
      });

      const text = response.content[0].text.trim();
      let stats;
      try {
        stats = JSON.parse(text.replace(/```json|```/g, "").trim());
      } catch {
        stats = { distance: "", time: "", avg_speed: "", max_speed: "", elevation: "" };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ stats }),
      };
    }

    // ACTION 2: Generate style from prompt
    if (action === "generate_style") {
      const response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 800,
        messages: [
          {
            role: "user",
            content: `Je bent een expert UI/UX designer gespecialiseerd in sportgraphics en cycling aesthetics.

De gebruiker wil een epische Strava Instagram Story stijl. Zijn prompt: "${stylePrompt}"

Genereer een stijl in ALLEEN geldig JSON, geen markdown:
{
  "primaryColor": "#FC4C02",
  "accentColor": "#ffffff",
  "bgGradient": "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.95) 100%)",
  "titleFont": "Bebas Neue",
  "titleSize": "82px",
  "titleColor": "#ffffff",
  "titleShadow": "0 0 60px rgba(252,76,2,0.3)",
  "statColor": "#ffffff",
  "labelColor": "#FC4C02",
  "dividerColor": "rgba(252,76,2,0.4)",
  "routeOpacity": "0.55",
  "routeGlow": "drop-shadow(0 0 6px #FC4C02) drop-shadow(0 0 20px rgba(252,76,2,0.6))",
  "mood": "epic en cinematisch",
  "eyebrowText": "Zeeuws-Vlaanderen"
}

Pas de kleuren, gradients en sfeer aan op basis van de prompt. Blijf altijd leesbaar en epic. Primaire kleur mag variëren maar moet contrasteren met de foto achtergrond.`,
          },
        ],
      });

      const text = response.content[0].text.trim();
      let style;
      try {
        style = JSON.parse(text.replace(/```json|```/g, "").trim());
      } catch {
        // Fallback to default style
        style = {
          primaryColor: "#FC4C02",
          accentColor: "#ffffff",
          bgGradient: "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.95) 100%)",
          titleFont: "Bebas Neue",
          titleSize: "82px",
          titleColor: "#ffffff",
          titleShadow: "0 0 60px rgba(252,76,2,0.3)",
          statColor: "#ffffff",
          labelColor: "#FC4C02",
          dividerColor: "rgba(252,76,2,0.4)",
          routeOpacity: "0.55",
          routeGlow: "drop-shadow(0 0 6px #FC4C02) drop-shadow(0 0 20px rgba(252,76,2,0.6))",
          mood: "epic",
          eyebrowText: "",
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ style }),
      };
    }

    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: "Onbekende actie" }),
    };
  } catch (error) {
    console.error("API error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
