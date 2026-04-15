import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AIAssistantModal from '@/components/AIAssistantModal';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, Megaphone, HeartHandshake, AlertTriangle, Award,
  GraduationCap, Calendar, UserCheck, Briefcase, Wrench, Clock,
  Users, Bot, HelpCircle, Gift, Heart, FileText, Send
} from 'lucide-react';

interface Feature {
  icon: React.ElementType;
  title: string;
  description: string;
  details?: string;
}

interface CategoryData {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
  aiContext: string;
  features: Feature[];
}

const categoriesData: Record<string, CategoryData> = {
  aholi: {
    id: "aholi",
    title: "Aholi uchun",
    subtitle: "Mahalla aholisi uchun barcha xizmatlar",
    icon: Users,
    color: "primary",
    aiContext: "Salom! Men mahalla aholisi uchun yordam beraman. E'lonlar, yordam so'rash, muammolarni bildirish haqida savol bering.",
    features: [
      {
        icon: Megaphone,
        title: "E'lonlar",
        description: "Mahalladagi barcha e'lonlar, yangiliklar va tadbirlar haqida xabar oling",
        details: "Bu bo'limda siz mahallangizda bo'layotgan barcha yangiliklar, tadbirlar, yig'ilishlar va muhim e'lonlarni ko'rishingiz mumkin."
      },
      {
        icon: HeartHandshake,
        title: "Yordam so'rash",
        description: "Ish, dori-darmon, hujjatlar va boshqa masalalarda yordam so'rang",
        details: "Muhtojlik holatida yordam so'rash uchun ariza yuboring. Mahalla faollari sizga yordam berishga tayyor."
      },
      {
        icon: AlertTriangle,
        title: "Muammolarni bildirish",
        description: "Yo'l, suv, elektr va boshqa muammolarni mahalla raisiga yuboring",
        details: "Infratuzilma muammolari haqida xabar bering. Arizangiz mahalla raisiga yetkaziladi."
      },
      {
        icon: Award,
        title: "Grantlar va imkoniyatlar",
        description: "Davlat grantalri, subsidiyalar va imkoniyatlar haqida bilib oling",
        details: "Davlat tomonidan taqdim etiladigan grantlar, subsidiyalar va imkoniyatlar haqida to'liq ma'lumot oling."
      }
    ]
  },
  yoshlar: {
    id: "yoshlar",
    title: "Yoshlar uchun",
    subtitle: "Kelajakni bugundan quramiz",
    icon: GraduationCap,
    color: "secondary",
    aiContext: "Salom! Men yoshlar uchun bepul kurslar, mentorlik va karyera maslahatlarida yordam beraman.",
    features: [
      {
        icon: GraduationCap,
        title: "Bepul kurslar",
        description: "IT, ingliz tili, kasb-hunar kurslari — barchasi bepul",
        details: "Yoshlar uchun IT, ingliz tili, grafik dizayn va boshqa yo'nalishlarda bepul o'quv kurslari."
      },
      {
        icon: Calendar,
        title: "90 kunlik reja",
        description: "Individual skill-rejalar va o'sish yo'lxaritasi",
        details: "Har bir yosh uchun shaxsiy rivojlanish rejasi tuziladi."
      },
      {
        icon: UserCheck,
        title: "Mentorlik",
        description: "Tajribali mutaxassislar bilan aloqa va maslahatlar",
        details: "Sohangizda tajribali mutaxassislar bilan bog'laning."
      },
      {
        icon: Award,
        title: "Sertifikatlar",
        description: "Kurslarni tugatganlik to'g'risida rasmiy sertifikatlar",
        details: "Kurslarni muvaffaqiyatli tugatganingizda rasmiy sertifikat olasiz."
      }
    ]
  },
  bandlik: {
    id: "bandlik",
    title: "Bandlik markazi",
    subtitle: "Ish topish oson bo'ldi",
    icon: Briefcase,
    color: "accent",
    aiContext: "Salom! Men ish topish, usta bo'lish va kunlik mehnat imkoniyatlari haqida maslahat beraman.",
    features: [
      {
        icon: Briefcase,
        title: "Ish o'rinlari",
        description: "Mahalladagi ish beruvchilar bazasi va vakansiyalar",
        details: "Mahallangiz va atrofdagi barcha bo'sh ish o'rinlari."
      },
      {
        icon: Wrench,
        title: "Ustalar ro'yxati",
        description: "Elektrik, santexnik, tikuvchi va boshqa ustalar",
        details: "Mahallada xizmat ko'rsatuvchi ustalar ro'yxati."
      },
      {
        icon: Clock,
        title: "Kunlik ish",
        description: "Halol kunlik mehnat imkoniyatlari",
        details: "Kunlik haq evaziga bajariladigan ishlarni toping."
      },
      {
        icon: Users,
        title: "Xizmatlar",
        description: "'Ishchi kerak', 'Uy tozalash', 'Bolalar bilan yurish'",
        details: "Turli xizmatlarni taklif qilish yoki topish."
      }
    ]
  },
  ai: {
    id: "ai",
    title: "AI Yordamchi",
    subtitle: "Sun'iy intellekt sizga yordam beradi",
    icon: Bot,
    color: "info",
    aiContext: "Salom! Men Smart Mahalla AI yordamchisiman. Kasb tanlash, grant topish va yordam olish haqida savol bering.",
    features: [
      {
        icon: HelpCircle,
        title: "Kasb tanlash",
        description: "'Menga qaysi kasb mos?' — AI tahlil qilib javob beradi",
        details: "Sun'iy intellekt sizning qiziqishlaringizni tahlil qilib, eng mos kasblarni tavsiya qiladi."
      },
      {
        icon: Award,
        title: "Grant topish",
        description: "'Qanday grantlar bor?' — barcha imkoniyatlar ro'yxati",
        details: "AI sizga mos grantlar va moliyaviy yordam dasturlarini topishda yordam beradi."
      },
      {
        icon: HeartHandshake,
        title: "Yordam yo'llari",
        description: "'Qayerdan yordam olaman?' — tegishli tashkilotlar",
        details: "Sizning vaziyatingizga mos yordam ko'rsatuvchi tashkilotlarni toping."
      },
      {
        icon: Bot,
        title: "24/7 xizmat",
        description: "Istalgan vaqtda savol bering — tezkor javob oling",
        details: "AI yordamchi 24 soat, 7 kun davomida savollaringizga javob berishga tayyor."
      }
    ]
  },
  ijtimoiy: {
    id: "ijtimoiy",
    title: "Ijtimoiy yordam",
    subtitle: "Shaffoflik va mehr-oqibat",
    icon: Heart,
    color: "destructive",
    aiContext: "Salom! Men ijtimoiy yordam, ehsonlar va ko'ngillilik faoliyati haqida maslahat beraman.",
    features: [
      {
        icon: Gift,
        title: "Shaffof ehson",
        description: "Ehson va yordamlarni shaffof kuzatish imkoniyati",
        details: "Barcha ehsonlar va yordamlar shaffof tarzda kuzatiladi."
      },
      {
        icon: Users,
        title: "Ehtiyojmandlar",
        description: "Yolg'iz keksalar va ehtiyojmandlar ro'yxati",
        details: "Mahallada yordamga muhtoj bo'lgan kishilar haqida ma'lumot."
      },
      {
        icon: Heart,
        title: "Ko'ngillilar",
        description: "Volontyorlar harakati va xayriya ishlari",
        details: "Ko'ngilli yordamchilar safiga qo'shiling."
      },
      {
        icon: HeartHandshake,
        title: "Hamkorlik",
        description: "Homiylar va xayriya tashkilotlari bilan aloqa",
        details: "Xayriya tashkilotlari bilan hamkorlik qiling."
      }
    ]
  }
};

