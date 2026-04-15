# 🧪 Smart Mahalla Testing Guide

Loyiha barcha funksiyalari ishlaydigan bo'lishini tekshirish uchun bu yo'riq-namani bajaring.

## 📋 Tekshirish Ro'yxati

### 1. ✅ Home Page (Asosiy sahifa)
- [ ] Bosh sahifa ochiladi
- [ ] Header va Footer ko'rinadi
- [ ] Tema almashuvi ishlaydi (Dark/Light mode)
- [ ] Barcha bo'limlar scroll qilganda ko'rinadi

### 2. ✅ Queue System (Navbat tizimi)
- [ ] `/queue` sahifasiga kiring  
- [ ] Barcha xizmatlar ro'yxatga qo'shilgan (6 ta basic xizmat)
- [ ] **Navbatga yozish:**
  - [ ] Xizmat tanlang
  - [ ] To'liq ismingizni kiriting
  - [ ] Telefon raqamingizni kiriting (+998XXXXXXXXX formatida)
  - [ ] "Navbatga yozil" tugmasini bosing
  - [ ] Chipta raqami beriladi
  - [ ] Xato bo'lsa, xabar ko'rinadi
  
- [ ] **Real-time o'zgarishlar:**
  - [ ] Boshqa foydalanuvchi navbatga yozsa, ro'yxat yangilanadi
  - [ ] Navbat pozitsiyasi to'g'ri ko'rsatiladi

### 3. ✅ AI Assistant (AI yo'rdamchi)
- [ ] Sariq rengdagi tugma sahifada ko'rinadi
- [ ] Tugmani bosing, chat modal ochiladi
- [ ] "Menga qaysi kasb mos?" tugmasini bosing
- [ ] AI javob bersa ✅ (Lovable API to'g'ri konfiguratsiyalangan)
- [ ] AI javob bermaса → `.env` da `Lovable_API_KEY` tekshiring
- [ ] Xatolik ko'rsatilsa, ma'lumot admin ga bildiriladi

### 4. ✅ Telegram Bot
**Agar token konfiguratsiyalangan bo'lsa:**
- [ ] Telegram desktop/web ni oching
- [ ] Bot nomini qidiring (masalan: @smart_mahalla_bot_uz)
- [ ] `/start` boyrugini yuborish
- [ ] Bot "Assalomu alaykum!" xabar bersa ✅
- [ ] Telefon raqamingizni yuborish (+998XXXXXXXXX)
- [ ] Bot tasdiqlasa ✅

**Navbatdan bildirishnoma olish:**
- [ ] Navbatga yozining
- [ ] Telegramda xabar kelsa ✅
- [ ] Chipta raqami va xizmat nomi ko'rsatilsa ✅

### 5. ✅ SMS Xizmati
**Agar Eskiz kredentsiallari konfiguratsiyalangan bo'lsa:**
- [ ] Navbatga yozining
- [ ] Telefoniga SMS kutish (1-2 daqiqa)
- [ ] SMS "Smart Mahalla: Navbatga yozildingiz!" xabar bersa ✅
- [ ] Chipta raqami SMS da ko'rsatilsa ✅

### 6. ✅ Marketplace (Bozor)
- [ ] `/marketplace` sahifasiga kinding
- [ ] Mahsulotlar ro'yxatga qo'shilgan
- [ ] Kategoriyalar qollanadi
- [ ] **Mahsulot qo'shish:**
  - [ ] "Mahsulot qo'shish" tugmasini bosing
  - [ ] Barcha maydonlarni to'ldiring
  - [ ] Rasmni yuklang (optional)
  - [ ] Qo'shish tugmasini bosing
  - [ ] Yangi mahsulot ro'yxatda ko'rinadi

### 7. ✅ Jobs (Ish o'rinlari)
- [ ] `/employment` sahifasiga kinding
- [ ] Ish o'rinlari mavjud (seed data)
- [ ] Filtrlash ishlaydi
- [ ] Ish o'rini tanlang va detallarni ko'ring

### 8. ✅ Courses (Kurslar)
- [ ] `/courses` sahifasiga kinding
- [ ] Kurslar ro'yxatga qo'shilgan
- [ ] Kursi tanlang
- [ ] Darslar ko'rinadi
- [ ] Testlar qo'shilgan

