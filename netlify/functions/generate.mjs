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
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  try {
    const { action, imageBase64, mediaType, stylePrompt, stats } = JSON.parse(event.body);

    // ACTION 1: Extract stats from Strava screenshot
    if (action === "extract_stats") {
      const response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 500,
        messages: [{
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mediaType, data: imageBase64 }
            },
            {
              type: "text",
              text: `Extract the Strava activity stats from this screenshot. Return ONLY a valid JSON object, no markdown, no explanation:
{
  "distance": "91.55",
  "time": "3:02:37",
  "avg_speed": "30.1",
  "max_speed": "51.6",
  "elevation": "50"
}
Use exact values from the image. Numbers only, no units. Empty string if not visible.`
            }
          ]
        }]
      });

      const text = response.content[0].text.trim();
      let parsedStats;
      try {
        parsedStats = JSON.parse(text.replace(/```json|```/g, "").trim());
      } catch {
        parsedStats = { distance: "", time: "", avg_speed: "", max_speed: "", elevation: "" };
      }

      return { statusCode: 200, headers, body: JSON.stringify({ stats: parsedStats }) };
    }

    // ACTION 2: Generate full story config from prompt + stats
    if (action === "generate_story") {
      const response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1500,
        messages: [{
          role: "user",
          content: `You are a creative director specializing in epic cycling sports graphics and storytelling.

A cyclist wants to create an epic Instagram Story about their ride. Their style prompt: "${stylePrompt}"

Their ride stats:
- Distance: ${stats.distance} km
- Time: ${stats.time}
- Avg speed: ${stats.avg_speed} km/h
- Max speed: ${stats.max_speed} km/h
- Elevation: ${stats.elevation} m

IMPORTANT: Detect the language from the prompt and respond in that same language for all text content.

Generate a complete story configuration. Return ONLY valid JSON, no markdown:

{
  "rideTitle": "Epic name for this ride in detected language (max 2 words, ALL CAPS, punchy)",
  "rideSubtitle": "Short poetic subtitle in detected language (max 5 words)",
  "mood": "one word mood description",
  "language": "detected language code (en/nl/fr/de/es/etc)",
  
  "colors": {
    "primary": "#FC4C02",
    "accent": "#ffffff",
    "glow": "rgba(252,76,2,0.6)"
  },
  
  "photoFilter": "CSS filter string applied over the photo (e.g. 'brightness(0.7) contrast(1.3) saturate(1.5)' or 'brightness(0.5) contrast(1.4) hue-rotate(200deg) saturate(0.8)' etc)",
  
  "gradient": "CSS gradient for overlay (dark at top and bottom, transparent in middle)",
  
  "typography": {
    "titleSize": "font size like 72px or 88px",
    "titleTracking": "letter spacing like 6px or 12px",
    "titleWeight": "normal or bold",
    "titleStyle": "uppercase poetic word describing the font energy"
  },
  
  "layout": {
    "routeOpacity": 0.6,
    "routeScale": 1.1,
    "routeRotation": -4,
    "statsPosition": "bottom",
    "showElevation": true
  },
  
  "copywriting": {
    "eyebrow": "Short location/date line in detected language",
    "distanceLabel": "Word for distance in detected language",
    "timeLabel": "Word for time in detected language", 
    "avgLabel": "Short avg speed label",
    "maxLabel": "Short max speed label",
    "elevLabel": "Short elevation label",
    "footerTag": "Short epic tagline in detected language (max 4 words)",
    "brandLine": "SDK Digital Works"
  },

  "vignette": "CSS box-shadow for inner vignette effect"
}`
        }]
      });

      const text = response.content[0].text.trim();
      let config;
      try {
        config = JSON.parse(text.replace(/```json|```/g, "").trim());
      } catch {
        config = null;
      }

      return { statusCode: 200, headers, body: JSON.stringify({ config }) };
    }

    return { statusCode: 400, headers, body: JSON.stringify({ error: "Unknown action" }) };

  } catch (error) {
    console.error("Error:", error);
    return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
  }
};
