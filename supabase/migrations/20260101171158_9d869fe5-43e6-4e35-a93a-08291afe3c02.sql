-- Telegram chat ID larini saqlash uchun jadval
CREATE TABLE public.telegram_subscribers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id TEXT NOT NULL UNIQUE,
  phone_number TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS yoqish
ALTER TABLE public.telegram_subscribers ENABLE ROW LEVEL SECURITY;

-- Hamma ko'ra oladi (bot uchun)
CREATE POLICY "Anyone can view telegram subscribers"
  ON public.telegram_subscribers
  FOR SELECT
  USING (true);

-- Hamma qo'sha oladi
CREATE POLICY "Anyone can subscribe"
  ON public.telegram_subscribers
  FOR INSERT
  WITH CHECK (true);

-- O'zini yangilay oladi
CREATE POLICY "Anyone can update their subscription"
  ON public.telegram_subscribers
  FOR UPDATE
  USING (true);

-- Realtime uchun
ALTER PUBLICATION supabase_realtime ADD TABLE public.telegram_subscribers;