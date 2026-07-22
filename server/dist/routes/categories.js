"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// GET /api/categories
router.get('/', async (req, res) => {
    try {
        const categories = await prisma.serviceCategory.findMany({
            orderBy: { popularOrder: 'asc' },
            include: {
                _count: {
                    select: { services: true },
                },
            },
        });
        return res.json(categories);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch categories' });
    }
});
// POST /api/categories (Admin only)
router.post('/', auth_1.authenticateToken, (0, auth_1.requireRole)(['ADMIN']), async (req, res) => {
    try {
        const { name, slug, description, iconName, image } = req.body;
        const category = await prisma.serviceCategory.create({
            data: {
                name,
                slug,
                description,
                iconName: iconName || 'Wrench',
                image,
            },
        });
        return res.status(201).json(category);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to create category' });
    }
});
exports.default = router;
