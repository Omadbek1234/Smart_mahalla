-- Fix function search path for security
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;