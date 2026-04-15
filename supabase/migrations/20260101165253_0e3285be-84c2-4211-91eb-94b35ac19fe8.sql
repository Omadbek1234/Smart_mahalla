-- Create services table for queue services
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT 'building',
  estimated_wait_minutes INTEGER DEFAULT 15,
  is_active BOOLEAN DEFAULT true,
  working_hours_start TIME DEFAULT '09:00',
  working_hours_end TIME DEFAULT '18:00',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create queue entries table
CREATE TABLE public.queue_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  ticket_number INTEGER NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'serving', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  called_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue_entries ENABLE ROW LEVEL SECURITY;

-- Public read access for services
CREATE POLICY "Services are viewable by everyone" 
ON public.services 
FOR SELECT 
USING (true);

-- Public access for queue entries (anyone can join queue and view)
CREATE POLICY "Queue entries are viewable by everyone" 
ON public.queue_entries 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create queue entries" 
ON public.queue_entries 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update their queue entries" 
ON public.queue_entries 
FOR UPDATE 
USING (true);

-- Enable realtime for queue_entries
ALTER PUBLICATION supabase_realtime ADD TABLE public.queue_entries;

-- Insert default services
INSERT INTO public.services (name, description, icon, estimated_wait_minutes) VALUES
('Mahalla fuqarolar yig''ini', 'Nikoh, tug''ilish va boshqa hujjatlar', 'building-2', 20),
('Oilaviy poliklinika', 'Shifokor qabuli va tibbiy xizmatlar', 'heart-pulse', 30),
('Soliq inspeksiyasi', 'Soliq va moliyaviy masalalar', 'receipt', 25),
('Pasport bo''limi', 'ID karta va pasport xizmatlari', 'id-card', 40),
('Bank xizmati', 'Moliyaviy operatsiyalar', 'landmark', 15),
('Notarius', 'Hujjatlarni tasdiqlash', 'file-signature', 35);

-- Create function to get next ticket number
CREATE OR REPLACE FUNCTION get_next_ticket_number(p_service_id UUID)
RETURNS INTEGER AS $$
DECLARE
  next_number INTEGER;
BEGIN
  SELECT COALESCE(MAX(ticket_number), 0) + 1 INTO next_number
  FROM public.queue_entries
  WHERE service_id = p_service_id
    AND DATE(created_at) = CURRENT_DATE;
  RETURN next_number;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;