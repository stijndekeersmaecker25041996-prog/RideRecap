import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type" },
      body: "",
    };
  }

  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  try {
    const { action, imageBase64, mediaType, stylePrompt, stats } = JSON.parse(event.body);

    if (action === "extract_stats") {
      const response = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 400,
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
            {
              type: "text",
              text: `Extract Strava activity stats. Return ONLY raw JSON:
{"distance":"82.56","time":"2:47:11","avg_speed":"29.6","max_speed":"","elevation":"6"}
STRICT RULES:
- Numbers only, dot decimal separator
- Empty string "" if NOT explicitly shown
- max_speed: ONLY if "Max. snelheid" or "Max speed" label is visible — otherwise ""
- distance: the km number shown
- time: moving time (beweegtijd) in H:MM:SS
- avg_speed: gem. snelheid value
- elevation: hoogteverschil/elevation gain number only`
            }
          ]
        }]
      });

      const text = response.content[0].text.trim().replace(/```json|```/g, "").trim();
      let s;
      try { s = JSON.parse(text); }
      catch { s = { distance:"", time:"", avg_speed:"", max_speed:"", elevation:"" }; }
      return { statusCode: 200, headers, body: JSON.stringify({ stats: s }) };
    }

    if (action === "generate_story") {
      const response = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 2000,
        messages: [{
          role: "user",
          content: `You are the world's best cycling content creative director. You create viral Instagram Stories that make people stop scrolling.

Cyclist's story: "${stylePrompt}"
Stats: ${stats.distance}km · ${stats.time} · avg ${stats.avg_speed}km/h${stats.max_speed ? ' · max '+stats.max_speed+'km/h' : ''} · ${stats.elevation}m elevation

LANGUAGE: Detect the language from the prompt. If they say "in English/en français/in het Nederlands" → use that. Otherwise use the prompt's language. ALL text must be in ONE language.

LAYOUT SYSTEM - Pick ONE that best fits the mood:
- "cinematic": title huge top, stats minimal bottom strip, route centered large
- "editorial": title left-aligned bold, stats grid right side, modern magazine feel  
- "minimal": tiny title top center, massive distance number dominates center, sparse
- "raw": title bottom, stats top strip, inverted hierarchy, underground feel
- "story": title mid-screen, stats split top and bottom, immersive storytelling

INSTAGRAM 2026 TRENDS - apply based on mood:
- High contrast dark photography
- Film grain authenticity
- Editorial oversized type
- Negative space as design element
- Color grading that tells a story
- Single dominant accent color

ROUTE LINE: Default is the prompt's primary color. If user mentions specific route color/style → use that exact color. If "transparant" → lower opacity to 0.3. If "licht" (light) → opacity 0.35. Normal → 0.6.

PHOTO FILTERS - be dramatic and cinematic:
- Dark/brutal/night → "brightness(0.5) contrast(1.6) saturate(0.5)"
- Golden/sunset → "brightness(0.85) contrast(1.15) saturate(1.7) sepia(0.2)"  
- Rain/moody → "brightness(0.55) contrast(1.5) saturate(0.4) hue-rotate(190deg)"
- Retro/vintage → "brightness(0.72) contrast(1.1) saturate(0.75) sepia(0.45)"
- Minimal/clean → "brightness(0.95) contrast(1.1) saturate(0.85)"
- B&W → "brightness(0.75) contrast(1.5) saturate(0) grayscale(1)"
- Neon/cyber → "brightness(0.65) contrast(1.5) saturate(2.5) hue-rotate(250deg)"
- Epic/legendary → "brightness(0.68) contrast(1.4) saturate(1.35) sepia(0.08)"
- Morning/mist → "brightness(1.0) contrast(0.95) saturate(0.8) sepia(0.15)"

Return ONLY raw JSON — no markdown, no backticks, no explanation:
{
  "language": "nl",
  "layout": "cinematic",
  "rideTitle": "OCHTEND GLORIE",
  "rideSubtitle": "Met de bro's op het asfalt",
  "eyebrow": "Maldegem · 31.05.2026",
  "footerTag": "Elke kilometer telt",
  "distanceLabel": "Kilometer",
  "timeLabel": "Tijd",
  "avgLabel": "Gem.",
  "maxLabel": "Max.",
  "elevLabel": "Hoogte",
  "primaryColor": "#FC4C02",
  "secondaryColor": "#ffffff",
  "textColor": "#ffffff",
  "photoFilter": "brightness(0.75) contrast(1.25) saturate(1.3) sepia(0.1)",
  "grainIntensity": 0.05,
  "overlayGradient": "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.0) 35%, rgba(0,0,0,0.0) 55%, rgba(0,0,0,0.8) 72%, rgba(0,0,0,0.97) 90%, rgba(0,0,0,1.0) 100%)",
  "routeColor": "#FC4C02",
  "routeOpacity": 0.6,
  "routeRotation": -4,
  "routeScale": 1.1,
  "vignetteIntensity": 0.6,
  "titleSize": "clamp(32px,9vw,62px)",
  "titleTracking": "8px",
  "titleAlign": "center",
  "mood": "epic"
}`
        }]
      });

      const text = response.content[0].text.trim().replace(/```json|```/g, "").trim();
      let config;
      try { config = JSON.parse(text); }
      catch { config = null; }
      return { statusCode: 200, headers, body: JSON.stringify({ config }) };
    }

    return { statusCode: 400, headers, body: JSON.stringify({ error: "Unknown action" }) };

  } catch (error) {
    console.error("Error:", error);
    return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
  }
};
