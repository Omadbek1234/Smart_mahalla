import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Edit, GraduationCap, BookOpen } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const AdminCourses = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isCourseOpen, setIsCourseOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCourse, setEditingCourse] = useState<string | null>(null);
  
  const [categoryForm, setCategoryForm] = useState({ name: '', icon: 'book', description: '' });
  const [courseForm, setCourseForm] = useState({
    category_id: '',
    name: '',
    description: '',
    image_url: '',
    duration: '',
    lessons_count: 0
  });

  const { data: categories } = useQuery({
    queryKey: ['admin-course-categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_categories')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: courses } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*, course_categories(name)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const saveCategoryMutation = useMutation({
    mutationFn: async (data: typeof categoryForm) => {
      if (editingCategory) {
        const { error } = await supabase.from('course_categories').update(data).eq('id', editingCategory);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('course_categories').insert(data);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-course-categories'] });
      toast({ title: "Saqlandi" });
      setCategoryForm({ name: '', icon: 'book', description: '' });
      setEditingCategory(null);
      setIsCategoryOpen(false);
    }
  });

  const saveCourseMutation = useMutation({
    mutationFn: async (data: typeof courseForm) => {
      if (editingCourse) {
        const { error } = await supabase.from('courses').update(data).eq('id', editingCourse);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('courses').insert(data);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      toast({ title: "Saqlandi" });
      setCourseForm({ category_id: '', name: '', description: '', image_url: '', duration: '', lessons_count: 0 });
      setEditingCourse(null);
      setIsCourseOpen(false);
    }
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('course_categories').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-course-categories'] });
      toast({ title: "O'chirildi" });
    }
  });

  const deleteCourse = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('courses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      toast({ title: "O'chirildi" });
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <GraduationCap className="w-8 h-8 text-primary" />
        <h1 className="text-2xl font-bold">Kurslar boshqaruvi</h1>
      </div>

      <Tabs defaultValue="categories">
        <TabsList>
          <TabsTrigger value="categories">Kategoriyalar</TabsTrigger>
          <TabsTrigger value="courses">Kurslar</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isCategoryOpen} onOpenChange={setIsCategoryOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" />Yangi kategoriya</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Kategoriya</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Nomi (masalan: IT, Til)"
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  />
                  <Textarea
                    placeholder="Tavsif"
                    value={categoryForm.description}
                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  />
                  <Button className="w-full" onClick={() => saveCategoryMutation.mutate(categoryForm)}>
                    Saqlash
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {categories?.map((cat) => (
              <Card key={cat.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">{cat.name}</CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => {
                      setCategoryForm({ name: cat.name, icon: cat.icon || 'book', description: cat.description || '' });
                      setEditingCategory(cat.id);
                      setIsCategoryOpen(true);
                    }}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteCategory.mutate(cat.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{cat.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="courses" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isCourseOpen} onOpenChange={setIsCourseOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" />Yangi kurs</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Kurs</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Select
                    value={courseForm.category_id}
                    onValueChange={(v) => setCourseForm({ ...courseForm, category_id: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Kategoriya tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Kurs nomi"
                    value={courseForm.name}
                    onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  />
                  <Textarea
                    placeholder="Tavsif"
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  />
                  <Input
                    placeholder="Davomiyligi (masalan: 3 oy)"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Darslar soni"
                    value={courseForm.lessons_count}
                    onChange={(e) => setCourseForm({ ...courseForm, lessons_count: parseInt(e.target.value) || 0 })}
                  />
                  <Button className="w-full" onClick={() => saveCourseMutation.mutate(courseForm)}>
                    Saqlash
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses?.map((course) => (
              <Card key={course.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{course.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{(course as any).course_categories?.name}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => {
                      setCourseForm({
                        category_id: course.category_id || '',
                        name: course.name,
                        description: course.description || '',
                        image_url: course.image_url || '',
                        duration: course.duration || '',
                        lessons_count: course.lessons_count || 0
                      });
                      setEditingCourse(course.id);
                      setIsCourseOpen(true);
                    }}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteCourse.mutate(course.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span><BookOpen className="w-4 h-4 inline mr-1" />{course.lessons_count} dars</span>
                    <span>{course.duration}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminCourses;
