import React, { useState, useEffect } from 'react';
import { Clock, Users, Check, X, Ticket, Phone, User, Building2, HeartPulse, Receipt, CreditCard, Landmark, FileSignature, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Service {
  id: string;
  name: string;
  description: string;
  icon: string;
  estimated_wait_minutes: number;
  is_active: boolean;
}

interface QueueEntry {
  id: string;
  service_id: string;
  ticket_number: number;
  full_name: string;
  phone_number: string;
  status: string;
  created_at: string;
}

const ICON_MAP: Record<string, React.ElementType> = {
  'building-2': Building2,
  'heart-pulse': HeartPulse,
  'receipt': Receipt,
  'id-card': CreditCard,
  'landmark': Landmark,
  'file-signature': FileSignature,
  'building': Building2,
};

const QueueSystem: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [queueEntries, setQueueEntries] = useState<QueueEntry[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [myTicket, setMyTicket] = useState<QueueEntry | null>(null);
  const { toast } = useToast();

  // Fetch services
  useEffect(() => {
    const fetchServices = async () => {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true);
      
      if (error) {
        console.error('Error fetching services:', error);
        return;
      }
      setServices(data || []);
    };

    fetchServices();
  }, []);

  // Fetch queue entries and subscribe to real-time updates
  useEffect(() => {
    const fetchQueueEntries = async () => {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('queue_entries')
        .select('*')
        .gte('created_at', today)
        .in('status', ['waiting', 'serving'])
        .order('created_at', { ascending: true });
      
      if (error) {
        console.error('Error fetching queue entries:', error);
        return;
      }
      setQueueEntries(data || []);
    };

    fetchQueueEntries();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('queue-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'queue_entries'
        },
        (payload) => {
          console.log('Queue update:', payload);
          fetchQueueEntries();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getQueueCount = (serviceId: string) => {
    return queueEntries.filter(e => e.service_id === serviceId && e.status === 'waiting').length;
  };

  const getCurrentServing = (serviceId: string) => {
    const serving = queueEntries.find(e => e.service_id === serviceId && e.status === 'serving');
    return serving?.ticket_number || 0;
  };

  const handleJoinQueue = async () => {
    if (!selectedService || !fullName.trim() || !phoneNumber.trim()) {
      toast({
        title: "Xatolik",
        description: "Iltimos, barcha maydonlarni to'ldiring",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Get next ticket number
      const { data: ticketData, error: ticketError } = await supabase
        .rpc('get_next_ticket_number', { p_service_id: selectedService.id });

      if (ticketError) throw ticketError;

      // Create queue entry
      const { data, error } = await supabase
        .from('queue_entries')
        .insert({
          service_id: selectedService.id,
          ticket_number: ticketData,
          full_name: fullName,
          phone_number: phoneNumber,
          status: 'waiting'
        })
        .select()
        .single();

      if (error) throw error;

      setMyTicket(data);
      setIsDialogOpen(false);
      setFullName('');
      setPhoneNumber('');

      // Telegram orqali bildirishnoma yuborish
      try {
        await supabase.functions.invoke('telegram-bot', {
          body: {
            action: 'queue_notification',
            phone_number: phoneNumber,
            ticket_number: ticketData,
            service_name: selectedService.name,
            status: 'waiting'
          }
        });
      } catch (telegramError) {
        console.log('Telegram notification failed:', telegramError);
      }

      // SMS orqali bildirishnoma yuborish
      try {
        await supabase.functions.invoke('send-sms', {
          body: {
            action: 'queue_joined',
            phone_number: phoneNumber,
            ticket_number: ticketData,
            service_name: selectedService.name
          }
        });
      } catch (smsError) {
        console.log('SMS notification failed:', smsError);
      }

      toast({
        title: "Navbatga yozildingiz!",
        description: `Sizning chipta raqamingiz: ${ticketData}`,
      });
    } catch (error) {
      console.error('Error joining queue:', error);
      toast({
        title: "Xatolik",
        description: "Navbatga yozilishda xatolik yuz berdi",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelTicket = async () => {
    if (!myTicket) return;

    try {
      const { error } = await supabase
        .from('queue_entries')
        .update({ status: 'cancelled' })
        .eq('id', myTicket.id);

      if (error) throw error;

      setMyTicket(null);
      toast({
        title: "Chipta bekor qilindi",
        description: "Sizning navbatingiz bekor qilindi",
      });
    } catch (error) {
      console.error('Error cancelling ticket:', error);
      toast({
        title: "Xatolik",
        description: "Chiptani bekor qilishda xatolik yuz berdi",
        variant: "destructive",
      });
    }
  };

  const getMyPosition = () => {
    if (!myTicket) return 0;
    const waitingEntries = queueEntries.filter(
      e => e.service_id === myTicket.service_id && e.status === 'waiting'
    );
    return waitingEntries.findIndex(e => e.id === myTicket.id) + 1;
  };

  const getEstimatedWait = () => {
    if (!myTicket || !selectedService) return 0;
    const position = getMyPosition();
    const service = services.find(s => s.id === myTicket.service_id);
    return position * (service?.estimated_wait_minutes || 15);
  };

  return (
    <section id="queue" className="py-20 bg-gradient-to-br from-background via-muted/30 to-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-success/10 rounded-full mb-4">
            <Clock className="w-4 h-4 text-success" />
            <span className="text-sm font-medium text-success">Real vaqtda</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Online <span className="text-success">Navbat</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Mahalla xizmatlariga online navbatga yozilib, kutish vaqtingizni tejang
          </p>
        </div>

        {/* My Ticket Card */}
        {myTicket && (
          <div className="max-w-md mx-auto mb-8">
            <div className="bg-gradient-to-br from-success to-success/80 rounded-2xl p-6 text-white shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Sizning chiptangiz</h3>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-white hover:bg-white/20"
                  onClick={handleCancelTicket}
                >
                  <X className="w-4 h-4 mr-1" />
                  Bekor qilish
                </Button>
              </div>
              <div className="text-center mb-4">
                <div className="text-6xl font-bold mb-2">{myTicket.ticket_number}</div>
                <p className="text-white/80">
                  {services.find(s => s.id === myTicket.service_id)?.name}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-white/10 rounded-lg p-3">
                  <div className="text-2xl font-bold">{getMyPosition()}</div>
                  <div className="text-sm text-white/80">Navbatdagi o'rningiz</div>
                </div>
                <div className="bg-white/10 rounded-lg p-3">
                  <div className="text-2xl font-bold">~{getEstimatedWait()} daq</div>
                  <div className="text-sm text-white/80">Taxminiy kutish</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => {
            const IconComponent = ICON_MAP[service.icon] || Building2;
            const queueCount = getQueueCount(service.id);
            const currentServing = getCurrentServing(service.id);

            return (
              <div 
                key={service.id}
                className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-all hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                    <IconComponent className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <div className={`w-2 h-2 rounded-full ${queueCount > 10 ? 'bg-warning' : 'bg-success'}`} />
                    <span className="text-muted-foreground">
                      {queueCount > 10 ? 'Band' : 'Ochiq'}
                    </span>
                  </div>
                </div>

                <h3 className="font-semibold text-lg mb-1">{service.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{service.description}</p>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs mb-1">
                      <Users className="w-3 h-3" />
                      Navbatda
                    </div>
                    <div className="text-xl font-bold text-primary">{queueCount}</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs mb-1">
                      <Ticket className="w-3 h-3" />
                      Hozir
                    </div>
                    <div className="text-xl font-bold text-success">{currentServing || '-'}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <Clock className="w-4 h-4" />
                  <span>~{service.estimated_wait_minutes} daqiqa har bir kishi uchun</span>
                </div>

                <Button 
                  className="w-full"
                  onClick={() => {
                    setSelectedService(service);
                    setIsDialogOpen(true);
                  }}
                  disabled={!!myTicket}
                >
                  <Ticket className="w-4 h-4 mr-2" />
                  Navbatga yozilish
                </Button>
              </div>
            );
          })}
        </div>

        {/* Join Queue Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Navbatga yozilish</DialogTitle>
              <DialogDescription>
                {selectedService?.name} xizmatiga navbatga yozilish uchun ma'lumotlaringizni kiriting
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <User className="w-4 h-4" />
                  To'liq ismingiz
                </label>
                <Input
                  placeholder="Masalan: Alisher Navoiy"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Telefon raqamingiz
                </label>
                <Input
                  placeholder="+998 90 123 45 67"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Navbatdagi odamlar:</span>
                  <span className="font-semibold">{selectedService ? getQueueCount(selectedService.id) : 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-muted-foreground">Taxminiy kutish vaqti:</span>
                  <span className="font-semibold">
                    ~{selectedService ? (getQueueCount(selectedService.id) + 1) * selectedService.estimated_wait_minutes : 0} daqiqa
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                Bekor qilish
              </Button>
              <Button onClick={handleJoinQueue} disabled={isLoading} className="flex-1">
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                Yozilish
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
};

export default QueueSystem;
