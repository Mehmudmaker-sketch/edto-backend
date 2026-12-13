export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method === "GET") {
      return Response.json(
        { status: "EDTO Backend Online" },
        { headers: cors }
      );
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers: cors }
      );
    }

    if (!env.DEEPGRAM_API_KEY) {
      return Response.json(
        { error: "Speech API key is not configured" },
        { status: 500, headers: cors }
      );
    }

    try {
      const audio = await request.arrayBuffer();

      if (!audio.byteLength) {
        return Response.json(
          { error: "No audio received" },
          { status: 400, headers: cors }
        );
      }

      const result = await fetch(
        "https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&punctuate=true",
        {
          method: "POST",
          headers: {
            "Authorization": `Token ${env.DEEPGRAM_API_KEY}`,
            "Content-Type": request.headers.get("Content-Type") || "audio/mpeg"
          },
          body: audio
        }
      );

      const data = await result.json();

      return Response.json(data, {
        status: result.status,
        headers: cors
      });

    } catch (error) {
      return Response.json(
        { error: "Transcription request failed" },
        { status: 500, headers: cors }
      );
    }
  }
};
