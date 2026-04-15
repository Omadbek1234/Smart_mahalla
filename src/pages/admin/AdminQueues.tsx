import React, { useState, useEffect } from 'react';
import { Clock, Phone, User, Check, X, Play, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface QueueEntry {
  id: string;
  ticket_number: number;
  full_name: string;
  phone_number: string;
  status: string;
  created_at: string;
  service_id: string;
  services: { name: string } | null;
}

interface Service {
  id: string;
  name: string;
}

const AdminQueues = () => {
  const [queues, setQueues] = useState<QueueEntry[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchServices = async () => {
    const { data } = await supabase
      .from('services')
      .select('id, name')
      .eq('is_active', true);
    setServices(data || []);
  };

  const fetchQueues = async () => {
    const today = new Date().toISOString().split('T')[0];
    let query = supabase
      .from('queue_entries')
      .select('*, services(name)')
      .gte('created_at', today)
      .order('created_at', { ascending: true });

    if (selectedService !== 'all') {
      query = query.eq('service_id', selectedService);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching queues:', error);
      return;
    }

    setQueues(data || []);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    fetchQueues();

    // Real-time subscription
    const channel = supabase
      .channel('admin-queue-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'queue_entries' },
        () => fetchQueues()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedService]);

  const updateStatus = async (id: string, newStatus: string) => {
    setUpdatingId(id);

    const entry = queues.find(q => q.id === id);
    const updateData: any = { status: newStatus };
    if (newStatus === 'serving') {
      updateData.called_at = new Date().toISOString();
    } else if (newStatus === 'completed') {
      updateData.completed_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('queue_entries')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Error updating queue:', error);
      toast({
        title: "Xatolik",
        description: "Holatni o'zgartirishda xatolik yuz berdi",
        variant: "destructive",
      });
    } else {
      // Telegram orqali bildirishnoma yuborish
      if (newStatus === 'serving' && entry) {
        try {
          await supabase.functions.invoke('telegram-bot', {
            body: {
              action: 'queue_notification',
              phone_number: entry.phone_number,
              ticket_number: entry.ticket_number,
              service_name: entry.services?.name || '',
              status: 'called'
            }
          });
        } catch (telegramError) {
          console.log('Telegram notification failed:', telegramError);
        }
      }

      toast({
        title: "Muvaffaqiyatli",
        description: `Navbat holati "${newStatus}" ga o'zgartirildi`,
      });
    }

    setUpdatingId(null);
  };

  const callNext = async (serviceId: string) => {
    const nextInQueue = queues.find(
      q => q.service_id === serviceId && q.status === 'waiting'
    );

    if (!nextInQueue) {
      toast({
        title: "Bo'sh",
        description: "Bu xizmatda kutayotganlar yo'q",
      });
      return;
    }

    await updateStatus(nextInQueue.id, 'serving');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'bg-warning/10 text-warning';
      case 'serving': return 'bg-success/10 text-success';
      case 'completed': return 'bg-primary/10 text-primary';
      case 'cancelled': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'waiting': return 'Kutmoqda';
      case 'serving': return 'Xizmatda';
      case 'completed': return 'Tugadi';
      case 'cancelled': return 'Bekor';
      default: return status;
    }
  };

  const waitingCount = queues.filter(q => q.status === 'waiting').length;
  const servingCount = queues.filter(q => q.status === 'serving').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats & Filter */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-4">
          <div className="bg-warning/10 text-warning px-4 py-2 rounded-lg">
            <span className="font-bold">{waitingCount}</span> kutmoqda
          </div>
          <div className="bg-success/10 text-success px-4 py-2 rounded-lg">
            <span className="font-bold">{servingCount}</span> xizmatda
          </div>
        </div>
        <Select value={selectedService} onValueChange={setSelectedService}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Xizmat tanlang" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barcha xizmatlar</SelectItem>
            {services.map((service) => (
              <SelectItem key={service.id} value={service.id}>
                {service.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Call Next Buttons */}
      <div className="flex flex-wrap gap-2">
        {services.map((service) => {
          const count = queues.filter(q => q.service_id === service.id && q.status === 'waiting').length;
          return (
            <Button
              key={service.id}
              variant="outline"
              onClick={() => callNext(service.id)}
              disabled={count === 0}
            >
              <Play className="w-4 h-4 mr-2" />
              {service.name} ({count})
            </Button>
          );
        })}
      </div>

      {/* Queues Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium">Chipta</th>
                <th className="text-left p-4 font-medium">Mijoz</th>
                <th className="text-left p-4 font-medium">Xizmat</th>
                <th className="text-left p-4 font-medium">Holat</th>
                <th className="text-right p-4 font-medium">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {queues.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">Bugun navbatlar yo'q</p>
                  </td>
                </tr>
              ) : (
                queues.map((queue) => (
                  <tr key={queue.id} className="border-t border-border hover:bg-muted/30">
                    <td className="p-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl ${getStatusColor(queue.status)}`}>
                        {queue.ticket_number}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{queue.full_name}</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {queue.phone_number}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p>{queue.services?.name || '-'}</p>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(queue.status)}`}>
                        {getStatusLabel(queue.status)}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        {queue.status === 'waiting' && (
                          <Button
                            size="sm"
                            onClick={() => updateStatus(queue.id, 'serving')}
                            disabled={updatingId === queue.id}
                          >
                            {updatingId === queue.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Play className="w-4 h-4 mr-1" />
                            )}
                            Chaqirish
                          </Button>
                        )}
                        {queue.status === 'serving' && (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => updateStatus(queue.id, 'completed')}
                            disabled={updatingId === queue.id}
                          >
                            {updatingId === queue.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Check className="w-4 h-4 mr-1" />
                            )}
                            Tugatish
                          </Button>
                        )}
                        {(queue.status === 'waiting' || queue.status === 'serving') && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => updateStatus(queue.id, 'cancelled')}
                            disabled={updatingId === queue.id}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminQueues;
