import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Send, HelpCircle, AlertTriangle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AIAssistantModal from '@/components/AIAssistantModal';

const HelpRequestPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [formType, setFormType] = useState<'help' | 'problem'>('help');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [helpForm, setHelpForm] = useState({
    full_name: '', phone: '', email: '', subject: '', message: ''
  });

  const [problemForm, setProblemForm] = useState({
    full_name: '', phone: '', address: '', category: '', description: '', image_url: ''
  });

  const submitHelp = useMutation({
    mutationFn: async (data: typeof helpForm) => {
      const { error } = await supabase.from('help_requests').insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({ title: "Murojaat yuborildi!" });
    },
    onError: () => toast({ title: "Xatolik yuz berdi", variant: "destructive" })
  });

  const submitProblem = useMutation({
    mutationFn: async (data: typeof problemForm) => {
      const { error } = await supabase.from('problems').insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({ title: "Muammo haqida xabar yuborildi!" });
    },
    onError: () => toast({ title: "Xatolik yuz berdi", variant: "destructive" })
  });

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-20">
          <Card className="max-w-lg mx-auto text-center">
            <CardContent className="p-12">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Murojaatingiz qabul qilindi!</h2>
              <p className="text-muted-foreground mb-8">
                Tez orada mutaxassislarimiz siz bilan bog'lanishadi.
              </p>
              <Button onClick={() => navigate('/')}>Bosh sahifaga qaytish</Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Orqaga
        </Button>

        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-4">Murojaat yuborish</h1>
            <p className="text-muted-foreground">
              Yordam so'rash yoki muammo haqida xabar berish
            </p>
          </div>

          {/* Form Type Selection */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <Card 
              className={`cursor-pointer transition-all ${formType === 'help' ? 'ring-2 ring-primary' : ''}`}
              onClick={() => setFormType('help')}
            >
              <CardContent className="flex items-center gap-4 p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <HelpCircle className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold">Yordam so'rash</h3>
                  <p className="text-sm text-muted-foreground">Ish, dori, hujjat masalalari</p>
                </div>
              </CardContent>
            </Card>
            <Card 
              className={`cursor-pointer transition-all ${formType === 'problem' ? 'ring-2 ring-destructive' : ''}`}
              onClick={() => setFormType('problem')}
            >
              <CardContent className="flex items-center gap-4 p-6">
                <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-destructive" />
                </div>
                <div>
                  <h3 className="font-bold">Muammo bildirish</h3>
                  <p className="text-sm text-muted-foreground">Yo'l, suv, elektr muammolari</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Help Form */}
          {formType === 'help' && (
            <Card>
              <CardHeader>
                <CardTitle>Yordam so'rash</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input 
                  placeholder="To'liq ismingiz" 
                  value={helpForm.full_name} 
                  onChange={(e) => setHelpForm({ ...helpForm, full_name: e.target.value })} 
                />
                <Input 
                  placeholder="Telefon raqam" 
                  value={helpForm.phone} 
                  onChange={(e) => setHelpForm({ ...helpForm, phone: e.target.value })} 
                />
                <Input 
                  placeholder="Email (ixtiyoriy)" 
                  value={helpForm.email} 
                  onChange={(e) => setHelpForm({ ...helpForm, email: e.target.value })} 
                />
                <Input 
                  placeholder="Mavzu (masalan: Ish topish)" 
                  value={helpForm.subject} 
                  onChange={(e) => setHelpForm({ ...helpForm, subject: e.target.value })} 
                />
                <Textarea 
                  placeholder="Batafsil yozing..."
                  rows={5}
                  value={helpForm.message} 
                  onChange={(e) => setHelpForm({ ...helpForm, message: e.target.value })} 
                />
                <Button 
                  className="w-full" 
                  onClick={() => submitHelp.mutate(helpForm)}
                  disabled={submitHelp.isPending}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Yuborish
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Problem Form */}
          {formType === 'problem' && (
            <Card>
              <CardHeader>
                <CardTitle>Muammo haqida xabar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input 
                  placeholder="To'liq ismingiz" 
                  value={problemForm.full_name} 
                  onChange={(e) => setProblemForm({ ...problemForm, full_name: e.target.value })} 
                />
                <Input 
                  placeholder="Telefon raqam" 
                  value={problemForm.phone} 
                  onChange={(e) => setProblemForm({ ...problemForm, phone: e.target.value })} 
                />
                <Input 
                  placeholder="Manzil" 
                  value={problemForm.address} 
                  onChange={(e) => setProblemForm({ ...problemForm, address: e.target.value })} 
                />
                <Select 
                  value={problemForm.category} 
                  onValueChange={(v) => setProblemForm({ ...problemForm, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Muammo turi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="road">Yo'l muammosi</SelectItem>
                    <SelectItem value="water">Suv ta'minoti</SelectItem>
                    <SelectItem value="electricity">Elektr uzilishi</SelectItem>
                    <SelectItem value="garbage">Chiqindi</SelectItem>
                    <SelectItem value="lighting">Ko'cha yoritilishi</SelectItem>
                    <SelectItem value="other">Boshqa</SelectItem>
                  </SelectContent>
                </Select>
                <Textarea 
                  placeholder="Muammo haqida batafsil yozing..."
                  rows={5}
                  value={problemForm.description} 
                  onChange={(e) => setProblemForm({ ...problemForm, description: e.target.value })} 
                />
                <Input 
                  placeholder="Rasm URL (ixtiyoriy)" 
                  value={problemForm.image_url} 
                  onChange={(e) => setProblemForm({ ...problemForm, image_url: e.target.value })} 
                />
                <Button 
                  className="w-full" 
                  onClick={() => submitProblem.mutate(problemForm)}
                  disabled={submitProblem.isPending}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Yuborish
                </Button>
              </CardContent>
            </Card>
          )}

          {/* AI Helper */}
          <Card className="mt-8 bg-gradient-to-r from-info/10 to-primary/10">
            <CardContent className="flex flex-col md:flex-row items-center justify-between p-6">
              <div>
                <h3 className="font-bold mb-1">Qayerdan yordam olishni bilmayapsizmi?</h3>
                <p className="text-sm text-muted-foreground">AI sizga to'g'ri yo'l ko'rsatadi</p>
              </div>
              <Button onClick={() => setIsAIOpen(true)} className="mt-4 md:mt-0">
                AI dan so'rash
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
      
      <AIAssistantModal 
        isOpen={isAIOpen} 
        onClose={() => setIsAIOpen(false)} 
        initialContext="Salom! Men yordam ko'rsatish bo'yicha AI maslahatchi. Sizga qanday yordam kerakligini ayting, men tegishli tashkilotlar va imkoniyatlarni ko'rsataman."
      />
    </div>
  );
};

export default HelpRequestPage;
