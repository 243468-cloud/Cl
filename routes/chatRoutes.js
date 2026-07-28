const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

/**
 * @swagger
 * /api/chat:
 *   post:
 *     summary: Enviar un mensaje al chat
 *     description: Envía un arreglo de mensajes al modelo Gemini y devuelve la respuesta.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               messages:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     role:
 *                       type: string
 *                       example: "user"
 *                     content:
 *                       type: string
 *                       example: "Hola, ¿cómo estás?"
 *     responses:
 *       200:
 *         description: Respuesta exitosa del modelo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "¡Hola! Estoy bien, ¿en qué te puedo ayudar?"
 *       400:
 *         description: Formato de petición inválido
 *       500:
 *         description: Error en el servidor o API Key faltante
 */
router.post('/chat', chatController.handleChat);

module.exports = router;
