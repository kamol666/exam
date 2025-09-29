# My Airways Platform

My Airways — bu NestJS va React asosida ishlab chiqilgan to'liq stek aviakompaniya bronlash tizimi. Loyihada reyslar qidiruvi, chiptalarni bron qilish, o'rindiq boshqaruvi, sharhlar, yangiliklar va sodiqlik dasturi kabi asosiy funksiyalar mavjud. Admin paneli orqali reyslar, samolyotlar, yangiliklar va foydalanuvchilarni boshqarish mumkin.

## Texnologiyalar

- **Backend**: NestJS, Prisma ORM, SQLite, JWT autentifikatsiya
- **Frontend**: React (Vite), React Router, React Query, TailwindCSS
- **Autentifikatsiya**: JWT + role-based guardlar (USER, ADMIN, SUPER_ADMIN)
- **Ma'lumotlar bazasi**: SQLite (oson o'rnatish uchun)

## Talablar

- Node.js (versiya 18 yoki undan yuqori)
- npm yoki yarn

## Loyihani ishga tushirish

### 1. Kodni yuklab olish

GitHub-dan yoki zip fayl orqali loyihani yuklab oling va papkaga kiring:

```bash
cd my-airways
```

### 2. Backendni sozlash

Backend papkasiga kiring va bog'liqliklarni o'rnating:

```bash
cd backend
npm install
```

Prisma mijozini generatsiya qiling:

```bash
npx prisma generate
```

Ma'lumotlar bazasini yaratish va migratsiya qilish:

```bash
npx prisma migrate dev
```

Boshlang'ich ma'lumotlarni yuklash (admin va namuna ma'lumotlar):

```bash
npm run seed
```

### 3. Frontendni sozlash

Yangi terminalda frontend papkasiga kiring va bog'liqliklarni o'rnating:

```bash
cd frontend
npm install
```

### 4. Serverlarni ishga tushirish

Ikki alohida terminal oynasida quyidagi buyruqlarni bajaring:

**Terminal 1 (Backend):**

```bash
cd backend
npm run start:dev
```

Backend `http://localhost:3000` da ishlaydi.

**Terminal 2 (Frontend):**

```bash
cd frontend
npm run dev
```

Frontend `http://localhost:5173` da ishlaydi.

### 5. Ilovani ishlatish

- **Asosiy ilova**: http://localhost:5173
- **API hujjati (Swagger)**: http://localhost:3000/api/docs
- **Admin panel**: http://localhost:5173/admin (login qiling)

Admin kirish uchun:
- Email: `superadmin@myairways.com`
- Parol: `MyAirways#2024`

## Asosiy funksiyalar

- **Auth**: Ro'yxatdan o'tish, kirish, JWT token
- **Flights**: Reys qidiruvi, admin uchun CRUD
- **Bookings**: Chipta bron qilish, bekor qilish, admin status boshqaruvi
- **Tickets**: O'rindiq almashtirish, status yangilash
- **Loyalty**: Ball hisob-kitobi, tranzaksiyalar, redeem
- **News**: Yangiliklar ko'rish va admin CRUD
- **Locations**: Mamlakat, shahar, aeroport ma'lumotlari
- **Reviews**: Sharhlar yozish va ko'rish

## Ma'lumotlar bazasi diagrammasi (drawSQL)

Loyihaning ma'lumotlar bazasi schemasini drawSQL ga import qilish uchun:

1. [drawSQL](https://drawsql.app/) saytiga kiring va yangi loyiha yarating.
2. "Import SQL" opsiyasini tanlang.
3. `database-ddl.sql` faylini ochib, uning mazmunini nusxalab, import qiling.
4. Diagramma avtomatik yaratiladi va siz uni tahrir qilishingiz mumkin.

## Admin rollari

- `SUPER_ADMIN`: Barcha resurslarni to'liq boshqaradi, yangi admin yaratadi
- `ADMIN`: Reyslar, samolyotlar, chiptalar, yangiliklarni boshqaradi
- `USER`: Oddiy foydalanuvchi – qidiruv, bron, sharh, sodiqlik

## Muammo hal qilish

- Agar portlar band bo'lsa, `.env` faylida o'zgartiring (backend uchun PORT, frontend uchun VITE_API_URL).
- Ma'lumotlar bazasi xatoligi bo'lsa, `npx prisma migrate reset` qilib qayta boshlang.
- Frontendda API xatoligi bo'lsa, backend ishlayotganini tekshiring.

## Keyingi qadamlarga tavsiyalar

- Testlar va lint qo'shish
- To'lov integratsiyasi
- Xavfsizlikni kuchaytirish (rate limiting, audit log)
- Real vaqt bildirishnomalari
