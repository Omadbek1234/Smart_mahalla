import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Phone, LogOut, BookOpen, Award, ArrowLeft, Loader2, Edit2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
}

interface CourseEnrollment {
  id: string;
  course_id: string;
  progress: number;
  status: string;
  course: {
    name: string;
    image_url: string | null;
    lessons_count: number | null;
  };
}

const ProfilePage: React.FC = () => {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchEnrollments();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (!error && data) {
      setProfile(data);
      setEditName(data.full_name || '');
    }
    setIsLoadingData(false);
  };

  const fetchEnrollments = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('course_enrollments')
      .select(`
        id,
        course_id,
        progress,
        status,
        courses (
          name,
          image_url,
          lessons_count
        )
      `)
      .eq('phone', user.email || '');

    if (!error && data) {
      const formattedEnrollments = data.map((item: any) => ({
        id: item.id,
        course_id: item.course_id,
        progress: item.progress || 0,
        status: item.status,
        course: item.courses
      }));
      setEnrollments(formattedEnrollments);
    }
  };

  const handleUpdateName = async () => {
    if (!user || !editName.trim()) return;

    const { error } = await supabase
      .from('profiles')
      .update({ full_name: editName.trim() })
      .eq('id', user.id);

    if (error) {
      toast({
        title: "Xatolik",
        description: "Ismni yangilashda xatolik yuz berdi",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Muvaffaqiyat",
      description: "Ism yangilandi",
    });
    setProfile(prev => prev ? { ...prev, full_name: editName.trim() } : null);
    setIsEditing(false);
  };

  const handleLogout = async () => {
    await signOut();
    toast({
      title: "Chiqish",
      description: "Tizimdan chiqdingiz",
    });
    navigate('/');
  };

  if (loading || isLoadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 sm:py-8">
        {/* Back button */}
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Bosh sahifa</span>
        </Link>

        <div className="max-w-4xl mx-auto">
          {/* Profile Card */}
          <div className="bg-card rounded-xl border border-border p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-8 w-48"
                      />
                      <button onClick={handleUpdateName} className="text-secondary hover:text-secondary/80">
                        <Check className="w-5 h-5" />
                      </button>
                      <button onClick={() => setIsEditing(false)} className="text-muted-foreground hover:text-foreground">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h1 className="text-xl sm:text-2xl font-bold">
                        {profile?.full_name || 'Foydalanuvchi'}
                      </h1>
                      <button onClick={() => setIsEditing(true)} className="text-muted-foreground hover:text-foreground">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
                
                <div className="flex items-center gap-1 text-muted-foreground text-sm">
                  <Mail className="w-4 h-4" />
                  <span>{user.email}</span>
                </div>
              </div>

              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-1" />
                Chiqish
              </Button>
            </div>
          </div>

          {/* Enrolled Courses */}
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Mening kurslarim</h2>
            </div>

            {enrollments.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-medium mb-1">Kurslar topilmadi</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Siz hali hech qanday kursga yozilmagansiz
                </p>
                <Button asChild size="sm">
                  <Link to="/yoshlar-kurslari">Kurslarni ko'rish</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {enrollments.map((enrollment) => (
                  <div 
                    key={enrollment.id}
                    className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg"
                  >
                    <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden shrink-0">
                      {enrollment.course?.image_url ? (
                        <img 
                          src={enrollment.course.image_url} 
                          alt={enrollment.course?.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium line-clamp-1">{enrollment.course?.name}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        <Progress value={enrollment.progress} className="h-2 flex-1" />
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {enrollment.progress}%
                        </span>
                      </div>
                    </div>

                    {enrollment.status === 'completed' && (
                      <div className="flex items-center gap-1 text-secondary text-sm">
                        <Award className="w-4 h-4" />
                        <span>Yakunlandi</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProfilePage;
