require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// Initialize Gemini
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("ADVERTENCIA: GEMINI_API_KEY no está configurada en el archivo .env");
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "El formato de los mensajes es inválido" });
    }

    if (!apiKey) {
      return res.status(500).json({ error: "API key no configurada. Añade GEMINI_API_KEY al backend." });
    }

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
});

app.listen(port, () => {
  console.log(`Servidor Backend corriendo en http://localhost:${port}`);
});
