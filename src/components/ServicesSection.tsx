import { Link } from "react-router-dom";
import { 
  Users, 
  GraduationCap, 
  Briefcase, 
  Heart, 
  ShoppingBag, 
  Clock, 
  Bot,
  Wrench
} from "lucide-react";

const services = [
  {
    title: "Aholi uchun",
    description: "Ijtimoiy yordam va maslahat",
    icon: Users,
    href: "/category/aholi",
    color: "bg-blue-500",
  },
  {
    title: "Yoshlar kurslari",
    description: "Bepul ta'lim imkoniyatlari",
    icon: GraduationCap,
    href: "/yoshlar-kurslari",
    color: "bg-green-500",
  },
  {
    title: "Bandlik",
    description: "Ish topish imkoniyatlari",
    icon: Briefcase,
    href: "/bandlik",
    color: "bg-purple-500",
  },
  {
    title: "Ijtimoiy yordam",
    description: "Muhtojlarga yordam",
    icon: Heart,
    href: "/ijtimoiy-yordam",
    color: "bg-rose-500",
  },
  {
    title: "Online do'kon",
    description: "Mahalliy mahsulotlar",
    icon: ShoppingBag,
    href: "/#bozor",
    color: "bg-amber-500",
  },
  {
    title: "Online navbat",
    description: "Navbat olish tizimi",
    icon: Clock,
    href: "/navbat",
    color: "bg-teal-500",
  },
  {
    title: "AI Yordamchi",
    description: "Sun'iy intellekt yordami",
    icon: Bot,
    href: "/#ai",
    color: "bg-indigo-500",
  },
  {
    title: "Usta xizmatlari",
    description: "Professional ustalar",
    icon: Wrench,
    href: "/category/ustalar",
    color: "bg-orange-500",
  },
];

const ServicesSection = () => {
  return (
    <section id="xizmatlar" className="py-12 sm:py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            Bizning xizmatlar
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
            Smart Mahalla platformasida mavjud barcha xizmatlar
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {services.map((service) => (
            <Link
              key={service.title}
              to={service.href}
              className="group bg-card rounded-xl p-4 border border-border hover:border-primary/30 hover:shadow-md transition-all duration-200 active:scale-[0.98]"
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 ${service.color} rounded-lg flex items-center justify-center mb-3`}>
                <service.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h3 className="font-semibold text-sm sm:text-base text-foreground mb-1 group-hover:text-primary transition-colors">
                {service.title}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                {service.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
