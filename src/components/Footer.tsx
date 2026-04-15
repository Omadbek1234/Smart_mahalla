import { Phone, Mail, MapPin, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { memo } from "react";

const footerLinks = {
  platform: [
    { label: "Aholi uchun", href: "/category/aholi" },
    { label: "Yoshlar kurslari", href: "/yoshlar-kurslari" },
    { label: "Bandlik", href: "/bandlik" },
    { label: "Ijtimoiy yordam", href: "/ijtimoiy-yordam" },
  ],
  resources: [
    { label: "Murojaat qilish", href: "/murojaat" },
    { label: "Online navbat", href: "/navbat" },
  ],
};

const Footer = memo(() => {
  return (
    <footer className="bg-foreground text-background">
      {/* Newsletter Section */}
      <div className="border-b border-background/10">
        <div className="container mx-auto px-4 py-8 sm:py-10">
          <div className="max-w-xl mx-auto text-center">
            <h3 className="text-lg sm:text-xl font-bold mb-2">Yangiliklar va e'lonlardan xabardor bo'ling</h3>
            <p className="text-sm text-background/70 mb-4">
              Email manzilingizni qoldiring
            </p>
            <div className="flex gap-2">
              <Input 
                placeholder="Email manzilingiz" 
                className="bg-background/10 border-background/20 text-background placeholder:text-background/50 h-10 text-sm"
              />
              <Button variant="accent" size="sm" className="gap-1.5 shrink-0">
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Obuna</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-8 sm:py-10">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">SM</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">Smart Mahalla</h4>
                <p className="text-xs text-background/60">Raqamli ekotizim</p>
              </div>
            </div>
            <p className="text-xs text-background/70 mb-3">
              Aholi, yoshlar va tadbirkorlar uchun yagona platforma.
            </p>
            <div className="flex gap-2">
              <a href="#" className="w-8 h-8 rounded-lg bg-background/10 hover:bg-background/20 flex items-center justify-center transition-colors" aria-label="Telegram">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-semibold text-sm mb-3">Platforma</h4>
            <ul className="space-y-2">
              {footerLinks.platform.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-xs text-background/70 hover:text-background transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-sm mb-3">Resurslar</h4>
            <ul className="space-y-2">
              {footerLinks.resources.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-xs text-background/70 hover:text-background transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-sm mb-3">Bog'lanish</h4>
            <ul className="space-y-2">
              <li>
                <a href="tel:+998711234567" className="flex items-center gap-2 text-xs text-background/70 hover:text-background transition-colors">
                  <Phone className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="truncate">+998 71 123 45 67</span>
                </a>
              </li>
              <li>
                <a href="mailto:info@smartmahalla.uz" className="flex items-center gap-2 text-xs text-background/70 hover:text-background transition-colors">
                  <Mail className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="truncate">info@smartmahalla.uz</span>
                </a>
              </li>
              <li>
                <span className="flex items-center gap-2 text-xs text-background/70">
                  <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="truncate">Toshkent, O'zbekiston</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-background/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between text-xs text-background/60">
            <p>© 2026 Smart Mahalla</p>
            <span>🇺🇿</span>
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;
