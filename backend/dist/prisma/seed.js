"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const role_enum_1 = require("../src/common/enums/role.enum");
const travel_class_enum_1 = require("../src/common/enums/travel-class.enum");
const argon2 = require("argon2");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding My Airways database...');
    const superAdminEmail = process.env.SEED_SUPER_ADMIN_EMAIL || 'superadmin@myairways.com';
    const superAdminPassword = process.env.SEED_SUPER_ADMIN_PASSWORD || 'MyAirways#2024';
    const passwordHash = await argon2.hash(superAdminPassword);
    const superAdmin = await prisma.user.upsert({
        where: { email: superAdminEmail },
        update: {},
        create: {
            email: superAdminEmail,
            firstName: 'Super',
            lastName: 'Admin',
            role: role_enum_1.Role.SUPER_ADMIN,
            passwordHash,
        },
    });
    await prisma.admin.upsert({
        where: { userId: superAdmin.id },
        update: {},
        create: { userId: superAdmin.id, title: 'Platform Owner' },
    });
    const uzbekistan = await prisma.country.upsert({
        where: { code: 'UZ' },
        update: {},
        create: { name: 'Uzbekistan', code: 'UZ' },
    });
    const russia = await prisma.country.upsert({
        where: { code: 'RU' },
        update: {},
        create: { name: 'Russia', code: 'RU' },
    });
    const tashkent = await prisma.city.upsert({
        where: { name_countryId: { name: 'Tashkent', countryId: uzbekistan.id } },
        update: {},
        create: { name: 'Tashkent', countryId: uzbekistan.id },
    });
    const moscow = await prisma.city.upsert({
        where: { name_countryId: { name: 'Moscow', countryId: russia.id } },
        update: {},
        create: { name: 'Moscow', countryId: russia.id },
    });
    const tas = await prisma.airport.upsert({
        where: { code: 'TAS' },
        update: {},
        create: { name: 'Tashkent International Airport', code: 'TAS', cityId: tashkent.id },
    });
    const svo = await prisma.airport.upsert({
        where: { code: 'SVO' },
        update: {},
        create: { name: 'Sheremetyevo International Airport', code: 'SVO', cityId: moscow.id },
    });
    const company = await prisma.company.upsert({
        where: { code: 'MYA' },
        update: {},
        create: { name: 'My Airways', code: 'MYA', country: 'Uzbekistan' },
    });
    const plane = await prisma.plane.upsert({
        where: { code: 'MYA-A320' },
        update: {},
        create: {
            name: 'Airbus A320',
            code: 'MYA-A320',
            companyId: company.id,
            totalSeats: 150,
            economySeats: 120,
            businessSeats: 24,
            vipSeats: 6,
        },
    });
    const existingSeats = await prisma.seat.findMany({ where: { planeId: plane.id } });
    if (existingSeats.length === 0) {
        const seatsPayload = buildSeatsPayload(plane.id);
        await prisma.seat.createMany({ data: seatsPayload });
    }
    const departureTime = new Date();
    departureTime.setDate(departureTime.getDate() + 2);
    departureTime.setHours(9, 0, 0, 0);
    const arrivalTime = new Date(departureTime);
    arrivalTime.setHours(arrivalTime.getHours() + 4);
    await prisma.flight.create({
        data: {
            flightNumber: 'MYA-201',
            planeId: plane.id,
            departureAirportId: tas.id,
            arrivalAirportId: svo.id,
            departureTime,
            arrivalTime,
            basePrice: 1200000,
            availableEconomy: 120,
            availableBusiness: 24,
            availableVip: 6,
        },
    });
    await prisma.news.createMany({
        data: [
            {
                title: 'My Airways qo\'shimcha Moskva reysini ishga tushirdi',
                slug: 'moskva-yonalishi-yangi-reys',
                excerpt: 'Har kuni ertalab soat 09:00 da Toshkentdan Moskva tomon parvoz',
                content: 'My Airways mijozlar uchun qulaylik yaratish maqsadida Toshkent — Moskva yo\'nalishida kunlik parvozni ishga tushirdi.',
                authorId: superAdmin.id,
                isPublished: true,
                publishedAt: new Date(),
            },
            {
                title: 'Sodiqlik dasturi endi yanada foydali',
                slug: 'sodiqlik-dasturi-yangilandi',
                excerpt: 'Har bir parvoz uchun ko\'proq ball va eksklyuziv chegirmalar',
                content: 'My Airways sodiq mijozlar uchun yangi darajadagi bonuslar va mukofotlar tizimini ishga tushirdi. Endi har bir parvoz uchun yanada ko\'proq ball to\'lash imkoniyati mavjud.',
                authorId: superAdmin.id,
                isPublished: true,
                publishedAt: new Date(),
            },
        ],
    });
    console.log('✅ Seed data created successfully');
}
function buildSeatsPayload(planeId) {
    const payload = [];
    const rows = { economy: 20, business: 6, vip: 2 };
    for (let row = 1; row <= rows.vip; row += 1) {
        payload.push({ planeId, seatNumber: `V${row}A`, travelClass: travel_class_enum_1.TravelClass.VIP });
        payload.push({ planeId, seatNumber: `V${row}B`, travelClass: travel_class_enum_1.TravelClass.VIP });
        payload.push({ planeId, seatNumber: `V${row}C`, travelClass: travel_class_enum_1.TravelClass.VIP });
    }
    for (let row = 1; row <= rows.business; row += 1) {
        payload.push({ planeId, seatNumber: `B${row}A`, travelClass: travel_class_enum_1.TravelClass.BUSINESS });
        payload.push({ planeId, seatNumber: `B${row}B`, travelClass: travel_class_enum_1.TravelClass.BUSINESS });
        payload.push({ planeId, seatNumber: `B${row}C`, travelClass: travel_class_enum_1.TravelClass.BUSINESS });
        payload.push({ planeId, seatNumber: `B${row}D`, travelClass: travel_class_enum_1.TravelClass.BUSINESS });
    }
    for (let row = 1; row <= rows.economy; row += 1) {
        payload.push({ planeId, seatNumber: `E${row}A`, travelClass: travel_class_enum_1.TravelClass.ECONOMY });
        payload.push({ planeId, seatNumber: `E${row}B`, travelClass: travel_class_enum_1.TravelClass.ECONOMY });
        payload.push({ planeId, seatNumber: `E${row}C`, travelClass: travel_class_enum_1.TravelClass.ECONOMY });
        payload.push({ planeId, seatNumber: `E${row}D`, travelClass: travel_class_enum_1.TravelClass.ECONOMY });
        payload.push({ planeId, seatNumber: `E${row}E`, travelClass: travel_class_enum_1.TravelClass.ECONOMY });
        payload.push({ planeId, seatNumber: `E${row}F`, travelClass: travel_class_enum_1.TravelClass.ECONOMY });
    }
    return payload;
}
main()
    .catch((error) => {
    console.error('❌ Seed failed', error);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map