# 🚀 Smart Mahalla Backend Setup Guide

Loyiha to'liq ishlaydigan bo'lishi uchun barcha API kalitlarini konfiguratsiya qilish kerak.

## 📋 Zarur Konfiguratsiyalar

Quyidagi xizmatlar uchun credentials kerak:

### 1. 🤖 AI Assistant (Lovable API)
StatusField: **Lovable_API_KEY**

**O'lish:**
1. https://app.Lovable.dev ga kiring
2. API keys bo'limiga o'ting
3. Yangi key yarating yoki mavjud keyni ko'ching
4. `.env` faylida `Lovable_API_KEY` qiymatini o'rnating

**Tekshirish:**
- AI Assistant modal ochilganda, habar yuboryabillasiz
- Javob bersa, AI ishlamoqda

---

### 2. 📱 Telegram Bot
**Field:** `TELEGRAM_BOT_TOKEN`

**O'lish:**
1. Telegram da [@BotFather](https://t.me/botfather) ga xabar yuborish
2. `/start` buyrugini yuboring
3. `/newbot` buyrugini yuboring
4. Bot uchun nom kiriting (masalan: "Smart Mahalla Bot")
5. Noyob foydalanuvchi nomi kiriting (masalan: "smart_mahalla_bot_uz")
6. BotFather sizga token beradi
7. `.env` faylida `TELEGRAM_BOT_TOKEN` qiymatini o'rnating

**Token formati:**
```
123456789:ABCDefGHIjklmnoPQRstUVwxyzABCDefG
```

**Webhook sozlash (Supabase admin uchun optional):**
```bash
curl -X POST https://api.telegram.org/botYOUR_TOKEN/setWebhook \
  -H "Content-Type: application/json" \
  -d '{"url": "https://YOUR_SUPABASE_URL/functions/v1/telegram-bot"}'
```

**Tekshirish:**
- Bot botga `/start` yuborsa, javob bersa, telegram ishlamoqda
- Telefon raqam kiritgach, ma'lumotlar saqlansa, database ishlayapti

---

### 3. 💬 SMS xizmati (Eskiz)
**Fields:** 
- `ESKIZ_EMAIL`
- `ESKIZ_PASSWORD`

**O'lish:**
1. https://notify.eskiz.uz ga kiring
2. Ro'yxatdan o'ting
3. Email va parol bilan hisobingizni to'ldiring
4. Admin paneldan rozigu olish va SMS balansini tekshiring
5. `.env` faylida qiymatlarni o'rnating

**SMS balansini tekshirish:**
```bash
curl -X POST https://notify.eskiz.uz/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"YOUR_EMAIL","password":"YOUR_PASSWORD"}'
```

**Tekshirish:**
- Navbatga yozilganda, telefon raqamiga SMS kelsa, xizmat ishlamoqda

---

## 🔧 Environment Variables (.env)

`.env` faylini quyidagicha to'ldiring:

```env
# Supabase (oldindan sozlangan)
VITE_SUPABASE_PROJECT_ID="sitizlcqskrpmcookmnh"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJ..."
VITE_SUPABASE_URL="https://sitizlcqskrpmcookmnh.supabase.co"

# AI Assistant
Lovable_API_KEY="your_actual_lovable_key_here"

# Telegram Bot
TELEGRAM_BOT_TOKEN="123456789:ABCDefGH..."

# SMS Service (Eskiz)
ESKIZ_EMAIL="your_email@example.com"
ESKIZ_PASSWORD="your_password_here"
```

---

## ✅ Tekshiring va Sozlang

### 1. Queue Sistemasi
```
✓ Database: Services va queue_entries jadvallar mavjud
✓ Frontend: QueueSystem.tsx komponentda barcha xizmatlar ko'rinadi
✓ Navbatga yozish ishlaydi
✓ Haqiqiy vaqtda yangilanish ishlaydi
```

Tekshirish: https://localhost:5173/queue sahifaga kiring, xizmatni tanlang, navbatga yoziling.

### 2. AI Assistant
```
✓ Supabase funksiya: ai-assistant
✓ Frontend: AIAssistantModal.tsx
✓ API: Lovable gateway
```

Tekshirish: Oqa rengdagi tugmani bosing, savol sorang.

### 3. Telegram Bot
```
✓ Supabase funksiya: telegram-bot
✓ Database: telegram_subscribers jadvali
✓ Webhook: telegram-bot funksiyasiga yo'naltirilgan
```

Tekshirish: Bot botga `/start` yuborish, telefon raqam kiritish.

### 4. SMS Xizmati
```
✓ Supabase funksiya: send-sms
✓ Provider: Eskiz.uz
✓ Integration: Queue tizimi bilan
```

Tekshirish: Navbatga yozilganda raqamga SMS kelishi.

---

## 🐛 Muammolarni Hal Qilish

### "AI xizmati konfiguratsiyalanmagan" xatosi
- ✓ `.env` faylida `Lovable_API_KEY` borligini tekshiring
- ✓ API key to'g'ri ekanligini tekshiring
- ✓ Supabase deployma qayta qiling

### "Telegram bot token not configured" xatosi
- ✓ `.env` faylida `TELEGRAM_BOT_TOKEN` borligini tekshiring
- ✓ @BotFather dan token olganingiznii tekshiring
- ✓ Token to'g'ri formatda ekanligini tekshiring

### SMS yuborilmaydi
- ✓ Eskiz hisobida SMS balans borligini tekshiring
- ✓ Email va parol to'g'ri ekanligini tekshiring
- ✓ Telefon raqami +998XXXXXXXXX formatida ekanligini tekshiring

### Telegram xabarlari kelmiyor
- ✓ Telegram bot ishga tushirilganinni tekshiring (@BotFather)
- ✓ Webhook sozlaganingiznii tekshiring
- ✓ telegram_subscribers jadvali bo'sh emasligini tekshiring

---

## 🚀 Deployment

### Supabase Functions Deploy
```bash
# AI Assistant
supabase functions deploy ai-assistant

# Telegram Bot
supabase functions deploy telegram-bot

# SMS Service
supabase functions deploy send-sms
```

### Environment Variables Supabase da
Supabase Dashboard -> Settings -> Secrets bo'limiga o'ting va qo'shing:
- `Lovable_API_KEY`
- `TELEGRAM_BOT_TOKEN`
- `ESKIZ_EMAIL`
- `ESKIZ_PASSWORD`

---

## 📞 Yordam

Savollar bo'lsa:
1. Supabase funksiyalarda logs ko'ring
2. `.env` faylida barcha keylar borligini tekshiring
3. API provider Status sahifasini tekshiring

---

**Oxirgi yangilanish:** 2026-03-26