const getColorClasses = (color: string) => {
  const colors: Record<string, { bg: string; text: string; border: string; iconBg: string; gradient: string }> = {
    primary: { bg: "bg-primary/5", text: "text-primary", border: "border-primary/20", iconBg: "bg-primary/10", gradient: "from-primary/20 to-primary/5" },
    secondary: { bg: "bg-secondary/5", text: "text-secondary", border: "border-secondary/20", iconBg: "bg-secondary/10", gradient: "from-secondary/20 to-secondary/5" },
    accent: { bg: "bg-accent/5", text: "text-accent", border: "border-accent/20", iconBg: "bg-accent/10", gradient: "from-accent/20 to-accent/5" },
    info: { bg: "bg-info/5", text: "text-info", border: "border-info/20", iconBg: "bg-info/10", gradient: "from-info/20 to-info/5" },
    destructive: { bg: "bg-destructive/5", text: "text-destructive", border: "border-destructive/20", iconBg: "bg-destructive/10", gradient: "from-destructive/20 to-destructive/5" }
  };
  return colors[color] || colors.primary;
};

const CategoryPage = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [isAIOpen, setIsAIOpen] = useState(false);
  
  const category = categoryId ? categoriesData[categoryId] : null;

  const { data: announcements } = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
    enabled: categoryId === 'aholi'
  });

  // Auto-open AI for AI category
  useEffect(() => {
    if (categoryId === 'ai') {
      setIsAIOpen(true);
    }
  }, [categoryId]);

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Kategoriya topilmadi</h1>
          <Button onClick={() => navigate('/')}>Bosh sahifaga</Button>
        </div>
      </div>
    );
  }

  const colorClasses = getColorClasses(category.color);
  const CategoryIcon = category.icon;

  const handleFeatureClick = (featureTitle: string) => {
    if (categoryId === 'aholi') {
      if (featureTitle === "Yordam so'rash" || featureTitle === "Muammolarni bildirish") {
        navigate('/murojaat');
        return;
      }
    }
    if (categoryId === 'yoshlar') {
      navigate('/yoshlar-kurslari');
      return;
    }
    if (categoryId === 'bandlik') {
      navigate('/bandlik');
      return;
    }
    if (categoryId === 'ijtimoiy') {
      navigate('/ijtimoiy-yordam');
      return;
    }
    if (categoryId === 'ai') {
      setIsAIOpen(true);
      return;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className={`pt-24 pb-12 bg-gradient-to-b ${colorClasses.gradient}`}>
        <div className="container mx-auto px-4">
          <Button variant="ghost" onClick={() => navigate('/')} className="mb-6 hover:bg-background/50">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Orqaga
          </Button>
          
          <div className="flex items-center gap-4 mb-4">
            <div className={`w-16 h-16 rounded-2xl ${colorClasses.iconBg} flex items-center justify-center`}>
              <CategoryIcon className={`w-8 h-8 ${colorClasses.text}`} />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">{category.title}</h1>
              <p className="text-muted-foreground text-lg">{category.subtitle}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Announcements for Aholi */}
      {categoryId === 'aholi' && announcements && announcements.length > 0 && (
        <section className="py-8 border-b">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-6">So'nggi e'lonlar</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {announcements.slice(0, 6).map((ann) => (
                <Card key={ann.id} className="hover:shadow-lg transition-all">
                  <CardHeader>
                    <CardTitle className="text-lg">{ann.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {new Date(ann.created_at).toLocaleDateString('uz-UZ')}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground line-clamp-3">{ann.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-6">
            {category.features.map((feature, index) => {
              const FeatureIcon = feature.icon;
              return (
                <Card 
                  key={feature.title}
                  className={`border-2 ${colorClasses.border} hover:shadow-lg transition-all duration-300 cursor-pointer`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                  onClick={() => handleFeatureClick(feature.title)}
                >
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-xl ${colorClasses.iconBg} flex items-center justify-center flex-shrink-0`}>
                        <FeatureIcon className={`w-7 h-7 ${colorClasses.text}`} />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl text-foreground mb-2">{feature.title}</CardTitle>
                        <CardDescription className="text-base text-muted-foreground">
                          {feature.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-foreground/80 mb-4 leading-relaxed">{feature.details}</p>
                    <Button size="sm" className={`${colorClasses.text.replace('text-', 'bg-')} text-white`}>
                      <Send className="w-4 h-4 mr-2" />
                      Foydalanish
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Helper Section */}
      <section className={`py-12 ${colorClasses.bg}`}>
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-foreground mb-4">Yordam kerakmi?</h2>
            <p className="text-muted-foreground mb-6">
              Savollaringiz bo'lsa, AI yordamchimizdan foydalaning
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => navigate('/')}>
                Bosh sahifa
              </Button>
              <Button onClick={() => setIsAIOpen(true)}>
                <Bot className="w-4 h-4 mr-2" />
                AI Yordamchi
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      
      <AIAssistantModal 
        isOpen={isAIOpen} 
        onClose={() => setIsAIOpen(false)} 
        initialContext={category.aiContext}
      />
    </div>
  );
};

export default CategoryPage;
