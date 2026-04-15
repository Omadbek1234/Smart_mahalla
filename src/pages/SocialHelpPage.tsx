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
import { ArrowLeft, Heart, Gift, Users, Calendar, Handshake, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AIAssistantModal from '@/components/AIAssistantModal';

const SocialHelpPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isVolunteerOpen, setIsVolunteerOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  
  const [volunteerForm, setVolunteerForm] = useState({ full_name: '', phone: '', email: '' });

  const { data: donations } = useQuery({
    queryKey: ['donations'],
    queryFn: async () => {
      const { data, error } = await supabase.from('donations').select('*').order('created_at', { ascending: false }).limit(20);
      if (error) throw error;
      return data;
    }
  });

  const { data: needyPeople } = useQuery({
    queryKey: ['needy-people'],
    queryFn: async () => {
      const { data, error } = await supabase.from('needy_people').select('*').eq('status', 'active').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: events } = useQuery({
    queryKey: ['volunteer-events'],
    queryFn: async () => {
      const { data, error } = await supabase.from('volunteer_events').select('*').eq('is_active', true).order('event_date', { ascending: true });
      if (error) throw error;
      return data;
    }
  });

  const { data: partners } = useQuery({
    queryKey: ['partners'],
    queryFn: async () => {
      const { data, error } = await supabase.from('partners').select('*').eq('is_active', true).order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const totalDonations = donations?.reduce((sum, d) => sum + Number(d.amount), 0) || 0;

  const registerVolunteer = useMutation({
    mutationFn: async (data: typeof volunteerForm & { event_id: string }) => {
      const { error } = await supabase.from('volunteers').insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Ro'yxatdan o'tdingiz! Tez orada siz bilan bog'lanamiz." });
      setVolunteerForm({ full_name: '', phone: '', email: '' });
      setIsVolunteerOpen(false);
      setSelectedEventId(null);
    },
    onError: () => toast({ title: "Xatolik yuz berdi", variant: "destructive" })
  });

  const handleVolunteerRegister = (eventId: string) => {
    setSelectedEventId(eventId);
    setIsVolunteerOpen(true);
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
          <h1 className="text-4xl font-bold text-foreground mb-4">Ijtimoiy yordam</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Shaffoflik va mehr-oqibat asosida yordamlashish
          </p>
        </div>

        <Tabs defaultValue="donations" className="mb-12">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="donations">Shaffof ehson</TabsTrigger>
            <TabsTrigger value="needy">Ehtiyojmandlar</TabsTrigger>
            <TabsTrigger value="volunteers">Ko'ngillilar</TabsTrigger>
            <TabsTrigger value="partners">Hamkorlar</TabsTrigger>
          </TabsList>

          <TabsContent value="donations">
            <Card className="mb-8 bg-gradient-to-r from-green-500 to-emerald-600 text-white">
              <CardContent className="p-8 text-center">
                <h2 className="text-2xl font-bold mb-2">Jami yig'ilgan mablag'</h2>
                <p className="text-5xl font-bold">{totalDonations.toLocaleString()} so'm</p>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {donations?.map((d) => (
                <Card key={d.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <Gift className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">{d.is_anonymous ? 'Anonim' : d.donor_name}</p>
                          <p className="text-sm text-muted-foreground">{new Date(d.created_at).toLocaleDateString('uz-UZ')}</p>
                        </div>
                      </div>
                      <p className="text-lg font-bold text-green-600">{Number(d.amount).toLocaleString()} so'm</p>
                    </div>
                    {d.message && <p className="text-sm text-muted-foreground">{d.message}</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="needy">
            <Card className="mb-8 bg-gradient-to-r from-primary/10 to-secondary/10">
              <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-2">Kimga yordam kerak?</h3>
                  <p className="text-muted-foreground">AI sizga kim yordamga muhtoj ekanini aniqlashda yordam beradi</p>
                </div>
                <Button size="lg" onClick={() => setIsAIOpen(true)} className="mt-4 md:mt-0">
                  AI maslahatchi
                </Button>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {needyPeople?.map((person) => (
                <Card key={person.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{person.category}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{person.description}</p>
                    {person.needed_amount && (
                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span>Yig'ildi: {Number(person.collected_amount).toLocaleString()} so'm</span>
                          <span>Maqsad: {Number(person.needed_amount).toLocaleString()} so'm</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary rounded-full h-2 transition-all" 
                            style={{ width: `${Math.min((Number(person.collected_amount) / Number(person.needed_amount)) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    )}
                    <Button variant="outline" className="w-full">Yordam berish</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="volunteers">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events?.map((event) => (
                <Card key={event.id} className="overflow-hidden">
                  {event.image_url && (
                    <img src={event.image_url} alt={event.title} className="w-full h-48 object-cover" />
                  )}
                  <CardHeader>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Calendar className="w-4 h-4" />
                      <span>{event.event_date}</span>
                    </div>
                    <CardTitle className="text-xl">{event.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{event.description}</p>
                    <p className="text-sm text-muted-foreground mb-4">{event.location}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        <Users className="w-4 h-4 inline mr-1" />
                        {event.volunteers_needed} ko'ngilli kerak
                      </span>
                      <Button onClick={() => handleVolunteerRegister(event.id)}>Qatnashish</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Dialog open={isVolunteerOpen} onOpenChange={setIsVolunteerOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ko'ngilli sifatida ro'yxatdan o'tish</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input placeholder="To'liq ismingiz" value={volunteerForm.full_name} onChange={(e) => setVolunteerForm({ ...volunteerForm, full_name: e.target.value })} />
                  <Input placeholder="Telefon raqam" value={volunteerForm.phone} onChange={(e) => setVolunteerForm({ ...volunteerForm, phone: e.target.value })} />
                  <Input placeholder="Email (ixtiyoriy)" value={volunteerForm.email} onChange={(e) => setVolunteerForm({ ...volunteerForm, email: e.target.value })} />
                  <Button 
                    className="w-full" 
                    onClick={() => selectedEventId && registerVolunteer.mutate({ ...volunteerForm, event_id: selectedEventId })}
                  >
                    Ro'yxatdan o'tish
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="partners">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {partners?.map((partner) => (
                <Card key={partner.id} className="text-center hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    {partner.logo_url ? (
                      <img src={partner.logo_url} alt={partner.name} className="w-20 h-20 mx-auto mb-4 object-contain" />
                    ) : (
                      <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Handshake className="w-10 h-10 text-primary" />
                      </div>
                    )}
                    <h3 className="font-bold text-lg mb-2">{partner.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{partner.description}</p>
                    {partner.website && (
                      <a href={partner.website} target="_blank" rel="noopener" className="text-primary hover:underline text-sm">
                        Saytga o'tish
                      </a>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
      
      <AIAssistantModal 
        isOpen={isAIOpen} 
        onClose={() => setIsAIOpen(false)} 
        initialContext="Salom! Men ijtimoiy yordam bo'yicha AI maslahatchi. Sizga kimga yordam berish kerakligi, qanday yordam turlarini tanlash va xayriya ishlari haqida maslahat beraman. Qanday savol bor?"
      />
    </div>
  );
};

export default SocialHelpPage;
