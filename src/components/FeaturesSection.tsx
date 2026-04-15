import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Megaphone, 
  HeartHandshake, 
  AlertTriangle, 
  Award,
  GraduationCap,
  UserCheck,
  Calendar,
  Briefcase,
  Wrench,
  Clock,
  Bot,
  HelpCircle,
  Gift,
  Users,
  Heart,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface Feature {
  icon: React.ElementType;
  title: string;
  description: string;
  details?: string;
}

interface Section {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
  features: Feature[];
}

const FeaturesSection = () => {
  const navigate = useNavigate();
  const [sliderIndices, setSliderIndices] = useState<Record<string, number>>({});

  const sections: Section[] = [
    {
      id: "aholi",
      title: "Aholi uchun",
      subtitle: "Mahalla aholisi uchun barcha xizmatlar",
      icon: Users,
      color: "primary",
      features: [
        {
          icon: Megaphone,
          title: "E'lonlar",
          description: "Mahalladagi barcha e'lonlar, yangiliklar va tadbirlar haqida xabar oling",
          details: "Bu bo'limda siz mahallangizda bo'layotgan barcha yangiliklar, tadbirlar, yig'ilishlar va muhim e'lonlarni ko'rishingiz mumkin. Yangi e'lonlar chiqishi bilan Telegram orqali bildirishnoma olasiz."
        },
        {
          icon: HeartHandshake,
          title: "Yordam so'rash",
          description: "Ish, dori-darmon, hujjatlar va boshqa masalalarda yordam so'rang",
          details: "Muhtojlik holatida yordam so'rash uchun ariza yuboring. Mahalla faollari va xayriya tashkilotlari sizga yordam berishga tayyor."
        },
        {
          icon: AlertTriangle,
          title: "Muammolarni bildirish",
          description: "Yo'l, suv, elektr va boshqa muammolarni mahalla raisiga yuboring",
          details: "Infratuzilma muammolari - yo'l chuqurlari, suv ta'minoti, elektr uzilishi va boshqalar haqida xabar bering. Arizangiz mahalla raisiga yetkaziladi."
        },
        {
          icon: Award,
          title: "Grantlar va imkoniyatlar",
          description: "Davlat grantalri, subsidiyalar va imkoniyatlar haqida bilib oling",
          details: "Davlat tomonidan taqdim etiladigan grantlar, subsidiyalar, imtiyozlar va boshqa imkoniyatlar haqida to'liq ma'lumot oling."
        }
      ]
    },
    {
      id: "yoshlar",
      title: "Yoshlar uchun",
      subtitle: "Kelajakni bugundan quramiz",
      icon: GraduationCap,
      color: "secondary",
      features: [
        {
          icon: GraduationCap,
          title: "Bepul kurslar",
          description: "IT, ingliz tili, kasb-hunar kurslari — barchasi bepul",
          details: "Yoshlar uchun IT, ingliz tili, grafik dizayn, marketing va boshqa yo'nalishlarda bepul o'quv kurslari. Kurslar onlayn va oflayn formatda o'tkaziladi."
        },
        {
          icon: Calendar,
          title: "90 kunlik reja",
          description: "Individual skill-rejalar va o'sish yo'lxaritasi",
          details: "Har bir yosh uchun shaxsiy rivojlanish rejasi tuziladi. 90 kun davomida mentor yordamida yangi ko'nikmalarni o'zlashtirasiz."
        },
        {
          icon: UserCheck,
          title: "Mentorlik",
          description: "Tajribali mutaxassislar bilan aloqa va maslahatlar",
          details: "Sohangizda tajribali mutaxassislar bilan bog'laning, maslahat oling va karyerangizni rejalashtiring."
        },
        {
          icon: Award,
          title: "Sertifikatlar",
          description: "Kurslarni tugatganlik to'g'risida rasmiy sertifikatlar",
          details: "Kurslarni muvaffaqiyatli tugatganingizda rasmiy sertifikat olasiz. Bu sizning rezyumengizda muhim qo'shimcha bo'ladi."
        }
      ]
    },
    {
      id: "bandlik",
      title: "Bandlik markazi",
      subtitle: "Ish topish oson bo'ldi",
      icon: Briefcase,
      color: "accent",
      features: [
        {
          icon: Briefcase,
          title: "Ish o'rinlari",
          description: "Mahalladagi ish beruvchilar bazasi va vakansiyalar",
          details: "Mahallangiz va atrofdagi barcha bo'sh ish o'rinlari, vakansiyalar va ish takliflari. Filtrlash va qidirish imkoniyati mavjud."
        },
        {
          icon: Wrench,
          title: "Ustalar ro'yxati",
          description: "Elektrik, santexnik, tikuvchi va boshqa ustalar",
          details: "Mahallada xizmat ko'rsatuvchi ustalar ro'yxati: elektriklar, santexniklar, tikuvchilar, ta'mirchilar va boshqalar."
        },
        {
          icon: Clock,
          title: "Kunlik ish",
          description: "Halol kunlik mehnat imkoniyatlari",
          details: "Kunlik ish qidiryapsizmi? Bu yerda siz kunlik haq evaziga bajariladigan ishlarni topishingiz mumkin."
        },
        {
          icon: Users,
          title: "Xizmatlar",
          description: "'Ishchi kerak', 'Uy tozalash', 'Bolalar bilan yurish'",
          details: "Turli xizmatlarni taklif qilish yoki topish: uy tozalash, bolalar bilan ishlash, yuk tashish va boshqalar."
        }
      ]
    },
    {
      id: "ai",
      title: "AI Yordamchi",
      subtitle: "Sun'iy intellekt sizga yordam beradi",
      icon: Bot,
      color: "info",
      features: [
        {
          icon: HelpCircle,
          title: "Kasb tanlash",
          description: "'Menga qaysi kasb mos?' — AI tahlil qilib javob beradi",
          details: "Sun'iy intellekt sizning qiziqishlaringiz va ko'nikmalaringizni tahlil qilib, eng mos kasblarni tavsiya qiladi."
        },
        {
          icon: Award,
          title: "Grant topish",
          description: "'Qanday grantlar bor?' — barcha imkoniyatlar ro'yxati",
          details: "AI sizga mos grantlar, stipendiyalar va moliyaviy yordam dasturlarini topishda yordam beradi."
        },
        {
          icon: HeartHandshake,
          title: "Yordam yo'llari",
          description: "'Qayerdan yordam olaman?' — tegishli tashkilotlar",
          details: "Sizning vaziyatingizga mos yordam ko'rsatuvchi tashkilotlar va dasturlarni toping."
        },
        {
          icon: Bot,
          title: "24/7 xizmat",
          description: "Istalgan vaqtda savol bering — tezkor javob oling",
          details: "AI yordamchi 24 soat, 7 kun davomida sizning savollaringizga javob berishga tayyor."
        }
      ]
    },
    {
      id: "ijtimoiy",
      title: "Ijtimoiy yordam",
      subtitle: "Shaffoflik va mehr-oqibat",
      icon: Heart,
      color: "destructive",
      features: [
        {
          icon: Gift,
          title: "Shaffof ehson",
          description: "Ehson va yordamlarni shaffof kuzatish imkoniyati",
          details: "Barcha ehsonlar va yordamlar shaffof tarzda kuzatiladi. Kim qancha yordam berganini va kimga yordam ko'rsatilganini ko'ring."
        },
        {
          icon: Users,
          title: "Ehtiyojmandlar",
          description: "Yolg'iz keksalar va ehtiyojmandlar ro'yxati",
          details: "Mahallada yordamga muhtoj bo'lgan yolg'iz keksalar, nogironlar va kam ta'minlangan oilalar haqida ma'lumot."
        },
        {
          icon: Heart,
          title: "Ko'ngillilar",
          description: "Volontyorlar harakati va xayriya ishlari",
          details: "Volontyor bo'lishni xohlaysizmi? Ko'ngilli yordamchilar safiga qo'shiling va ezgulik qiling."
        },
        {
          icon: HeartHandshake,
          title: "Hamkorlik",
          description: "Homiylar va xayriya tashkilotlari bilan aloqa",
          details: "Xayriya tashkilotlari va homiylar bilan hamkorlik qiling, birgalikda ko'proq yordam ko'rsating."
        }
      ]
    }
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; text: string; border: string; iconBg: string }> = {
      primary: {
        bg: "bg-primary/5",
        text: "text-primary",
        border: "border-primary/20",
        iconBg: "bg-primary/10"
      },
      secondary: {
        bg: "bg-secondary/5",
        text: "text-secondary",
        border: "border-secondary/20",
        iconBg: "bg-secondary/10"
      },
      accent: {
        bg: "bg-accent/5",
        text: "text-accent",
        border: "border-accent/20",
        iconBg: "bg-accent/10"
      },
      info: {
        bg: "bg-info/5",
        text: "text-info",
        border: "border-info/20",
        iconBg: "bg-info/10"
      },
      destructive: {
        bg: "bg-destructive/5",
        text: "text-destructive",
        border: "border-destructive/20",
        iconBg: "bg-destructive/10"
      }
    };
    return colors[color] || colors.primary;
  };

  const handleCardClick = (section: Section, featureTitle?: string) => {
    // Navigate based on section and feature
    const routes: Record<string, string> = {
      'aholi': '/help-request',
      'yoshlar': '/youth/courses',
      'bandlik': '/employment',
      'ai': '/category/ai',
      'ijtimoiy': '/social-help'
    };
    
    // Special cases for specific features
    if (section.id === 'aholi') {
      if (featureTitle === "E'lonlar") {
        navigate('/category/aholi');
      } else if (featureTitle === "Yordam so'rash" || featureTitle === "Muammolarni bildirish") {
        navigate('/help-request');
      } else {
        navigate('/category/aholi');
      }
    } else {
      navigate(routes[section.id] || `/category/${section.id}`);
    }
  };

  const handleSlide = (sectionId: string, direction: 'prev' | 'next', totalItems: number) => {
    setSliderIndices(prev => {
      const current = prev[sectionId] || 0;
      if (direction === 'next') {
        return { ...prev, [sectionId]: Math.min(current + 1, totalItems - 1) };
      }
      return { ...prev, [sectionId]: Math.max(current - 1, 0) };
    });
  };

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {sections.map((section) => {
          const colorClasses = getColorClasses(section.color);
          const currentIndex = sliderIndices[section.id] || 0;
          
          return (
            <div key={section.id} id={section.id} className="mb-24 last:mb-0">
              {/* Section Header */}
              <div className="text-center mb-12">
                <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-full ${colorClasses.bg} ${colorClasses.border} border mb-6`}>
                  <section.icon className={`w-6 h-6 ${colorClasses.text}`} />
                  <span className={`font-semibold ${colorClasses.text}`}>{section.title}</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  {section.title}
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  {section.subtitle}
                </p>
              </div>

              <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-6">
                {section.features.map((feature, index) => (
                  <Card 
                    key={feature.title}
                    className="card-hover border-border/50 bg-card cursor-pointer"
                    style={{ animationDelay: `${index * 0.1}s` }}
                    onClick={() => handleCardClick(section, feature.title)}
                  >
                    <CardHeader>
                      <div className={`w-12 h-12 rounded-xl ${colorClasses.iconBg} flex items-center justify-center mb-4`}>
                        <feature.icon className={`w-6 h-6 ${colorClasses.text}`} />
                      </div>
                      <CardTitle className="text-lg text-foreground font-semibold">{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-muted-foreground">
                        {feature.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Mobile Slider */}
              <div className="md:hidden relative">
                <div className="overflow-hidden">
                  <div 
                    className="flex transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                  >
                    {section.features.map((feature, index) => (
                      <div key={feature.title} className="w-full flex-shrink-0 px-2">
                        <Card 
                          className="card-hover border-border/50 bg-card cursor-pointer"
                          onClick={() => handleCardClick(section, feature.title)}
                        >
                          <CardHeader>
                            <div className={`w-12 h-12 rounded-xl ${colorClasses.iconBg} flex items-center justify-center mb-4`}>
                              <feature.icon className={`w-6 h-6 ${colorClasses.text}`} />
                            </div>
                            <CardTitle className="text-lg text-foreground font-semibold">{feature.title}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <CardDescription className="text-muted-foreground">
                              {feature.description}
                            </CardDescription>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Slider Navigation */}
                <div className="flex items-center justify-center gap-4 mt-4">
                  <button
                    onClick={() => handleSlide(section.id, 'prev', section.features.length)}
                    disabled={currentIndex === 0}
                    className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                      currentIndex === 0 
                        ? 'border-border text-muted-foreground' 
                        : `${colorClasses.border} ${colorClasses.text} hover:${colorClasses.bg}`
                    } transition-colors`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  
                  {/* Dots */}
                  <div className="flex gap-2">
                    {section.features.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setSliderIndices(prev => ({ ...prev, [section.id]: index }))}
                        className={`w-2 h-2 rounded-full transition-all ${
                          index === currentIndex 
                            ? `w-6 ${colorClasses.text.replace('text-', 'bg-')}` 
                            : 'bg-border'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={() => handleSlide(section.id, 'next', section.features.length)}
                    disabled={currentIndex === section.features.length - 1}
                    className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                      currentIndex === section.features.length - 1 
                        ? 'border-border text-muted-foreground' 
                        : `${colorClasses.border} ${colorClasses.text} hover:${colorClasses.bg}`
                    } transition-colors`}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FeaturesSection;
