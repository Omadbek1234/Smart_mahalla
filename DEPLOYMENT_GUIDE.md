# 🚀 Deployment Guide - Smart Mahalla

Loyiha production muhitiga deploy qilishning to'liq yo'riq-namasi.

## 🔧 Pre-Deployment Checklist

### 1. Code Preparation
- [ ] Barcha xatolar tuzatilgan (npm run lint tekshirish)
- [ ] Build test qilindi (`npm run build`)
- [ ] `.env` faylida haqiqiy API keylar bor
- [ ] `.env` faylida test/demo keylari yo'q
- [ ] `.env.example` fayli yangilanagan
- [ ] Git da barcha o'zgarishlar commit qilindi
- [ ] Zarur bo'lsa, database migrations status

### 2. Supabase Setup
- [ ] Supabase project yaratilgan (production)
- [ ] Database migrations qo'llanilgan
- [ ] RLS policies tekshirilgan
- [ ] Realtime channels yangilanagan
- [ ] Storage buckets sozlangan

### 3. External Services Setup
- [ ] Lovable API account yaratilgan va key olindi
- [ ] Telegram Bot creation (@BotFather da)
- [ ] Eskiz SMS account sozlangan va balance bor
- [ ] Barcha credentials notbook yoki password holatida saqlangan

---

## 📦 Build Production

### Step 1: Build Vite App
```bash
# O'tish loyiha papkasiga
cd /home/omadbek/Downloads/mahalla-connect-main

# Build qilish
npm run build

# Tekshiring (dist papka yaratilashi kerak)
ls -la dist/
```

### Step 2: Environment Variables Deploy

#### Option A: .env file orqali (Development)
```bash
# .env faylini production environment a o'ting
cp .env /path/to/production/.env

# Faqat production keylarni faylga o'rnating
VITE_SUPABASE_URL="https://YOUR_PROD_PROJECT.supabase.co"
VITE_SUPABASE_PROJECT_ID="YOUR_PROD_PROJECT_ID"
VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_PROD_KEY"
Lovable_API_KEY="YOUR_PROD_KEY"
TELEGRAM_BOT_TOKEN="YOUR_PROD_TOKEN"
ESKIZ_EMAIL="prod@example.com"
ESKIZ_PASSWORD="prod_password"
```

#### Option B: Supabase Secrets (Recommended)
```bash
# Supabase CLI o'rnatish
npm install -g supabase

# Login
supabase login

# Production secrets tayin qilish
supabase secrets set Lovable_API_KEY "your_key"
supabase secrets set TELEGRAM_BOT_TOKEN "your_token"
supabase secrets set ESKIZ_EMAIL "your_email"
supabase secrets set ESKIZ_PASSWORD "your_password"

# Verify
supabase secrets list
```

### Step 3: Functions Deploy

```bash
# AI Assistant
supabase functions deploy ai-assistant

# Telegram Bot
supabase functions deploy telegram-bot

# SMS Service
supabase functions deploy send-sms
```

**Verify:**
```bash
supabase functions list
```

---

## 🌐 Hosting Options

### Option 1: Vercel (Recommended for Frontend)
```bash
# Sign up at vercel.com
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Environment variables tayyin
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_PROJECT_ID
vercel env add VITE_SUPABASE_PUBLISHABLE_KEY

# Re-deploy
vercel --prod
```

### Option 2: Netlify
```bash
# Sign up at netlify.com
# Login
npm install -g netlify-cli
netlify login

# Deploy
netlify deploy

# Environment Setup
# Netlify Dashboard -> Site Settings -> Build & Deploy -> Environment
# Qo'shing va re-deploy
```

### Option 3: Self-Hosted
```bash
# Build folder (dist) ni web server ga o'ting
scp -r dist/* user@server:/var/www/html/

# Nginx config
server {
    listen 80;
    server_name mahalla-connect.example.com;
    
    root /var/www/html;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}

# SSL (Let's Encrypt)
certbot --nginx -d mahalla-connect.example.com
```

---

## 🔐 Security Checklist

