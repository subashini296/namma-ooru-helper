"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const distance_1 = require("../utils/distance");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// GET /api/providers - Search and filter service providers
router.get('/', async (req, res) => {
    try {
        const { q, category, area, minRating, maxPrice, availableOnly, verifiedOnly, lat, lng, maxDistance, sortBy = 'rating', } = req.query;
        const userLat = lat ? parseFloat(lat) : 13.0418; // Default T. Nagar Chennai center
        const userLng = lng ? parseFloat(lng) : 80.2341;
        // Build Prisma query filter
        const where = {};
        if (verifiedOnly === 'true') {
            where.isVerified = true;
        }
        if (availableOnly === 'true') {
            where.isAvailable = true;
        }
        if (minRating) {
            where.rating = { gte: parseFloat(minRating) };
        }
        if (maxPrice) {
            where.minPrice = { lte: parseFloat(maxPrice) };
        }
        if (area && area.trim() !== '') {
            where.area = { contains: area.trim() };
        }
        if (category && category.trim() !== '') {
            where.services = {
                some: {
                    category: {
                        OR: [
                            { slug: category.trim() },
                            { id: category.trim() },
                            { name: { contains: category.trim() } },
                        ],
                    },
                },
            };
        }
        if (q && q.trim() !== '') {
            const queryStr = q.trim();
            where.OR = [
                { businessName: { contains: queryStr } },
                { bio: { contains: queryStr } },
                { area: { contains: queryStr } },
                {
                    services: {
                        some: {
                            OR: [
                                { title: { contains: queryStr } },
                                { description: { contains: queryStr } },
                                { category: { name: { contains: queryStr } } },
                            ],
                        },
                    },
                },
            ];
        }
        let providers = await prisma.providerProfile.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
                services: { include: { category: true } },
                reviews: {
                    include: { customer: { select: { name: true, avatar: true } } },
                    take: 3,
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        // Compute distance for each provider
        let enrichedProviders = providers.map((p) => {
            const dist = (0, distance_1.calculateDistanceKm)(userLat, userLng, p.lat, p.lng);
            return { ...p, distanceKm: dist };
        });
        // Distance filter
        if (maxDistance) {
            const maxDistVal = parseFloat(maxDistance);
            enrichedProviders = enrichedProviders.filter((p) => p.distanceKm <= maxDistVal);
        }
        // Sorting
        enrichedProviders.sort((a, b) => {
            if (sortBy === 'nearest') {
                return a.distanceKm - b.distanceKm;
            }
            else if (sortBy === 'price_asc') {
                return a.minPrice - b.minPrice;
            }
            else if (sortBy === 'price_desc') {
                return b.minPrice - a.minPrice;
            }
            else if (sortBy === 'reviews') {
                return b.reviewCount - a.reviewCount;
            }
            else {
                // default rating
                return b.rating - a.rating;
            }
        });
        return res.json(enrichedProviders);
    }
    catch (err) {
        console.error('Error fetching providers:', err);
        return res.status(500).json({ error: 'Failed to fetch service providers' });
    }
});
// GET /api/providers/:id - Get detailed profile by ProviderProfile ID or User ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let provider = await prisma.providerProfile.findFirst({
            where: {
                OR: [{ id: id }, { userId: id }],
            },
            include: {
                user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
                services: { include: { category: true } },
                reviews: {
                    include: { customer: { select: { name: true, avatar: true } } },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!provider) {
            return res.status(404).json({ error: 'Service provider profile not found' });
        }
        // Default distance from T. Nagar
        const dist = (0, distance_1.calculateDistanceKm)(13.0418, 80.2341, provider.lat, provider.lng);
        return res.json({ ...provider, distanceKm: dist });
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to fetch provider profile' });
    }
});
// PUT /api/providers/availability - Provider toggle availability status
router.put('/availability', auth_1.authenticateToken, (0, auth_1.requireRole)(['PROVIDER']), async (req, res) => {
    try {
        const { isAvailable } = req.body;
        const profile = await prisma.providerProfile.update({
            where: { userId: req.user.id },
            data: { isAvailable: Boolean(isAvailable) },
        });
        return res.json(profile);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to update availability status' });
    }
});
// PUT /api/providers/profile - Provider update business profile
router.put('/profile', auth_1.authenticateToken, (0, auth_1.requireRole)(['PROVIDER']), async (req, res) => {
    try {
        const { businessName, bio, experienceYears, address, area, minPrice, maxPrice, workingHours } = req.body;
        const profile = await prisma.providerProfile.update({
            where: { userId: req.user.id },
            data: {
                businessName,
                bio,
                experienceYears: experienceYears ? parseInt(experienceYears) : undefined,
                address,
                area,
                minPrice: minPrice ? parseFloat(minPrice) : undefined,
                maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
                workingHours,
            },
        });
        return res.json(profile);
    }
    catch (err) {
        return res.status(500).json({ error: 'Failed to update provider profile' });
    }
});
exports.default = router;
