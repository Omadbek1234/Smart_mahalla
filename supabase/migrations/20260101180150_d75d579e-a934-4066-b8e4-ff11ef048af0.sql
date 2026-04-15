-- Create announcements table
CREATE TABLE public.announcements (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  content text NOT NULL,
  image_url text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active announcements" ON public.announcements
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage announcements" ON public.announcements
  FOR ALL USING (is_admin(auth.uid()));

-- Create help_requests table
CREATE TABLE public.help_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name text NOT NULL,
  phone text NOT NULL,
  email text,
  subject text NOT NULL,
  message text NOT NULL,
  status text DEFAULT 'pending',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create help requests" ON public.help_requests
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view help requests" ON public.help_requests
  FOR SELECT USING (is_admin(auth.uid()));

CREATE POLICY "Admins can update help requests" ON public.help_requests
  FOR UPDATE USING (is_admin(auth.uid()));

-- Create problems table
CREATE TABLE public.problems (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name text NOT NULL,
  phone text NOT NULL,
  address text,
  category text NOT NULL,
  description text NOT NULL,
  image_url text,
  status text DEFAULT 'pending',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create problems" ON public.problems
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view problems" ON public.problems
  FOR SELECT USING (is_admin(auth.uid()));

CREATE POLICY "Admins can update problems" ON public.problems
  FOR UPDATE USING (is_admin(auth.uid()));

-- Create course_categories table
CREATE TABLE public.course_categories (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  icon text DEFAULT 'book',
  description text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.course_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view course categories" ON public.course_categories
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage course categories" ON public.course_categories
  FOR ALL USING (is_admin(auth.uid()));

-- Create courses table
CREATE TABLE public.courses (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id uuid REFERENCES public.course_categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  image_url text,
  duration text,
  lessons_count integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view courses" ON public.courses
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage courses" ON public.courses
  FOR ALL USING (is_admin(auth.uid()));

-- Create course_enrollments table
CREATE TABLE public.course_enrollments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text NOT NULL,
  email text,
  status text DEFAULT 'enrolled',
  progress integer DEFAULT 0,
  completed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can enroll" ON public.course_enrollments
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view enrollments" ON public.course_enrollments
  FOR SELECT USING (is_admin(auth.uid()));

CREATE POLICY "Admins can update enrollments" ON public.course_enrollments
  FOR UPDATE USING (is_admin(auth.uid()));

-- Create certificates table
CREATE TABLE public.certificates (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  enrollment_id uuid REFERENCES public.course_enrollments(id) ON DELETE CASCADE,
  certificate_number text NOT NULL UNIQUE,
  issued_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view certificates" ON public.certificates
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage certificates" ON public.certificates
  FOR ALL USING (is_admin(auth.uid()));

-- Create job_positions table
CREATE TABLE public.job_positions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  company text NOT NULL,
  description text,
  requirements text,
  salary text,
  location text,
  contact_phone text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.job_positions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view job positions" ON public.job_positions
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage job positions" ON public.job_positions
  FOR ALL USING (is_admin(auth.uid()));

-- Create masters table (ustalar)
CREATE TABLE public.masters (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name text NOT NULL,
  phone text NOT NULL,
  specialty text NOT NULL,
  experience text,
  description text,
  image_url text,
  is_verified boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.masters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view verified masters" ON public.masters
  FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can register as master" ON public.masters
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can manage masters" ON public.masters
  FOR ALL USING (is_admin(auth.uid()));

-- Create daily_jobs table
CREATE TABLE public.daily_jobs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  payment text,
  location text,
  contact_name text NOT NULL,
  contact_phone text NOT NULL,
  work_date date,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.daily_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view daily jobs" ON public.daily_jobs
  FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can post daily jobs" ON public.daily_jobs
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can manage daily jobs" ON public.daily_jobs
  FOR UPDATE USING (is_admin(auth.uid()));

-- Create master_services table
CREATE TABLE public.master_services (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  master_id uuid REFERENCES public.masters(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  price text,
  image_url text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.master_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view master services" ON public.master_services
  FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can add services" ON public.master_services
  FOR INSERT WITH CHECK (true);

-- Create donations table
CREATE TABLE public.donations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  donor_name text NOT NULL,
  amount numeric NOT NULL,
  message text,
  is_anonymous boolean DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view donations" ON public.donations
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage donations" ON public.donations
  FOR ALL USING (is_admin(auth.uid()));

-- Create needy_people table
CREATE TABLE public.needy_people (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category text NOT NULL,
  description text NOT NULL,
  needed_amount numeric,
  collected_amount numeric DEFAULT 0,
  status text DEFAULT 'active',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.needy_people ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view needy people" ON public.needy_people
  FOR SELECT USING (status = 'active');

CREATE POLICY "Admins can manage needy people" ON public.needy_people
  FOR ALL USING (is_admin(auth.uid()));

-- Create volunteer_events table
CREATE TABLE public.volunteer_events (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  event_date date,
  location text,
  volunteers_needed integer DEFAULT 0,
  image_url text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.volunteer_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view volunteer events" ON public.volunteer_events
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage volunteer events" ON public.volunteer_events
  FOR ALL USING (is_admin(auth.uid()));

-- Create volunteers table
CREATE TABLE public.volunteers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id uuid REFERENCES public.volunteer_events(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text NOT NULL,
  email text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can register as volunteer" ON public.volunteers
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view volunteers" ON public.volunteers
  FOR SELECT USING (is_admin(auth.uid()));

-- Create partners table
CREATE TABLE public.partners (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  logo_url text,
  website text,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view partners" ON public.partners
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage partners" ON public.partners
  FOR ALL USING (is_admin(auth.uid()));