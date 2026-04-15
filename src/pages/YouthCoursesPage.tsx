import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen, Clock, Users, Lock } from 'lucide-react';
import AIAssistantModal from '@/components/AIAssistantModal';

const YouthCoursesPage = () => {
  const navigate = useNavigate();
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: categories } = useQuery({
    queryKey: ['course-categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_categories')
        .select('*')
        .eq('is_active', true)
        .order('created_at');
      if (error) throw error;
      return data;
    }
  });

  const { data: courses } = useQuery({
    queryKey: ['courses', selectedCategory],
    queryFn: async () => {
      let query = supabase
        .from('courses')
        .select('*, course_categories(name)')
        .eq('is_active', true);
      
      if (selectedCategory) {
        query = query.eq('category_id', selectedCategory);
      }
      
      const { data, error } = await query.order('created_at');
      if (error) throw error;
      return data;
    }
  });

  const getCategoryIcon = (icon: string) => {
    const icons: Record<string, string> = {
      'code': '💻',
      'language': '🌍',
      'business': '📊',
      'design': '🎨',
      'book': '📚'
    };
    return icons[icon] || '📚';
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Orqaga
        </Button>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Bepul kurslar</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            IT, tillar, kasb-hunar va boshqa yo'nalishlarda bepul o'quv kurslari
          </p>
        </div>

        {/* Categories */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Kategoriyalar</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <Card 
              className={`cursor-pointer transition-all hover:shadow-lg ${!selectedCategory ? 'ring-2 ring-primary' : ''}`}
              onClick={() => setSelectedCategory(null)}
            >
              <CardContent className="flex flex-col items-center justify-center p-6">
                <span className="text-3xl mb-2">📚</span>
                <span className="font-medium text-center">Barchasi</span>
              </CardContent>
            </Card>
            {categories?.map((cat) => (
              <Card 
                key={cat.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${selectedCategory === cat.id ? 'ring-2 ring-primary' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <CardContent className="flex flex-col items-center justify-center p-6">
                  <span className="text-3xl mb-2">{getCategoryIcon(cat.icon || 'book')}</span>
                  <span className="font-medium text-center">{cat.name}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Courses */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Kurslar</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses?.map((course) => (
              <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-all">
                {course.image_url && (
                  <img src={course.image_url} alt={course.name} className="w-full h-48 object-cover" />
                )}
                <CardHeader>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs">
                      {(course as any).course_categories?.name}
                    </span>
                  </div>
                  <CardTitle className="text-xl">{course.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      {course.lessons_count} dars
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {course.duration}
                    </span>
                  </div>
                  <Button className="w-full" onClick={() => navigate(`/kurs/${course.id}`)}>
                    Ro'yxatdan o'tish
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* 90 Day Plan - Coming Soon */}
        <Card className="mb-12 bg-gradient-to-r from-primary/10 to-secondary/10 border-2 border-dashed">
          <CardContent className="flex flex-col md:flex-row items-center justify-between p-8">
            <div>
              <h3 className="text-2xl font-bold mb-2">90 kunlik reja</h3>
              <p className="text-muted-foreground">Individual skill-rejalar va o'sish yo'lxaritasi</p>
            </div>
            <div className="flex items-center gap-2 mt-4 md:mt-0">
              <Lock className="w-5 h-5 text-muted-foreground" />
              <span className="text-lg font-semibold text-muted-foreground">Tez kunda...</span>
            </div>
          </CardContent>
        </Card>

        {/* Mentorship with AI */}
        <Card className="mb-12 bg-gradient-to-r from-info/10 to-primary/10">
          <CardContent className="flex flex-col md:flex-row items-center justify-between p-8">
            <div>
              <h3 className="text-2xl font-bold mb-2">AI Mentor</h3>
              <p className="text-muted-foreground">Sun'iy intellekt bilan maslahat oling va karyerangizni rejalashtiring</p>
            </div>
            <Button size="lg" onClick={() => setIsAIOpen(true)}>
              Mentorga murojaat qilish
            </Button>
          </CardContent>
        </Card>

        {/* Certificates Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Sertifikatlar</h2>
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">🏆</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Kurslarni tugatib sertifikat oling!</h3>
              <p className="text-muted-foreground">
                Kurslarni muvaffaqiyatli tugatganingizda rasmiy sertifikat olasiz. Bu sizning rezyumengizda muhim qo'shimcha bo'ladi.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
      
      <AIAssistantModal 
        isOpen={isAIOpen} 
        onClose={() => setIsAIOpen(false)} 
        initialContext="Salom! Men AI Mentor. Sizga kasb tanlash, kurs tanlash va karyera masalalarida yordam beraman. Qanday savol bor?"
      />
    </div>
  );
};

export default YouthCoursesPage;
