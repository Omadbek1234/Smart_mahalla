import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Briefcase, GraduationCap } from "lucide-react";

const stats = [
  { number: "500+", label: "Mahallalar", icon: Users },
  { number: "10,000+", label: "Foydalanuvchilar", icon: Users },
  { number: "1,000+", label: "Ish o'rinlari", icon: Briefcase },
  { number: "50+", label: "Bepul kurslar", icon: GraduationCap },
];

const HeroSection = () => {
  return (
    <section id="home" className="relative min-h-[85vh] flex items-center justify-center bg-gradient-to-b from-muted/50 to-background">
      <div className="container mx-auto px-4 pt-20 pb-12 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent/20 rounded-full text-accent mb-6">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-xs sm:text-sm font-medium">2026 — Mahallani rivojlantirish yili</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4">
            Smart Mahalla
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl font-medium text-foreground/70 mb-4">
            Raqamli mahalla ekotizimi
          </p>

          {/* Description */}
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-xl mx-auto mb-8 px-2">
            Aholi, yoshlar va tadbirkorlar uchun yagona platforma. Axborot, ta'lim, ish va yordam — barchasi bitta joyda.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
            <Button variant="hero" size="lg" className="w-full sm:w-auto gap-2">
              Boshlash
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="heroOutline" size="lg" className="w-full sm:w-auto gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
              </svg>
              Telegram Bot
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-card/80 rounded-xl p-3 sm:p-4 border border-border"
              >
                <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary mx-auto mb-1" />
                <div className="text-lg sm:text-xl md:text-2xl font-bold text-foreground">{stat.number}</div>
                <div className="text-xs sm:text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
