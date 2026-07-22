"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// GET /api/messages/booking/:bookingId - Get chat history for booking
router.get('/booking/:bookingId', auth_1.authenticateToken, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const messages = await prisma.message.findMany({
            where: { bookingId },
            include: {
                sender: { select: { id: true, name: true, avatar: true, role: true } },
            },
            orderBy: { createdAt: 'asc' },
        });
        return res.json(messages);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch chat messages' });
    }
});
// POST /api/messages - Send chat message
router.post('/', auth_1.authenticateToken, async (req, res) => {
    try {
        const { bookingId, receiverId, content } = req.body;
        if (!content || !content.trim()) {
            return res.status(400).json({ error: 'Message content cannot be empty' });
        }
        const message = await prisma.message.create({
            data: {
                bookingId,
                senderId: req.user.id,
                receiverId,
                content,
            },
            include: {
                sender: { select: { id: true, name: true, avatar: true, role: true } },
            },
        });
        return res.status(201).json(message);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to send message' });
    }
});
exports.default = router;