### 9. ✅ Help Requests (Yordamga so'rov)
- [ ] `/help` sahifasiga kinding
- [ ] So'rov formasi to'g'ri ko'rsatiladi
- [ ] **So'rov yuboring:**
  - [ ] Ismingizni kiriting
  - [ ] Telefonni kiriting
  - [ ] Mavzusini tanlang
  - [ ] Xabar yuboring
  - [ ] Qabul qilingan xabarni ko'ring

### 10. ✅ Social Help (Ijtimoiy yordam)
- [ ] `/social-help` sahifasiga kinding
- [ ] Muammolar ro'yxatga qo'shilgan
- [ ] **Muammo e'lon qiling:**
  - [ ] Barcha maydonlarni to'ldiring
  - [ ] E'lon qilinadi

### 11. ✅ Admin Panel
- [ ] `/admin/login` sahifasiga kinding
- [ ] Test admin: email va parol kiritish (seed data)
- [ ] Admin dashboardni burun:
  - [ ] `Admin` panel ochiladi
  - [ ] Foydalanuvchilar ro'yxati
  - [ ] Xizmatlarni boshqarish
  - [ ] Mahsulotlarni boshqarish
  - [ ] Ish o'rinlarini boshqarish

---

## 🔍 Debugging Tips

### AI Assistant bu oqdi
```
1. `.env` da `Lovable_API_KEY` borligini tekshiring
2. Supabase funksiyalarda logs qo'ring (Supabase Dashboard)
3. Network tab (DevTools) da request va responseni ko'ring
4. Backend error xabarni o'qing
```

### Telegram xabarlari kelmiyor
```
1. `.env` da `TELEGRAM_BOT_TOKEN` borligini tekshiring
2. BotFather da botni tekshiring (active?)
3. telegram_subscribers jadvali bo'sh emasligini tekshiring
4. Supabase funksiyada ERROR logs qo'ring
```

### SMS yuborilmiyor
```
1. `.env` da `ESKIZ_EMAIL` va `ESKIZ_PASSWORD` borligini tekshiring
2. Eskiz hisobida balance tekshiring
3. Telefon raqami +998XXXXXXXXX formatida ekanligini tekshiring
4. Supabase da send-sms funksiya logs qo'ring
```

### Navbat o'zgarishlar real-time ko'rinmiyor
```
1. Supabase Realtime ON ekanligini tekshiring
2. queue_entries jadvali subscription ro'yxatiga qo'shilgani tekshiring
3. Database kanal sozlamalarini tekshiring
```

---

## 📊 Browser DevTools Tekshiruv

### Network Tab
1. F12 ochish
2. Network tab tanlash
3. Quyidagi requestlarni tekshiring:
   - `ai-assistant` funksiya API chaqiruvi
   - `telegram-bot` funksiya chaqiruvi
   - `send-sms` funksiya chaqiruvi
   - Status kodlarini ko'ring (200, 503, 500 ekanligini)

### Console Tab
1. F12 ochish
2. Console tab tanlash
3. "Xatolik" xabarlarni qidiring (ERROR, WARNING)
4. Stack trace o'qib, bunda topilganini toping

### Application Tab
1. F12 ochish
2. Application tab tanlash
3. localStorage da:
   - Supabase auth token mavjud?
   - Session saqlangan?
4. Cookies tekshiring

---

## 📈 Performance Test

- [ ] Home page 3 sekundda yuklanadi
- [ ] Queue page 2 sekundda yuklanadi
- [ ] Marketplace 4 sekundda yuklanadi
- [ ] AI response 5-10 sekundda keladi
- [ ] SMS 30 sekundada keladi

---

## 🔐 Security Test

- [ ] Admin page admin bo'lmaganda ochilmaydi
- [ ] Profile ma'lumotlari boshqa foydalanuvchiga ko'rinmiyor
- [ ] Database RLS policies to'g'ri ishlaydi
- [ ] API kalitlar public code da ko'rinmiyor

---

## ✅ Final Checklist

Barcha testlardan o'tgach:
- [ ] Barcha funksiyalar ishlaidi
- [ ] Xatolar elegantly handle qilinadi
- [ ] Foydalanuvchi interface to'g'ri
- [ ] Database barcha zarur ma'lumotlarni o'z ichiga oladi
- [ ] Supabase funksiyalar to'g'ri deploy qilingan
- [ ] Environment variables to'g'ri konfiguratsiyalangan
- [ ] Logging setup ishlaydi

---

**Test kursat:** 2026-03-26
**Variant:** v1.0