- [ ] Environment variables xavfsiz o'rnatilgan (hardcode yo'q)
- [ ] CORS headers to'g'ri ("*" o'rniga specific domain)
- [ ] Database RLS policies ON
- [ ] API rate limiting sosial
- [ ] HTTPS/SSL sertifikati mavjud
- [ ] Logging va monitoring setup
- [ ] Backup strategy ready

---

## 🧪 Post-Deployment Testing

### 1. Health Check
```bash
# Frontend
curl https://mahalla-connect.example.com
# 200 status berishasi kerak

# Supabase health
curl https://YOUR_PROJECT.supabase.co/health
# {"name":"PostgreSQL","status":"ok"} berishasi kerak
```

### 2. Function Test
```bash
# AI Assistant
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/ai-assistant \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_KEY" \
  -d '{"messages":[{"role":"user","content":"Salom"}]}'

# Telegram Bot
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/telegram-bot \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_KEY" \
  -d '{"action":"broadcast","text":"Test"}'

# SMS Service
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/send-sms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_KEY" \
  -d '{"action":"custom","phone_number":"+998901234567","message":"Test"}'
```

### 3. Database Test
```bash
# Supabase Studio da:
- Queue entries table ko'ring
- Services mavjud?
- RLS policies ishlaydi?
- Realtime ON?
```

### 4. User Journey Test
1. Home page -> Queue -> Join Queue -> Verify ticket
2. AI Assistant -> Ask question -> Get response
3. Marketplace -> Add product -> Verify listing
4. Telegram -> Send to bot -> Verify callback

---

## 📊 Monitoring & Logging

### Supabase Monitoring
1. Supabase Dashboard login
2. Database kilgida:
   - Query performance
   - Storage usage
   - API requests
   - Edge Function invocations

### Application Errors
```bash
# Supabase function logs
supabase functions logs ai-assistant
supabase functions logs telegram-bot
supabase functions logs send-sms
```

### Browser Errors  
```javascript
// Frontend console errors
// Monitor via Sentry (optional)
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production"
});
```

---

## 🆘 Emergency Procedures

### If AI Assistant Down
1. Lovable API status tekshiring
2. API key validity tekshiring
3. Supabase function logs korinish
4. Fallback message ko'sting (foydalanuvchiga admin msg)

### If Telegram Bot Down
1. Bot token validity tekshiring (@BotFather)
2. Webhook URL tekshiring
3. telegram_subscribers table tekshiring
4. Disable notifications (SMS faqat)

### If SMS Service Down
1. Eskiz account status tekshiring
2. SMS balance tekshiring
3. Phone numbers valid?
4. Disable SMS (Telegram faqat)

### Rollback Procedure
```bash
# Previous version restore
git revert HEAD
npm run build
# Re-deploy

# OR restore environment
./restore_backup.sh
```

---

## 📈 Performance Optimization

### Frontend
- [ ] Lazy loading images
- [ ] Code splitting
- [ ] Minification (Vite default)
- [ ] Caching headers

### Backend
- [ ] Database indexes
- [ ] Query optimization
- [ ] Connection pooling
- [ ] Rate limiting

### CDN Setup
```
1. Vercel/Netlify - auto CDN
2. CloudFlare - domain CNAME change
3. AWS CloudFront - distribution create
```

---

## 📝 Documentation Updates

After deployment:
- [ ] Readme update dengan production URL
- [ ] API documentation updated
- [ ] Deployment steps documented
- [ ] Team training completed

---

## 🎯 Go-Live Checklist

Final before going live:
- [ ] All tests green
- [ ] Performance acceptable
- [ ] Security audit complete
- [ ] Backup verified
- [ ] Monitoring setup
- [ ] Support team trained
- [ ] Users notified
- [ ] DNS ready

---

## 📞 Support Contacts

**Supabase Issues:**
- Status: https://status.supabase.com
- Support: https://supabase.com/support

**Lovable API Issues:**
- Status: https://status.Lovable.dev
- Support: support@Lovable.dev

**Telegram:**
- Support Bot: @BotSupport

**Eskiz:**
- Dashboard: https://notify.eskiz.uz
- Support: support@eskiz.uz

---

**Deployment Guide Version:** 1.0
**Updated:** 2026-03-26
**Prepared by:** Development Team
