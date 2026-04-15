import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { HelpCircle, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const AdminHelpRequests = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: helpRequests } = useQuery({
    queryKey: ['admin-help-requests'],
    queryFn: async () => {
      const { data, error } = await supabase.from('help_requests').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const { data: problems } = useQuery({
    queryKey: ['admin-problems'],
    queryFn: async () => {
      const { data, error } = await supabase.from('problems').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  const updateHelpStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('help_requests').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-help-requests'] });
      toast({ title: "Yangilandi" });
    }
  });

  const updateProblemStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from('problems').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-problems'] });
      toast({ title: "Yangilandi" });
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'in_progress': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'resolved': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'resolved': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <HelpCircle className="w-8 h-8 text-primary" />
        <h1 className="text-2xl font-bold">Murojaatlar</h1>
      </div>

      <Tabs defaultValue="help">
        <TabsList>
          <TabsTrigger value="help">Yordam so'rovlari</TabsTrigger>
          <TabsTrigger value="problems">Muammolar</TabsTrigger>
        </TabsList>

        <TabsContent value="help" className="space-y-4">
          <div className="grid gap-4">
            {helpRequests?.map((req) => (
              <Card key={req.id}>
                <CardHeader className="flex flex-row items-start justify-between">
                  <div className="flex items-start gap-3">
                    <HelpCircle className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <CardTitle className="text-lg">{req.subject}</CardTitle>
                      <p className="text-sm text-muted-foreground">{req.full_name} • {req.phone}</p>
                      <p className="text-sm text-muted-foreground">{req.email}</p>
                    </div>
                  </div>
                  <Select
                    value={req.status || 'pending'}
                    onValueChange={(value) => updateHelpStatus.mutate({ id: req.id, status: value })}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Kutilmoqda</SelectItem>
                      <SelectItem value="in_progress">Ko'rib chiqilmoqda</SelectItem>
                      <SelectItem value="resolved">Hal qilindi</SelectItem>
                    </SelectContent>
                  </Select>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{req.message}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(req.created_at).toLocaleString('uz-UZ')}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="problems" className="space-y-4">
          <div className="grid gap-4">
            {problems?.map((prob) => (
              <Card key={prob.id}>
                <CardHeader className="flex flex-row items-start justify-between">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-destructive mt-1" />
                    <div>
                      <CardTitle className="text-lg">{prob.category}</CardTitle>
                      <p className="text-sm text-muted-foreground">{prob.full_name} • {prob.phone}</p>
                      <p className="text-sm text-muted-foreground">{prob.address}</p>
                    </div>
                  </div>
                  <Select
                    value={prob.status || 'pending'}
                    onValueChange={(value) => updateProblemStatus.mutate({ id: prob.id, status: value })}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Kutilmoqda</SelectItem>
                      <SelectItem value="in_progress">Ko'rib chiqilmoqda</SelectItem>
                      <SelectItem value="resolved">Hal qilindi</SelectItem>
                    </SelectContent>
                  </Select>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{prob.description}</p>
                  {prob.image_url && (
                    <img src={prob.image_url} alt="Muammo rasmi" className="mt-2 rounded-lg max-w-xs" />
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(prob.created_at).toLocaleString('uz-UZ')}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminHelpRequests;
