-- Kurs darslari uchun jadval
CREATE TABLE public.course_lessons (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    video_url TEXT, -- YouTube link
    order_number INTEGER NOT NULL DEFAULT 0,
    duration_minutes INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Dars testlari uchun jadval
CREATE TABLE public.lesson_tests (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    options JSONB NOT NULL, -- ["A variant", "B variant", "C variant", "D variant"]
    correct_answer INTEGER NOT NULL, -- 0, 1, 2, 3 (index)
    order_number INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Foydalanuvchi dars progressi
CREATE TABLE public.user_lesson_progress (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE CASCADE,
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, lesson_id)
);

-- Foydalanuvchi test natijalari
CREATE TABLE public.user_test_results (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE CASCADE,
    score INTEGER NOT NULL DEFAULT 0,
    total_questions INTEGER NOT NULL DEFAULT 0,
    passed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, lesson_id)
);

-- RLS yoqish
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_test_results ENABLE ROW LEVEL SECURITY;

-- course_lessons policies
CREATE POLICY "Anyone can view active lessons"
ON public.course_lessons FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can manage lessons"
ON public.course_lessons FOR ALL
USING (is_admin(auth.uid()));

-- lesson_tests policies
CREATE POLICY "Anyone can view tests"
ON public.lesson_tests FOR SELECT
USING (true);

CREATE POLICY "Admins can manage tests"
ON public.lesson_tests FOR ALL
USING (is_admin(auth.uid()));

-- user_lesson_progress policies
CREATE POLICY "Users can view own progress"
ON public.user_lesson_progress FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress"
ON public.user_lesson_progress FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress"
ON public.user_lesson_progress FOR UPDATE
USING (auth.uid() = user_id);

-- user_test_results policies
CREATE POLICY "Users can view own results"
ON public.user_test_results FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own results"
ON public.user_test_results FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own results"
ON public.user_test_results FOR UPDATE
USING (auth.uid() = user_id);

-- Admins can view all progress and results
CREATE POLICY "Admins can view all progress"
ON public.user_lesson_progress FOR SELECT
USING (is_admin(auth.uid()));

CREATE POLICY "Admins can view all results"
ON public.user_test_results FOR SELECT
USING (is_admin(auth.uid()));