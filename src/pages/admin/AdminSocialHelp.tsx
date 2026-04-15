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
import { Plus, Trash2, Edit, Heart, Gift, Users, Calendar, Handshake } from 'lucide-react';

const AdminSocialHelp = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const [isEventOpen, setIsEventOpen] = useState(false);
  const [isPartnerOpen, setIsPartnerOpen] = useState(false);
  
  const [donationForm, setDonationForm] = useState({ donor_name: '', amount: 0, message: '', is_anonymous: false });
  const [eventForm, setEventForm] = useState({ title: '', description: '', event_date: '', location: '', volunteers_needed: 0 });
  const [partnerForm, setPartnerForm] = useState({ name: '', logo_url: '', website: '', description: '' });

  const { data: donations } = useQuery({
    queryKey: ['admin-donations'],
    queryFn: async () => {
      const { data, error } = await supabase.from('donations').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: events } = useQuery({
    queryKey: ['admin-volunteer-events'],
    queryFn: async () => {
      const { data, error } = await supabase.from('volunteer_events').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: volunteers } = useQuery({
    queryKey: ['admin-volunteers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('volunteers').select('*, volunteer_events(title)').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: partners } = useQuery({
    queryKey: ['admin-partners'],
    queryFn: async () => {
      const { data, error } = await supabase.from('partners').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const totalDonations = donations?.reduce((sum, d) => sum + Number(d.amount), 0) || 0;

  const saveDonation = useMutation({
    mutationFn: async (data: typeof donationForm) => {
      const { error } = await supabase.from('donations').insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-donations'] });
      toast({ title: "Saqlandi" });
      setDonationForm({ donor_name: '', amount: 0, message: '', is_anonymous: false });
      setIsDonationOpen(false);
    }
  });

  const saveEvent = useMutation({
    mutationFn: async (data: typeof eventForm) => {
      const { error } = await supabase.from('volunteer_events').insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-volunteer-events'] });
      toast({ title: "Saqlandi" });
      setEventForm({ title: '', description: '', event_date: '', location: '', volunteers_needed: 0 });
      setIsEventOpen(false);
    }
  });

  const savePartner = useMutation({
    mutationFn: async (data: typeof partnerForm) => {
      const { error } = await supabase.from('partners').insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-partners'] });
      toast({ title: "Saqlandi" });
      setPartnerForm({ name: '', logo_url: '', website: '', description: '' });
      setIsPartnerOpen(false);
    }
  });

  const deletePartner = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('partners').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-partners'] });
      toast({ title: "O'chirildi" });
    }
  });

  const deleteEvent = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('volunteer_events').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-volunteer-events'] });
      toast({ title: "O'chirildi" });
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Heart className="w-8 h-8 text-destructive" />
        <h1 className="text-2xl font-bold">Ijtimoiy yordam</h1>
      </div>

      <Tabs defaultValue="donations">
        <TabsList>
          <TabsTrigger value="donations">Ehsonlar</TabsTrigger>
          <TabsTrigger value="events">Hashar / Ko'ngillilar</TabsTrigger>
          <TabsTrigger value="volunteers">Ro'yxatdan o'tganlar</TabsTrigger>
          <TabsTrigger value="partners">Hamkorlar</TabsTrigger>
        </TabsList>

        <TabsContent value="donations" className="space-y-4">
          <Card className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
            <CardHeader>
              <CardTitle className="text-lg">Jami yig'ilgan mablag'</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">{totalDonations.toLocaleString()} so'm</p>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Dialog open={isDonationOpen} onOpenChange={setIsDonationOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" />Ehson qo'shish</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Yangi ehson</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input placeholder="Homiy ismi" value={donationForm.donor_name} onChange={(e) => setDonationForm({ ...donationForm, donor_name: e.target.value })} />
                  <Input type="number" placeholder="Miqdor" value={donationForm.amount} onChange={(e) => setDonationForm({ ...donationForm, amount: Number(e.target.value) })} />
                  <Textarea placeholder="Xabar (ixtiyoriy)" value={donationForm.message} onChange={(e) => setDonationForm({ ...donationForm, message: e.target.value })} />
                  <Button className="w-full" onClick={() => saveDonation.mutate(donationForm)}>Saqlash</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {donations?.map((d) => (
              <Card key={d.id}>
                <CardHeader className="flex flex-row items-center justify-between py-4">
                  <div className="flex items-center gap-3">
                    <Gift className="w-5 h-5 text-green-600" />
                    <div>
                      <CardTitle className="text-base">{d.is_anonymous ? 'Anonim' : d.donor_name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{new Date(d.created_at).toLocaleDateString('uz-UZ')}</p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-green-600">{Number(d.amount).toLocaleString()} so'm</p>
                </CardHeader>
                {d.message && (
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground">{d.message}</p>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isEventOpen} onOpenChange={setIsEventOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" />Yangi tadbir</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Hashar / Ko'ngillilar tadbirlari</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input placeholder="Nomi" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} />
                  <Textarea placeholder="Tavsif" value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} />
                  <Input type="date" value={eventForm.event_date} onChange={(e) => setEventForm({ ...eventForm, event_date: e.target.value })} />
                  <Input placeholder="Manzil" value={eventForm.location} onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })} />
                  <Input type="number" placeholder="Kerakli ko'ngillilar soni" value={eventForm.volunteers_needed} onChange={(e) => setEventForm({ ...eventForm, volunteers_needed: Number(e.target.value) })} />
                  <Button className="w-full" onClick={() => saveEvent.mutate(eventForm)}>Saqlash</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {events?.map((event) => (
              <Card key={event.id}>
                <CardHeader className="flex flex-row items-start justify-between">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{event.event_date} • {event.location}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteEvent.mutate(event.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{event.description}</p>
                  <p className="text-sm font-medium mt-2">Kerakli ko'ngillilar: {event.volunteers_needed}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="volunteers" className="space-y-4">
          <div className="grid gap-4">
            {volunteers?.map((v) => (
              <Card key={v.id}>
                <CardHeader className="flex flex-row items-center justify-between py-4">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <CardTitle className="text-base">{v.full_name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{v.phone} • {v.email}</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-primary/10 text-primary rounded text-sm">
                    {(v as any).volunteer_events?.title}
                  </span>
                </CardHeader>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="partners" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isPartnerOpen} onOpenChange={setIsPartnerOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" />Yangi hamkor</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Hamkor qo'shish</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input placeholder="Nomi" value={partnerForm.name} onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })} />
                  <Input placeholder="Logo URL" value={partnerForm.logo_url} onChange={(e) => setPartnerForm({ ...partnerForm, logo_url: e.target.value })} />
                  <Input placeholder="Veb-sayt" value={partnerForm.website} onChange={(e) => setPartnerForm({ ...partnerForm, website: e.target.value })} />
                  <Textarea placeholder="Tavsif" value={partnerForm.description} onChange={(e) => setPartnerForm({ ...partnerForm, description: e.target.value })} />
                  <Button className="w-full" onClick={() => savePartner.mutate(partnerForm)}>Saqlash</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {partners?.map((p) => (
              <Card key={p.id}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Handshake className="w-5 h-5 text-primary" />
                    <CardTitle className="text-lg">{p.name}</CardTitle>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deletePartner.mutate(p.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{p.description}</p>
                  {p.website && (
                    <a href={p.website} target="_blank" rel="noopener" className="text-sm text-primary hover:underline">{p.website}</a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminSocialHelp;
