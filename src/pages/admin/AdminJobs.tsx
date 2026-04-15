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
import { Plus, Trash2, Edit, Briefcase, Wrench, Clock, CheckCircle } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

const AdminJobs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isJobOpen, setIsJobOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<string | null>(null);
  
  const [jobForm, setJobForm] = useState({
    title: '', company: '', description: '', requirements: '', 
    salary: '', location: '', contact_phone: '', is_active: true
  });

  const { data: jobs } = useQuery({
    queryKey: ['admin-jobs'],
    queryFn: async () => {
      const { data, error } = await supabase.from('job_positions').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: masters } = useQuery({
    queryKey: ['admin-masters'],
    queryFn: async () => {
      const { data, error } = await supabase.from('masters').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: dailyJobs } = useQuery({
    queryKey: ['admin-daily-jobs'],
    queryFn: async () => {
      const { data, error } = await supabase.from('daily_jobs').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const saveJobMutation = useMutation({
    mutationFn: async (data: typeof jobForm) => {
      if (editingJob) {
        const { error } = await supabase.from('job_positions').update(data).eq('id', editingJob);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('job_positions').insert(data);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-jobs'] });
      toast({ title: "Saqlandi" });
      setJobForm({ title: '', company: '', description: '', requirements: '', salary: '', location: '', contact_phone: '', is_active: true });
      setEditingJob(null);
      setIsJobOpen(false);
    }
  });

  const deleteJob = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('job_positions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-jobs'] });
      toast({ title: "O'chirildi" });
    }
  });

  const verifyMaster = useMutation({
    mutationFn: async ({ id, verified }: { id: string; verified: boolean }) => {
      const { error } = await supabase.from('masters').update({ is_verified: verified }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-masters'] });
      toast({ title: "Yangilandi" });
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Briefcase className="w-8 h-8 text-primary" />
        <h1 className="text-2xl font-bold">Bandlik markazi</h1>
      </div>

      <Tabs defaultValue="jobs">
        <TabsList>
          <TabsTrigger value="jobs">Ish o'rinlari</TabsTrigger>
          <TabsTrigger value="masters">Ustalar</TabsTrigger>
          <TabsTrigger value="daily">Kunlik ishlar</TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isJobOpen} onOpenChange={setIsJobOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" />Yangi ish</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ish o'rni</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  <Input placeholder="Lavozim" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} />
                  <Input placeholder="Kompaniya" value={jobForm.company} onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })} />
                  <Textarea placeholder="Tavsif" value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} />
                  <Textarea placeholder="Talablar" value={jobForm.requirements} onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })} />
                  <Input placeholder="Maosh" value={jobForm.salary} onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })} />
                  <Input placeholder="Manzil" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} />
                  <Input placeholder="Telefon" value={jobForm.contact_phone} onChange={(e) => setJobForm({ ...jobForm, contact_phone: e.target.value })} />
                  <Button className="w-full" onClick={() => saveJobMutation.mutate(jobForm)}>Saqlash</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {jobs?.map((job) => (
              <Card key={job.id}>
                <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{job.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">{job.company} • {job.location}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => {
                      setJobForm({
                        title: job.title, company: job.company, description: job.description || '',
                        requirements: job.requirements || '', salary: job.salary || '', 
                        location: job.location || '', contact_phone: job.contact_phone || '', is_active: job.is_active ?? true
                      });
                      setEditingJob(job.id);
                      setIsJobOpen(true);
                    }}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteJob.mutate(job.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{job.salary}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="masters" className="space-y-4">
          <div className="grid gap-4">
            {masters?.map((master) => (
              <Card key={master.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Wrench className="w-5 h-5 text-primary" />
                    <div>
                      <CardTitle className="text-lg">{master.full_name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{master.specialty} • {master.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={master.is_verified ?? false}
                        onCheckedChange={(checked) => verifyMaster.mutate({ id: master.id, verified: checked })}
                      />
                      <span className="text-sm">{master.is_verified ? 'Tasdiqlangan' : 'Tasdiqlanmagan'}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{master.experience} tajriba</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="daily" className="space-y-4">
          <div className="grid gap-4">
            {dailyJobs?.map((job) => (
              <Card key={job.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-primary" />
                    <div>
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{job.contact_name} • {job.contact_phone}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${job.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {job.is_active ? 'Faol' : 'Yakunlangan'}
                  </span>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{job.description}</p>
                  <p className="text-sm font-medium mt-2">{job.payment}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminJobs;
