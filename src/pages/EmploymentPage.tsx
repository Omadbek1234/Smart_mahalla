import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ArrowLeft, Briefcase, Wrench, Clock, Plus, Phone, MapPin, Banknote } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const EmploymentPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isMasterOpen, setIsMasterOpen] = useState(false);
  const [isDailyJobOpen, setIsDailyJobOpen] = useState(false);
  const [isServiceOpen, setIsServiceOpen] = useState(false);
  
  const [masterForm, setMasterForm] = useState({ full_name: '', phone: '', specialty: '', experience: '', description: '' });
  const [dailyJobForm, setDailyJobForm] = useState({ title: '', description: '', payment: '', location: '', contact_name: '', contact_phone: '' });
  const [serviceForm, setServiceForm] = useState({ title: '', description: '', price: '', master_id: '' });

  const { data: jobs } = useQuery({
    queryKey: ['job-positions'],
    queryFn: async () => {
      const { data, error } = await supabase.from('job_positions').select('*').eq('is_active', true).order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: masters } = useQuery({
    queryKey: ['masters'],
    queryFn: async () => {
      const { data, error } = await supabase.from('masters').select('*').eq('is_active', true).order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: dailyJobs } = useQuery({
    queryKey: ['daily-jobs'],
    queryFn: async () => {
      const { data, error } = await supabase.from('daily_jobs').select('*').eq('is_active', true).order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: services } = useQuery({
    queryKey: ['master-services'],
    queryFn: async () => {
      const { data, error } = await supabase.from('master_services').select('*, masters(full_name, phone)').eq('is_active', true).order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const registerMaster = useMutation({
    mutationFn: async (data: typeof masterForm) => {
      const { error } = await supabase.from('masters').insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['masters'] });
      toast({ title: "Ro'yxatdan o'tdingiz! Admin tasdiqlashini kuting." });
      setMasterForm({ full_name: '', phone: '', specialty: '', experience: '', description: '' });
      setIsMasterOpen(false);
    },
    onError: () => toast({ title: "Xatolik yuz berdi", variant: "destructive" })
  });

  const postDailyJob = useMutation({
    mutationFn: async (data: typeof dailyJobForm) => {
      const { error } = await supabase.from('daily_jobs').insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-jobs'] });
      toast({ title: "Ish e'loni joylandi!" });
      setDailyJobForm({ title: '', description: '', payment: '', location: '', contact_name: '', contact_phone: '' });
      setIsDailyJobOpen(false);
    },
    onError: () => toast({ title: "Xatolik yuz berdi", variant: "destructive" })
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Orqaga
        </Button>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Bandlik markazi</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ish topish, usta topish va kunlik mehnat imkoniyatlari
          </p>
        </div>

        <Tabs defaultValue="jobs" className="mb-12">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="jobs">Ish o'rinlari</TabsTrigger>
            <TabsTrigger value="masters">Ustalar</TabsTrigger>
            <TabsTrigger value="daily">Kunlik ish</TabsTrigger>
            <TabsTrigger value="services">Xizmatlar</TabsTrigger>
          </TabsList>

          <TabsContent value="jobs">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs?.map((job) => (
                <Card key={job.id} className="hover:shadow-lg transition-all">
                  <CardHeader>
                    <CardTitle className="text-xl">{job.title}</CardTitle>
                    <p className="text-primary font-medium">{job.company}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4 line-clamp-3">{job.description}</p>
                    <div className="space-y-2 text-sm">
                      {job.salary && (
                        <div className="flex items-center gap-2">
                          <Banknote className="w-4 h-4 text-green-600" />
                          <span>{job.salary}</span>
                        </div>
                      )}
                      {job.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span>{job.location}</span>
                        </div>
                      )}
                      {job.contact_phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <span>{job.contact_phone}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="masters">
            <div className="flex justify-end mb-6">
              <Dialog open={isMasterOpen} onOpenChange={setIsMasterOpen}>
                <DialogTrigger asChild>
                  <Button><Plus className="w-4 h-4 mr-2" />O'zimni qo'shish</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Usta sifatida ro'yxatdan o'tish</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input placeholder="To'liq ismingiz" value={masterForm.full_name} onChange={(e) => setMasterForm({ ...masterForm, full_name: e.target.value })} />
                    <Input placeholder="Telefon raqam" value={masterForm.phone} onChange={(e) => setMasterForm({ ...masterForm, phone: e.target.value })} />
                    <Input placeholder="Mutaxassislik (masalan: Elektrik, Santexnik)" value={masterForm.specialty} onChange={(e) => setMasterForm({ ...masterForm, specialty: e.target.value })} />
                    <Input placeholder="Tajriba (masalan: 5 yil)" value={masterForm.experience} onChange={(e) => setMasterForm({ ...masterForm, experience: e.target.value })} />
                    <Textarea placeholder="O'zingiz haqingizda" value={masterForm.description} onChange={(e) => setMasterForm({ ...masterForm, description: e.target.value })} />
                    <Button className="w-full" onClick={() => registerMaster.mutate(masterForm)}>Ro'yxatdan o'tish</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {masters?.map((master) => (
                <Card key={master.id} className="hover:shadow-lg transition-all">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <Wrench className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{master.full_name}</CardTitle>
                        <p className="text-primary">{master.specialty}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{master.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{master.experience} tajriba</span>
                      <a href={`tel:${master.phone}`} className="text-primary font-medium">{master.phone}</a>
                    </div>
                    {master.is_verified && (
                      <span className="inline-block mt-2 px-2 py-1 bg-green-100 text-green-700 text-xs rounded">Tasdiqlangan</span>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="daily">
            <div className="flex justify-end mb-6">
              <Dialog open={isDailyJobOpen} onOpenChange={setIsDailyJobOpen}>
                <DialogTrigger asChild>
                  <Button><Plus className="w-4 h-4 mr-2" />Ish e'lon qilish</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Kunlik ish e'lon qilish</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input placeholder="Ish nomi" value={dailyJobForm.title} onChange={(e) => setDailyJobForm({ ...dailyJobForm, title: e.target.value })} />
                    <Textarea placeholder="Tavsif" value={dailyJobForm.description} onChange={(e) => setDailyJobForm({ ...dailyJobForm, description: e.target.value })} />
                    <Input placeholder="To'lov (masalan: 100,000 so'm)" value={dailyJobForm.payment} onChange={(e) => setDailyJobForm({ ...dailyJobForm, payment: e.target.value })} />
                    <Input placeholder="Manzil" value={dailyJobForm.location} onChange={(e) => setDailyJobForm({ ...dailyJobForm, location: e.target.value })} />
                    <Input placeholder="Aloqa uchun ism" value={dailyJobForm.contact_name} onChange={(e) => setDailyJobForm({ ...dailyJobForm, contact_name: e.target.value })} />
                    <Input placeholder="Telefon" value={dailyJobForm.contact_phone} onChange={(e) => setDailyJobForm({ ...dailyJobForm, contact_phone: e.target.value })} />
                    <Button className="w-full" onClick={() => postDailyJob.mutate(dailyJobForm)}>E'lon qilish</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dailyJobs?.map((job) => (
                <Card key={job.id} className="hover:shadow-lg transition-all">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                        <Clock className="w-5 h-5 text-accent" />
                      </div>
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{job.description}</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Banknote className="w-4 h-4 text-green-600" />
                        <span className="font-medium">{job.payment}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{job.contact_name}: {job.contact_phone}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="services">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services?.map((service) => (
                <Card key={service.id} className="hover:shadow-lg transition-all">
                  <CardHeader>
                    <CardTitle className="text-lg">{service.title}</CardTitle>
                    <p className="text-primary">{(service as any).masters?.full_name}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{service.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-lg">{service.price}</span>
                      <a href={`tel:${(service as any).masters?.phone}`} className="text-primary">
                        <Phone className="w-5 h-5" />
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
};

export default EmploymentPage;
