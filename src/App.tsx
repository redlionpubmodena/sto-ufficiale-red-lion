import { motion, useScroll, useTransform } from "motion/react";
import { Beer, Utensils, MapPin, Phone, Clock, Instagram, Facebook, ChevronDown, MessageCircle, Calendar, Star, ExternalLink, Music, Trophy, Users, PartyPopper, Tv, Menu, X } from "lucide-react";
import { INFO, EVENTS as STATIC_EVENTS, TODAY_EVENT, MENU_LINK, BOOKING_LINK, EVERY_DAY } from "./constants";
import React, { useState, useEffect } from "react";
import { getTodayMatches, FootballMatch } from "./services/geminiService";

interface Event {
  date: string;
  isToday: boolean;
  title: string;
  type: string;
  details: string[];
}

const SectionTitle = ({ children, subtitle, light = false }: { children: React.ReactNode; subtitle?: string; light?: boolean }) => (
  <div className="mb-12 text-center">
    <h2 className={`font-serif text-4xl md:text-5xl mb-2 ${light ? 'text-amber-500' : 'text-amber-900'}`}>{children}</h2>
    {subtitle && <p className={`${light ? 'text-stone-400' : 'text-amber-700/60'} uppercase tracking-widest text-sm font-medium`}>{subtitle}</p>}
    <div className="w-24 h-1 bg-amber-600 mx-auto mt-4" />
  </div>
);

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "Red Lion Pub", href: "#about" },
    { name: "Programmazione", href: "#programmazione" },
    { name: "Menù", href: MENU_LINK, external: true },
    { name: "Contatti", href: "#contatti" },
  ];

  return (
    <>
      <nav className={`fixed top-0 left-0 w-full z-[60] transition-all duration-300 ${isScrolled || isMenuOpen ? "bg-stone-950/95 backdrop-blur-md py-3 shadow-xl" : "bg-transparent py-5"}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center">
          <a href="#home" className="flex items-center gap-2 group">
            <Beer className="w-7 h-7 md:w-8 md:h-8 text-amber-500 group-hover:rotate-12 transition-transform" />
            <span className="font-serif text-xl md:text-2xl text-white tracking-tighter">Red Lion</span>
          </a>
          
          {/* Desktop Links */}
          <div className="hidden md:flex gap-8">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href} 
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="text-stone-300 hover:text-amber-500 transition-colors text-sm font-medium uppercase tracking-widest flex items-center gap-1"
              >
                {link.name}
                {link.external && <ExternalLink className="w-3 h-3" />}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <a 
              href={BOOKING_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-1.5 md:px-5 md:py-2 rounded-full text-xs md:text-sm font-bold transition-all shadow-lg shadow-amber-900/40"
            >
              Prenota
            </a>
            
            {/* Mobile Toggle */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-white p-1 hover:bg-white/10 rounded-lg transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <motion.div 
        initial={false}
        animate={{ 
          x: isMenuOpen ? 0 : "100%",
          opacity: isMenuOpen ? 1 : 0
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed inset-0 z-[55] bg-stone-950 md:hidden flex flex-col pt-24 px-8"
      >
        <div className="flex flex-col gap-6">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              onClick={() => setIsMenuOpen(false)}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              className="text-stone-200 hover:text-amber-500 text-2xl font-serif tracking-tight flex items-center justify-between border-b border-white/10 pb-4"
            >
              {link.name}
              {link.external ? <ExternalLink className="w-5 h-5 opacity-50" /> : <ChevronDown className="w-5 h-5 -rotate-90 opacity-50" />}
            </a>
          ))}
        </div>
        
        <div className="mt-auto mb-12 space-y-6">
          <div className="flex gap-6 justify-center">
            <a href="https://www.instagram.com/redlionpubmodena/" target="_blank" rel="noopener noreferrer" className="text-stone-400 hover:text-amber-500"><Instagram className="w-6 h-6" /></a>
            <a href="https://www.facebook.com/redlionpubmodena/" target="_blank" rel="noopener noreferrer" className="text-stone-400 hover:text-amber-500"><Facebook className="w-6 h-6" /></a>
          </div>
          <p className="text-center text-stone-500 text-xs uppercase tracking-widest">Red Lion Pub Modena</p>
        </div>
      </motion.div>
    </>
  );
};

const EventIcon = ({ type, size = 20 }: { type?: string; size?: number }) => {
  switch (type) {
    case "Music": return <Music size={size} />;
    case "Sports": return <Trophy size={size} />;
    case "Quiz": return <Tv size={size} />;
    case "Social": return <Users size={size} />;
    default: return <PartyPopper size={size} />;
  }
};

export default function App() {
  const [events, setEvents] = useState<Event[]>(STATIC_EVENTS);
  const [loadingMatches, setLoadingMatches] = useState(true);

  useEffect(() => {
    async function fetchMatches() {
      const matches = await getTodayMatches();
      if (matches.length > 0) {
        const todayStr = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
        const footballEvents: Event[] = matches.map(match => ({
          date: todayStr.charAt(0).toUpperCase() + todayStr.slice(1),
          isToday: true,
          title: `${match.homeTeam} vs ${match.awayTeam}`,
          type: "Sports",
          details: [
            `Inizio ore ${match.time}`,
            match.competition,
            "Vieni a vederla da noi!"
          ]
        }));

        setEvents(prev => {
          // Remove existing today events that might be football to avoid duplicates if re-fetching
          const otherEvents = prev.filter(e => !e.isToday || e.type !== "Sports");
          return [...footballEvents, ...otherEvents].sort((a, b) => (a.isToday === b.isToday) ? 0 : a.isToday ? -1 : 1);
        });
      }
      setLoadingMatches(false);
    }

    fetchMatches();
  }, []);

  return (
    <div className="min-h-screen bg-[#fdfaf6] text-stone-900 font-sans selection:bg-amber-200 scroll-smooth">
      <Navbar />

      {/* Hero Section */}
      <header id="home" className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://i.postimg.cc/KvqMznkk/red-19-9-25-DSC1107.jpg"
            alt="Red Lion Pub Home"
            className="w-full h-full object-cover scale-105 brightness-50"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center px-4"
        >
          <div className="mb-6 inline-block p-4 border-2 border-amber-500 rounded-full bg-black/20 backdrop-blur-sm">
            <Beer className="w-12 h-12 text-amber-500" />
          </div>
          <h1 className="font-serif text-7xl md:text-9xl text-white mb-4 tracking-tighter">
            Red Lion <span className="text-amber-500 italic">Pub</span>
          </h1>
          <p className="text-xl md:text-2xl text-stone-200 font-light tracking-wide max-w-2xl mx-auto mb-8">
            L'autentica atmosfera del pub inglese nel cuore di Modena.
          </p>
          
          {/* Today's Event Box */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-amber-600/90 backdrop-blur-md p-6 rounded-3xl max-w-md mx-auto mb-10 border border-amber-400/30 shadow-2xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <Star className="w-20 h-20 text-white" />
            </div>
            <div className="relative z-10">
              <motion.span 
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="bg-white/20 text-white text-[10px] uppercase tracking-[0.2em] font-bold px-3 py-1 rounded-full mb-3 inline-block"
              >
                Non perderti questo OGGI!
              </motion.span>
              <h3 className="text-2xl font-serif text-white mb-1">{TODAY_EVENT.title}</h3>
              <p className="text-amber-50 text-sm mb-4 font-light">{TODAY_EVENT.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-white/80 text-xs font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {TODAY_EVENT.time}
                </span>
                <motion.a 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  href={BOOKING_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white text-amber-700 px-6 py-2 rounded-full text-sm font-bold hover:bg-amber-50 transition-colors shadow-md"
                >
                  Prenota Ora
                </motion.a>
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href={MENU_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-md rounded-full transition-all font-medium tracking-wide flex items-center gap-2"
            >
              Consulta il Menù <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </motion.div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50"
        >
          <ChevronDown className="w-8 h-8" />
        </motion.div>
      </header>

      {/* About Section */}
      <section id="about" className="py-24 px-4 max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
        <div className="space-y-6">
          <SectionTitle subtitle="La nostra storia">Red Lion Pub</SectionTitle>
          <div className="space-y-6 text-lg text-stone-600 leading-relaxed">
            <p>
              Dal 1995, il Red Lion Pub è molto più di un semplice locale: è il punto di riferimento a Modena per chi ama la buona birra, la vera convivialità e le serate passate in ottima compagnia. ✨
            </p>
            <div>
              <p className="font-bold text-[#4a2c1a] mb-2">🍺 L'Atmosfera: Come in un vero pub londinese</p>
              <p>
                Varcare le nostre porte significa fare un piccolo viaggio oltremanica. ✈️ Ti accoglierà un ambiente caldo, avvolgente e autentico: tra i dettagli in legno scuro e l'energia della sala, respirerai esattamente la stessa magica atmosfera di un tradizionale pub di Londra. È il rifugio perfetto per staccare la spina dopo il lavoro o per fare festa nel weekend.
              </p>
            </div>
            <div>
              <p className="font-bold text-[#4a2c1a] mb-2">🍔 Non solo birra: Una cucina che unisce due mondi</p>
              <p>
                Al nostro bancone troverai sempre un'attenta selezione di birre alla spina, spillate a regola d'arte. Ma la vera sorpresa ti aspetta a tavola! 🤤 La nostra cucina porta in scena i grandi classici della tradizione anglosassone, rivisitati con cura utilizzando esclusivamente ingredienti locali di altissima qualità. Dallo street food ai piatti più strutturati, uniamo il meglio dei due mondi per offrirti un'esperienza di gusto unica.
              </p>
            </div>
            <p className="font-medium italic text-amber-800">
              La tua serata, al top, inizia da qui. Ti aspettiamo!
            </p>
          </div>
          <div className="pt-4 flex gap-8">
            <div className="text-center">
              <div className="text-3xl font-serif text-amber-800">20+</div>
              <div className="text-sm text-stone-500 uppercase tracking-tighter">Birre alla spina</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-serif text-amber-800">150+</div>
              <div className="text-sm text-stone-500 uppercase tracking-tighter">Posti a sedere</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-serif text-amber-800">25+</div>
              <div className="text-sm text-stone-500 uppercase tracking-tighter">Anni di storia</div>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl rotate-2">
            <img 
              src="https://i.postimg.cc/8zSq7r2S/red-19-9-25-DSC1150.jpg" 
              alt="Red Lion Pub Interno" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -bottom-8 -left-8 w-48 h-48 rounded-2xl overflow-hidden shadow-xl -rotate-3 border-4 border-white">
            <img 
              src="https://i.postimg.cc/6pc1TbV0/red-19-9-25-DSC1140.jpg" 
              alt="Red Lion Pub Dettaglio" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* Programming Section */}
      <section id="programmazione" className="py-24 bg-amber-50">
        <div className="max-w-6xl mx-auto px-4">
          <SectionTitle subtitle="Cosa succede al Red">Programmazione Settimanale</SectionTitle>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {/* Every Day Card */}
            <motion.div 
              whileHover={{ y: -5 }}
              className="group bg-white p-8 rounded-[2.5rem] shadow-lg border-4 border-[#4a2c1a] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 group-hover:scale-125 transition-all duration-500 translate-x-4 -translate-y-4">
                <Clock className="w-40 h-40 text-[#4a2c1a]" />
              </div>
              <div className="text-amber-600 font-bold text-xs uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <Star className="w-4 h-4" /> SEMPRE ATTIVO
              </div>
              <h4 className="text-3xl font-serif text-[#4a2c1a] mb-6">{EVERY_DAY.title}</h4>
              <ul className="space-y-4">
                {EVERY_DAY.details.map((detail, i) => (
                  <li key={i} className="flex gap-3 text-stone-700 leading-tight">
                    <span className="text-amber-600 font-bold">•</span>
                    <span className={detail.includes("HAPPY HOUR") || detail.includes("10€") ? "font-bold text-[#4a2c1a]" : ""}>
                      {detail}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Weekly Events */}
            {events.map((event, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                className={`group bg-white p-8 rounded-[2.5rem] shadow-lg border-4 border-[#4a2c1a] relative overflow-hidden ${event.isToday ? 'ring-4 ring-amber-400 ring-offset-4' : ''}`}
              >
                <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 group-hover:scale-125 transition-all duration-500 translate-x-4 -translate-y-4">
                  <div className="text-[#4a2c1a]">
                    <EventIcon type={event.type} size={160} />
                  </div>
                </div>
                <div className="flex justify-between items-start mb-4">
                  <div className="text-amber-600 font-bold text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> {event.date}
                  </div>
                  {event.isToday && (
                    <span className="bg-amber-600 text-white text-[10px] font-black px-3 py-1 rounded-full animate-pulse">
                      OGGI!
                    </span>
                  )}
                </div>
                <h4 className="text-3xl font-serif text-[#4a2c1a] mb-6">{event.title}</h4>
                <div className="space-y-4">
                  {event.details.map((detail, idx) => (
                    <p key={idx} className={`text-stone-700 leading-relaxed ${idx === 0 ? 'font-bold text-[#4a2c1a] flex items-center gap-2' : ''}`}>
                      {idx === 0 && <Clock className="w-4 h-4 text-amber-600" />}
                      {detail}
                    </p>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="flex justify-center">
            <motion.a 
              whileHover={{ scale: 1.05, backgroundColor: "#15803d" }}
              whileTap={{ scale: 0.95 }}
              href={BOOKING_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-600 text-white px-10 py-5 rounded-full text-lg font-bold shadow-xl flex items-center gap-3 transition-colors"
            >
              <MessageCircle className="w-6 h-6" /> Prenota tramite WhatsApp
            </motion.a>
          </div>
        </div>
      </section>

      {/* Info & Contact */}
      <section id="contatti" className="py-24 px-4 bg-[#fdfaf6]">
        <div className="max-w-6xl mx-auto">
          <SectionTitle subtitle="Vieni a trovarci">Contatti & Dove Siamo</SectionTitle>
          
          <div className="grid md:grid-cols-2 gap-16">
            <div className="space-y-8">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100">
                <h3 className="text-2xl font-serif text-amber-900 mb-6 flex items-center gap-2">
                  <MessageCircle className="w-6 h-6" /> Parla con noi
                </h3>
                <div className="grid gap-4">
                  <a 
                    href={`https://wa.me/${INFO.whatsapp}`} 
                    className="flex items-center justify-between p-4 bg-green-50 hover:bg-green-100 text-green-700 rounded-2xl transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <MessageCircle className="w-6 h-6" />
                      <span className="font-bold">Richiedi info</span>
                    </div>
                    <span className="text-sm font-medium">{INFO.whatsapp}</span>
                  </a>
                  <a 
                    href={`tel:${INFO.phone}`} 
                    className="flex items-center justify-between p-4 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-2xl transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <Phone className="w-6 h-6" />
                      <span className="font-bold">Chiamaci</span>
                    </div>
                    <span className="text-sm font-medium">{INFO.phone}</span>
                  </a>
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100">
                <h3 className="text-2xl font-serif text-amber-900 mb-6 flex items-center gap-2">
                  <Clock className="w-6 h-6" /> Orari
                </h3>
                <div className="space-y-3">
                  {INFO.hours.map((h, i) => (
                    <div key={i} className="flex justify-between text-stone-600 border-b border-stone-50 pb-2">
                      <span>{h.day}</span>
                      <span className="font-medium">{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100 h-full">
                <h3 className="text-2xl font-serif text-amber-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-6 h-6" /> La nostra posizione
                </h3>
                <p className="text-stone-600 mb-6">{INFO.address}</p>
                <div className="aspect-square rounded-2xl overflow-hidden bg-stone-200 grayscale opacity-90 hover:grayscale-0 transition-all border border-stone-100">
                  <iframe 
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2836.438780377488!2d10.90263387667793!3d44.64939797107223!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x477fef69b6f6f6f7%3A0x7f0f0f0f0f0f0f0f!2sVia%20Rainusso%2C%2068%2C%2041124%20Modena%20MO!5e0!3m2!1sit!2sit!4v1711620000000!5m2!1sit!2sit" 
                    width="100%" 
                    height="100%" 
                    style={{ border: 0 }} 
                    allowFullScreen 
                    loading="lazy" 
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-stone-950 text-stone-500 text-center text-sm border-t border-stone-900">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-center items-center gap-2 mb-4 text-amber-500/50">
            <Beer className="w-4 h-4" />
            <span className="font-serif italic tracking-widest uppercase text-xs">Red Lion Pub Modena</span>
          </div>
          <p>&copy; {new Date().getFullYear()} Red Lion Pub Modena. Tutti i diritti riservati.</p>
          <p className="mt-2 text-stone-700">Bevete responsabilmente.</p>
          <div className="flex justify-center gap-6 mt-6">
            <a href="https://www.instagram.com/redlionpubmodena/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-500 transition-colors"><Instagram className="w-5 h-5" /></a>
            <a href="https://www.facebook.com/redlionpubmodena/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-500 transition-colors"><Facebook className="w-5 h-5" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
