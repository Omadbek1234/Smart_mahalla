# 🔧 Configuration Reference

Barcha konfiguratsiya sozlamalarining to'liq o'zgarishlari.

## Environment Variables (.env)

### 📡 Supabase Configuration

#### VITE_SUPABASE_URL
- **Description:** Supabase project URL
- **Format:** `https://YOUR_PROJECT.supabase.co`
- **Example:** `https://sitizlcqskrpmcookmnh.supabase.co`
- **Required:** YES
- **Where to find:** Supabase Dashboard -> Settings -> API

#### VITE_SUPABASE_PROJECT_ID
- **Description:** Unique project identifier
- **Format:** alphanumeric string
- **Example:** `sitizlcqskrpmcookmnh`
- **Required:** YES
- **Where to find:** Supabase Dashboard -> Project Name

#### VITE_SUPABASE_PUBLISHABLE_KEY
- **Description:** Public key for client-side authentication
- **Format:** JWT token
- **Required:** YES
- **Secure:** YES (safe to expose in frontend code)
- **Where to find:** Supabase Dashboard -> Settings -> API

---

### 🤖 Lovable API Configuration

#### Lovable_API_KEY
- **Description:** API key for AI Assistant (LLM integration)
- **Service:** Lovable AI Gateway
- **Format:** Bearer token
- **Example:** `sk-...`
- **Required:** YES (for AI feature)
- **Secure:** YES (keep secret)
- **Where to find:** 
  1. https://app.Lovable.dev login
  2. API Settings / Keys section
  3. Create or copy existing API key
- **Fallback:** If not configured, AI shows error message
- **Cost:** Pay-as-you-go based on API usage
- **Rate Limits:** Check Lovable documentation for limits

---

### 📱 Telegram Configuration

#### TELEGRAM_BOT_TOKEN
- **Description:** Authentication token for Telegram bot
- **Service:** Telegram Bot API
- **Format:** `123456789:ABCDefGHIjklmnoPQRstUVwxyzABCDefG`
- **Required:** YES (for Telegram notifications)
- **Secure:** YES (keep secret)
- **Where to get:**
  1. Open Telegram desktop/web
  2. Search for @BotFather
  3. Send `/newbot` command
  4. Follow instructions
  5. BotFather will give you token
- **Fallback:** If not configured, Telegram notifications fail silently
- **Webhook Setup:** Optional, uses polling by default
- **Features:**
  - Queue notifications
  - User subscriptions
  - Commands: /start, /status, /help

---

### 💬 SMS Service (Eskiz)

#### ESKIZ_EMAIL
- **Description:** Email for Eskiz SMS service
- **Service:** Eskiz.uz (Uzbekistan SMS provider)
- **Format:** valid email address
- **Example:** `your-email@example.com`
- **Required:** YES (for SMS notifications)
- **Secure:** YES (keep secret)
- **Where to get:**
  1. Go to https://notify.eskiz.uz
  2. Sign up with email
  3. Verify email
  4. Complete profile

#### ESKIZ_PASSWORD
- **Description:** Password for Eskiz account
- **Format:** secure password
- **Required:** YES (for SMS notifications)
- **Secure:** YES (keep secret)
- **Note:** Use generated password, not simple one

- **Prerequisites:**
  - Active Eskiz account
  - SMS balance available
  - Account verified

- **Fallback:** If not configured, SMS notifications fail
- **Features:**
  - Queue notifications
  - Bulk messaging
  - Balance checks
  - SMS tracking

---

## 🔄 Configuration Flow

```
┌─────────────────────────────────────────────┐
│  Frontend (.env - VITE_ prefixed)           │
│  - VITE_SUPABASE_URL                        │
│  - VITE_SUPABASE_PROJECT_ID                 │
│  - VITE_SUPABASE_PUBLISHABLE_KEY            │
└─────────────────────────────────────────────┘
                      │
                      ▼
        ┌──────────────────────────────┐
        │  Supabase (Database & Auth)  │
        └──────────────────────────────┘
                      │
      ┌───────────────┼───────────────┐
      ▼               ▼               ▼
   Queue System    Functions        Realtime
   - services      - ai-assistant   - subscriptions
   - queue_entries - telegram-bot   - queue updates
   - Etc           - send-sms
      │               │
      │      ┌────────┼────────┐
      │      ▼        ▼        ▼
      │  Lovable   Telegram  Eskiz
      │   API        Bot      SMS
      │
      ▼ (Realtime updates)
   Frontend UI
```

