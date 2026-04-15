import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Play, CheckCircle, Clock, BookOpen, Award, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

interface Course {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  duration: string | null;
  lessons_count: number | null;
}

interface Lesson {
  id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  order_number: number;
  duration_minutes: number;
}

interface Test {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  order_number: number;
}

const CourseDetailPage: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [tests, setTests] = useState<Test[]>([]);
  const [isTestOpen, setIsTestOpen] = useState(false);
  const [currentTestIndex, setCurrentTestIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [testCompleted, setTestCompleted] = useState(false);
  const [testScore, setTestScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (courseId) {
      fetchCourse();
      fetchLessons();
    }
  }, [courseId]);

  useEffect(() => {
    if (user && courseId) {
      fetchProgress();
    }
  }, [user, courseId]);

  const fetchCourse = async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .maybeSingle();

    if (!error && data) {
      setCourse(data);
    }
    setIsLoading(false);
  };

  const fetchLessons = async () => {
    const { data, error } = await supabase
      .from('course_lessons')
      .select('*')
      .eq('course_id', courseId)
      .eq('is_active', true)
      .order('order_number');

    if (!error && data) {
      setLessons(data);
    }
  };

  const fetchProgress = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('user_lesson_progress')
      .select('lesson_id')
      .eq('user_id', user.id)
      .eq('is_completed', true);

    if (!error && data) {
      setCompletedLessons(new Set(data.map(p => p.lesson_id)));
    }
  };

  const handleOpenLesson = async (lesson: Lesson) => {
    if (!user) {
      toast({
        title: "Tizimga kiring",
        description: "Darslarni ko'rish uchun tizimga kiring",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }

    setSelectedLesson(lesson);
    
    // Fetch tests for this lesson
    const { data } = await supabase
      .from('lesson_tests')
      .select('*')
      .eq('lesson_id', lesson.id)
      .order('order_number');

    if (data) {
      setTests(data.map(t => ({
        ...t,
        options: t.options as string[]
      })));
    }
  };

  const handleCloseLesson = () => {
    setSelectedLesson(null);
    setTests([]);
    setIsTestOpen(false);
    setCurrentTestIndex(0);
    setSelectedAnswers([]);
    setTestCompleted(false);
  };

  const handleMarkComplete = async () => {
    if (!user || !selectedLesson) return;

    const { error } = await supabase
      .from('user_lesson_progress')
      .upsert({
        user_id: user.id,
        lesson_id: selectedLesson.id,
        is_completed: true,
        completed_at: new Date().toISOString()
      });

    if (!error) {
      setCompletedLessons(prev => new Set([...prev, selectedLesson.id]));
      toast({
        title: "Muvaffaqiyat",
        description: "Dars yakunlandi!",
      });
    }
  };

  const handleStartTest = () => {
    setIsTestOpen(true);
    setCurrentTestIndex(0);
    setSelectedAnswers([]);
    setTestCompleted(false);
  };

  const handleSelectAnswer = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentTestIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentTestIndex < tests.length - 1) {
      setCurrentTestIndex(prev => prev + 1);
    } else {
      // Calculate score
      let correct = 0;
      tests.forEach((test, idx) => {
        if (selectedAnswers[idx] === test.correct_answer) {
          correct++;
        }
      });
      setTestScore(correct);
      setTestCompleted(true);

      // Save test result
      if (user && selectedLesson) {
        supabase
          .from('user_test_results')
          .upsert({
            user_id: user.id,
            lesson_id: selectedLesson.id,
            score: correct,
            total_questions: tests.length,
            passed: correct >= Math.ceil(tests.length * 0.7)
          })
          .then();
      }
    }
  };

  const getVideoEmbedUrl = (url: string | null) => {
    if (!url) return null;
    
    // YouTube URL parsing
    const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/);
    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }
    return url;
  };

  const progress = lessons.length > 0 
    ? Math.round((completedLessons.size / lessons.length) * 100) 
    : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Kurs topilmadi</h1>
          <Button asChild>
            <Link to="/yoshlar-kurslari">Kurslar ro'yxatiga qaytish</Link>
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 sm:py-8">
        {/* Back button */}
        <Link 
          to="/yoshlar-kurslari" 
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Kurslar</span>
        </Link>

        <div className="max-w-4xl mx-auto">
          {/* Course Header */}
          <div className="bg-card rounded-xl border border-border overflow-hidden mb-6">
            {course.image_url && (
              <div className="aspect-video bg-muted">
                <img 
                  src={course.image_url} 
                  alt={course.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-6">
              <h1 className="text-2xl font-bold mb-2">{course.name}</h1>
              <p className="text-muted-foreground mb-4">{course.description}</p>
              
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  <span>{lessons.length} ta dars</span>
                </div>
                {course.duration && (
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{course.duration}</span>
                  </div>
                )}
              </div>

              {user && (
                <div className="flex items-center gap-3">
                  <Progress value={progress} className="flex-1" />
                  <span className="text-sm font-medium">{progress}%</span>
                  {progress === 100 && (
                    <Award className="w-5 h-5 text-secondary" />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Lessons List */}
          <div className="bg-card rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold mb-4">Darslar</h2>
            
            <div className="space-y-3">
              {lessons.map((lesson, index) => {
                const isCompleted = completedLessons.has(lesson.id);
                const isLocked = !user && index > 0;

                return (
                  <button
                    key={lesson.id}
                    onClick={() => !isLocked && handleOpenLesson(lesson)}
                    disabled={isLocked}
                    className={`w-full flex items-center gap-4 p-4 rounded-lg border transition-colors text-left ${
                      isLocked 
                        ? 'bg-muted/50 border-border cursor-not-allowed opacity-60'
                        : 'bg-background border-border hover:border-primary/50 hover:bg-muted/30'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      isCompleted 
                        ? 'bg-secondary text-secondary-foreground'
                        : isLocked
                          ? 'bg-muted text-muted-foreground'
                          : 'bg-primary/10 text-primary'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : isLocked ? (
                        <Lock className="w-5 h-5" />
                      ) : (
                        <Play className="w-5 h-5" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium">{lesson.title}</h3>
                      {lesson.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {lesson.description}
                        </p>
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {lesson.duration_minutes} daqiqa
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Lesson Modal */}
      <Dialog open={!!selectedLesson} onOpenChange={() => handleCloseLesson()}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedLesson && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedLesson.title}</DialogTitle>
              </DialogHeader>

              {!isTestOpen ? (
                <div className="space-y-4">
                  {/* Video */}
                  {selectedLesson.video_url && (
                    <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                      <iframe
                        src={getVideoEmbedUrl(selectedLesson.video_url) || ''}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                  {/* Description */}
                  {selectedLesson.description && (
                    <p className="text-muted-foreground">{selectedLesson.description}</p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3">
                    {tests.length > 0 && (
                      <Button onClick={handleStartTest}>
                        Test yechish
                      </Button>
                    )}
                    {!completedLessons.has(selectedLesson.id) && (
                      <Button variant="outline" onClick={handleMarkComplete}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Yakunlash
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {!testCompleted ? (
                    <>
                      {/* Progress */}
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                          Savol {currentTestIndex + 1}/{tests.length}
                        </span>
                        <Progress 
                          value={((currentTestIndex + 1) / tests.length) * 100} 
                          className="flex-1"
                        />
                      </div>

                      {/* Question */}
                      <div>
                        <h3 className="text-lg font-medium mb-4">
                          {tests[currentTestIndex]?.question}
                        </h3>

                        <div className="space-y-2">
                          {tests[currentTestIndex]?.options.map((option, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSelectAnswer(idx)}
                              className={`w-full text-left p-4 rounded-lg border transition-colors ${
                                selectedAnswers[currentTestIndex] === idx
                                  ? 'border-primary bg-primary/10'
                                  : 'border-border hover:border-primary/50'
                              }`}
                            >
                              <span className="font-medium mr-2">
                                {String.fromCharCode(65 + idx)}.
                              </span>
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Next button */}
                      <Button 
                        onClick={handleNextQuestion}
                        disabled={selectedAnswers[currentTestIndex] === undefined}
                        className="w-full"
                      >
                        {currentTestIndex < tests.length - 1 ? 'Keyingi savol' : 'Yakunlash'}
                      </Button>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
                        testScore >= Math.ceil(tests.length * 0.7)
                          ? 'bg-secondary/10'
                          : 'bg-destructive/10'
                      }`}>
                        {testScore >= Math.ceil(tests.length * 0.7) ? (
                          <Award className="w-10 h-10 text-secondary" />
                        ) : (
                          <span className="text-3xl">😔</span>
                        )}
                      </div>
                      
                      <h3 className="text-xl font-bold mb-2">
                        {testScore >= Math.ceil(tests.length * 0.7) 
                          ? 'Tabriklaymiz!' 
                          : 'Qayta urinib ko\'ring'
                        }
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        Siz {tests.length} ta savoldan {testScore} tasiga to'g'ri javob berdingiz
                      </p>

                      <div className="flex gap-3 justify-center">
                        <Button variant="outline" onClick={() => setIsTestOpen(false)}>
                          Darsga qaytish
                        </Button>
                        {testScore < Math.ceil(tests.length * 0.7) && (
                          <Button onClick={handleStartTest}>
                            Qayta yechish
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default CourseDetailPage;
