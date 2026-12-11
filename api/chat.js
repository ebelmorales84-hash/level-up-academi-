
module.exports = async function (req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Método no permitido"
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Falta configurar la clave de Gemini en Vercel"
      });
    }

    const { message, advisor } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Escribe un mensaje"
      });
    }

    const prompt = `Eres ${advisor || "un asesor virtual"} de Level Up Academia.
Tu especialidad es liderazgo, desarrollo personal y formación profesional.
Responde en español, con claridad, amabilidad y consejos prácticos.

Mensaje del estudiante: ${message}`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Gemini no pudo responder",
        details: data.error?.message || "Error de conexión"
      });
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "No recibí una respuesta.";

    return res.status(200).json({ answer });

  } catch (error) {
    return res.status(500).json({
      error: "Error interno del servidor"
    });
  }
};
