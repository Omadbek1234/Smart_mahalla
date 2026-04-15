import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Clock, AlertCircle, Loader2, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface Service {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  estimated_wait_minutes: number;
  is_active: boolean;
}

const AdminServices = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    estimated_wait_minutes: '15',
    icon: 'building'
  });

  const fetchServices = async () => {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching services:', error);
      return;
    }

    setServices(data || []);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const openAddDialog = () => {
    setEditingService(null);
    setFormData({
      name: '',
      description: '',
      estimated_wait_minutes: '15',
      icon: 'building'
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (service: Service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description || '',
      estimated_wait_minutes: String(service.estimated_wait_minutes),
      icon: service.icon
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast({
        title: "Xatolik",
        description: "Xizmat nomini kiriting",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    const serviceData = {
      name: formData.name,
      description: formData.description || null,
      estimated_wait_minutes: parseInt(formData.estimated_wait_minutes) || 15,
      icon: formData.icon
    };

    try {
      if (editingService) {
        const { error } = await supabase
          .from('services')
          .update(serviceData)
          .eq('id', editingService.id);

        if (error) throw error;

        toast({
          title: "Muvaffaqiyatli",
          description: "Xizmat yangilandi",
        });
      } else {
        const { error } = await supabase
          .from('services')
          .insert({ ...serviceData, is_active: true });

        if (error) throw error;

        toast({
          title: "Muvaffaqiyatli",
          description: "Yangi xizmat qo'shildi",
        });
      }

      setIsDialogOpen(false);
      fetchServices();
    } catch (error: any) {
      console.error('Error saving service:', error);
      toast({
        title: "Xatolik",
        description: error.message || "Xizmatni saqlashda xatolik yuz berdi",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('services')
      .update({ is_active: !currentStatus })
      .eq('id', id);

    if (error) {
      console.error('Error updating service:', error);
      toast({
        title: "Xatolik",
        description: "Holatni o'zgartirishda xatolik yuz berdi",
        variant: "destructive",
      });
    } else {
      fetchServices();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Rostdan ham bu xizmatni o'chirmoqchimisiz?")) return;

    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting service:', error);
      toast({
        title: "Xatolik",
        description: "Xizmatni o'chirishda xatolik yuz berdi. Navbatlar mavjud bo'lishi mumkin.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Muvaffaqiyatli",
        description: "Xizmat o'chirildi",
      });
      fetchServices();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Add Button */}
      <div className="flex justify-end">
        <Button onClick={openAddDialog}>
          <Plus className="w-4 h-4 mr-2" />
          Yangi xizmat
        </Button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">Xizmatlar topilmadi</p>
          </div>
        ) : (
          services.map((service) => (
            <div
              key={service.id}
              className={`bg-card rounded-xl border border-border p-6 ${
                !service.is_active ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEditDialog(service)}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-destructive"
                    onClick={() => handleDelete(service.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <h3 className="font-semibold text-lg mb-1">{service.name}</h3>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                {service.description || 'Tavsif yo\'q'}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>~{service.estimated_wait_minutes} daq</span>
                </div>
                <button
                  onClick={() => toggleActive(service.id, service.is_active)}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    service.is_active 
                      ? 'bg-success/10 text-success' 
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {service.is_active ? 'Faol' : 'Nofaol'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingService ? 'Xizmatni tahrirlash' : 'Yangi xizmat qo\'shish'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Xizmat nomi *</label>
              <Input
                placeholder="Masalan: Mahalla fuqarolar yig'ini"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Tavsif</label>
              <Textarea
                placeholder="Xizmat haqida qisqacha..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Taxminiy kutish vaqti (daqiqa)</label>
              <Input
                type="number"
                placeholder="15"
                value={formData.estimated_wait_minutes}
                onChange={(e) => setFormData(prev => ({ ...prev, estimated_wait_minutes: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
              <X className="w-4 h-4 mr-2" />
              Bekor qilish
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="flex-1">
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              Saqlash
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminServices;
