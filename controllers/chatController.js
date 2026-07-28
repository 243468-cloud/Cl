const { GoogleGenerativeAI } = require('@google/generative-ai');

const handleChat = async (req, res) => {
  try {
    const { messages } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "El formato de los mensajes es inválido" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API key no configurada. Añade GEMINI_API_KEY al backend." });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    // Extraemos solo el texto de los mensajes anteriores para el contexto
    const chat = model.startChat({
      history: messages.slice(0, -1).map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        maxOutputTokens: 1000,
      },
    });

    const lastMessage = messages[messages.length - 1];
    const result = await chat.sendMessage(lastMessage.content);
    const response = await result.response;
    const text = response.text();

    return res.status(200).json({ message: text });
  } catch (error) {
    console.error("Error en el backend:", error);
    return res.status(500).json({ error: error.message || "Error al procesar la solicitud" });
  }
};

module.exports = {
  handleChat,
};
