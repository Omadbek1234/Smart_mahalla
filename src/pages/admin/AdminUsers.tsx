import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { UserPlus, Trash2, Shield, AlertCircle, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface AdminUser {
  id: string;
  user_id: string;
  role: 'super_admin' | 'admin';
  created_at: string;
  profiles: {
    full_name: string | null;
    email: string | null;
  } | null;
}

interface ContextType {
  user: {
    id: string;
    role: 'super_admin' | 'admin';
  };
}

const AdminUsers = () => {
  const { user: currentUser } = useOutletContext<ContextType>();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'admin' | 'super_admin'>('admin');
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const fetchAdmins = async () => {
    const { data, error } = await supabase
      .from('user_roles')
      .select('id, user_id, role, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching admins:', error);
      return;
    }

    // Fetch profiles separately
    const adminsWithProfiles: AdminUser[] = await Promise.all(
      (data || []).map(async (role) => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', role.user_id)
          .maybeSingle();
        
        return {
          ...role,
          profiles: profile
        } as AdminUser;
      })
    );

    setAdmins(adminsWithProfiles);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleAddAdmin = async () => {
    if (!email.trim()) {
      toast({
        title: "Xatolik",
        description: "Email manzilini kiriting",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      // Find user by email
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', email)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profiles) {
        toast({
          title: "Topilmadi",
          description: "Bu email bilan foydalanuvchi topilmadi. Avval ro'yxatdan o'tish kerak.",
          variant: "destructive",
        });
        setIsSaving(false);
        return;
      }

      // Check if already admin
      const { data: existingRole } = await supabase
        .from('user_roles')
        .select('id')
        .eq('user_id', profiles.id)
        .maybeSingle();

      if (existingRole) {
        toast({
          title: "Mavjud",
          description: "Bu foydalanuvchi allaqachon admin",
          variant: "destructive",
        });
        setIsSaving(false);
        return;
      }

      // Add role
      const { error: insertError } = await supabase
        .from('user_roles')
        .insert({
          user_id: profiles.id,
          role: role,
          created_by: currentUser.id
        });

      if (insertError) throw insertError;

      toast({
        title: "Muvaffaqiyatli",
        description: "Yangi admin qo'shildi",
      });

      setIsDialogOpen(false);
      setEmail('');
      setRole('admin');
      fetchAdmins();
    } catch (error: any) {
      console.error('Error adding admin:', error);
      toast({
        title: "Xatolik",
        description: error.message || "Admin qo'shishda xatolik yuz berdi",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveAdmin = async (id: string, userId: string) => {
    if (userId === currentUser.id) {
      toast({
        title: "Xatolik",
        description: "O'zingizni o'chira olmaysiz",
        variant: "destructive",
      });
      return;
    }

    if (!confirm("Rostdan ham bu adminni o'chirmoqchimisiz?")) return;

    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error removing admin:', error);
      toast({
        title: "Xatolik",
        description: "Adminni o'chirishda xatolik yuz berdi",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Muvaffaqiyatli",
        description: "Admin o'chirildi",
      });
      fetchAdmins();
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
        <Button onClick={() => setIsDialogOpen(true)}>
          <UserPlus className="w-4 h-4 mr-2" />
          Admin qo'shish
        </Button>
      </div>

      {/* Admins List */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-4 font-medium">Foydalanuvchi</th>
                <th className="text-left p-4 font-medium">Rol</th>
                <th className="text-left p-4 font-medium">Qo'shilgan</th>
                <th className="text-right p-4 font-medium">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {admins.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">Adminlar topilmadi</p>
                  </td>
                </tr>
              ) : (
                admins.map((admin) => (
                  <tr key={admin.id} className="border-t border-border hover:bg-muted/30">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="font-semibold text-primary">
                            {(admin.profiles?.full_name || admin.profiles?.email || 'A').charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">
                            {admin.profiles?.full_name || 'Noma\'lum'}
                            {admin.user_id === currentUser.id && (
                              <span className="text-xs text-muted-foreground ml-2">(Siz)</span>
                            )}
                          </p>
                          <p className="text-sm text-muted-foreground">{admin.profiles?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        admin.role === 'super_admin' 
                          ? 'bg-primary/10 text-primary' 
                          : 'bg-secondary text-secondary-foreground'
                      }`}>
                        {admin.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {new Date(admin.created_at).toLocaleDateString('uz-UZ')}
                    </td>
                    <td className="p-4 text-right">
                      {admin.user_id !== currentUser.id && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleRemoveAdmin(admin.id, admin.user_id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Admin Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yangi admin qo'shish</DialogTitle>
            <DialogDescription>
              Foydalanuvchi avval ro'yxatdan o'tgan bo'lishi kerak
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email manzili</label>
              <div className="relative">
                <Input
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Rol</label>
              <Select value={role} onValueChange={(v) => setRole(v as 'admin' | 'super_admin')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
              Bekor qilish
            </Button>
            <Button onClick={handleAddAdmin} disabled={isSaving} className="flex-1">
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Shield className="w-4 h-4 mr-2" />
              )}
              Qo'shish
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;