---

## 🔐 Security Best Practices

### 1. Never Commit Secrets
```bash
# WRONG - do not commit
git add .env
git commit -m "add env"

# RIGHT - use .env.example
git add .env.example
echo ".env" >> .gitignore
```

### 2. Separate Dev/Prod Keys
```env
# Development
Lovable_API_KEY="dev_key_with_less_limit"

# Production (separate .env)
Lovable_API_KEY="prod_key_with_proper_limit"
```

### 3. Rotate Keys Periodically
- Every 3 months: Update API keys
- Immediately: If exposed/leaked
- After team member leaves

### 4. Use Environment-Specific Values
```bash
# Different values for different environments
# .env.development
# .env.production
# .env.staging
```

---

## 🧪 Testing Configuration

### Test Mode
```env
# Use test/demo API keys
Lovable_API_KEY="test_key_..."
TELEGRAM_BOT_TOKEN="test_token_..."
```

### Verify Configuration
```bash
# Check if .env is loaded
node -e "console.log(process.env.VITE_SUPABASE_URL)"

# Test Supabase connection
curl https://YOUR_PROJECT.supabase.co/health

# Test Lovable API
curl -X POST https://api.Lovable.dev/v1/chat/completions \
  -H "Authorization: Bearer YOUR_KEY"
```

---

## ⚠️ Troubleshooting

### "Lovable_API_KEY is not configured"
**Solutions:**
1. Check .env file exists
2. Key exactly named `Lovable_API_KEY`
3. Value is not empty
4. Restart application after .env change
5. Verify key format (should start with "sk-" or similar)

### "Telegram bot token not working"
**Solutions:**
1. Verify token format (numbers:letters)
2. Token copied correctly (no spaces)
3. Bot active in @BotFather
4. Check Telegram API status

### "Eskiz authentication failed"
**Solutions:**
1. Email/password correct
2. Account verified
3. No special characters need escaping
4. SMS balance available

### Inconsistent Behavior Between Environments
**Solutions:**
1. Compare .env files
2. Verify Supabase project (correct one?)
3. Check if functions deployed
4. Clear browser cache and localStorage

---

## 📊 Configuration Validation

### Startup Checklist
```
✓ VITE_SUPABASE_URL loaded
✓ VITE_SUPABASE_PUBLISHABLE_KEY valid
✓ Database connected
✓ RLS policies enabled
✓ Access to required tables
✓ Functions deployed
✓ Realtime enabled
```

### Functionality Checklist
```
✓ Queue system working
✓ AI assistant responding (if key provided)
✓ Telegram bot responsive (if token provided)
✓ SMS sending (if Eskiz configured)
✓ Admin panel accessible
✓ Public features available
```

---

## 🚀 Configuration for Different Stages

### Development
```env
VITE_SUPABASE_URL="dev-project.supabase.co"
Lovable_API_KEY="dev_test_key"
TELEGRAM_BOT_TOKEN="test_token_dev"
```

### Staging
```env
VITE_SUPABASE_URL="staging-project.supabase.co"
Lovable_API_KEY="staging_key_with_limits"
TELEGRAM_BOT_TOKEN="staging_token"
```

### Production
```env
VITE_SUPABASE_URL="prod-project.supabase.co"
Lovable_API_KEY="prod_key"
TELEGRAM_BOT_TOKEN="prod_token"
```

---

## 📞 Support & Resources

- **Supabase Docs:** https://supabase.com/docs
- **Lovable API Docs:** https://Lovable.dev/docs
- **Telegram Bot API:** https://core.telegram.org/bots/api
- **Eskiz Documentation:** https://notify.eskiz.uz/docs

---

**Configuration Guide Version:** 1.0
**Last Updated:** 2026-03-26
