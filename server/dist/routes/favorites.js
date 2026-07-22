"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// GET /api/favorites - Get customer's saved favorite providers
router.get('/', auth_1.authenticateToken, async (req, res) => {
    try {
        const favorites = await prisma.favorite.findMany({
            where: { customerId: req.user.id },
            include: {
                providerProfile: {
                    include: {
                        user: { select: { name: true, phone: true, avatar: true } },
                        services: { include: { category: true }, take: 2 },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return res.json(favorites);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch favorites' });
    }
});
// POST /api/favorites/toggle - Toggle favorite status
router.post('/toggle', auth_1.authenticateToken, async (req, res) => {
    try {
        const { providerProfileId } = req.body;
        const customerId = req.user.id;
        const existing = await prisma.favorite.findUnique({
            where: {
                customerId_providerProfileId: {
                    customerId,
                    providerProfileId,
                },
            },
        });
        if (existing) {
            await prisma.favorite.delete({
                where: { id: existing.id },
            });
            return res.json({ isFavorite: false });
        }
        else {
            await prisma.favorite.create({
                data: { customerId, providerProfileId },
            });
            return res.json({ isFavorite: true });
        }
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to toggle favorite' });
    }
});
exports.default = router;
