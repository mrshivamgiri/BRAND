import { useState, useEffect } from "react";
import { User, Template } from "../types";
import { motion } from "motion/react";
import {
  ArrowRight, CheckCircle2, Zap, Layout as LayoutIcon, Download,
  Star, Search, Calendar, ChevronRight, Users, TrendingUp,
  DollarSign, MessageSquare, Quote, Smartphone, Globe, ShieldCheck,
  Grid, Plus
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";

interface HomeProps {
  login: (email: string, name: string, role?: string) => Promise<void>;
  user: User | null;
  loading?: boolean;
}

export default function Home({ login, user, loading: globalLoading }: HomeProps) {
  const [showLogin, setShowLogin] = useState(false);
  const [loginRole, setLoginRole] = useState<"user" | "designer">("user");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [templateSearch, setTemplateSearch] = useState("");
  const navigate = useNavigate();

  const fetchTemplates = () => {
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data) => setTemplates(Array.isArray(data) ? data : []));
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  // Real-time updates: poll every 20s and refetch when window regains focus (e.g. after designer publishes)
  useEffect(() => {
    const interval = setInterval(fetchTemplates, 20000);
    const onFocus = () => fetchTemplates();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const searchLower = templateSearch.trim().toLowerCase();
  const filteredTemplates = searchLower
    ? templates.filter(
      (t) =>
        t.name?.toLowerCase().includes(searchLower) ||
        t.category?.toLowerCase().includes(searchLower) ||
        (Array.isArray(t.tags) && t.tags.some((tag: string) => tag?.toLowerCase().includes(searchLower)))
    )
    : templates;

  const templatesByCategory = filteredTemplates.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = [];
    acc[t.category].push(t);
    return acc;
  }, {} as Record<string, Template[]>);

  const orderedSectionKeys = Object.keys(templatesByCategory).sort((a, b) => {
    const order = ["Daily Post", "Festival", "Business", "Hiring", "Birthday", "Greetings", "Motivational", "Education", "Event", "Trending", "Real Estate", "Solar"];
    const ai = order.indexOf(a);
    const bi = order.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.localeCompare(b);
  });

  const handleAction = (role?: "user" | "designer") => {
    if (user) {
      if (role === "designer" && user.role !== "designer" && user.role !== "admin") {
        setShowLogin(true);
        setLoginRole("designer");
      } else {
        navigate(user.role === "designer" || user.role === "admin" ? "/designer" : "/dashboard");
      }
    } else {
      setShowLogin(true);
      setLoginRole(role === "designer" ? "designer" : "user");
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      alert("Please enter your email.");
      return;
    }
    setLoading(true);
    await login(email.trim(), name.trim() || email.split("@")[0], loginRole);
    setLoading(false);
    setShowLogin(false);
    setEmail("");
    setName("");
    setTimeout(() => navigate(loginRole === "designer" ? "/designer" : "/dashboard"), 0);
  };

  const festivals = [
    { day: "21", month: "Feb", title: "International Mother Language Day", date: "21 February, 2026" },
    { day: "21", month: "Feb", title: "Sir Shanti Swaroop Bhatnagar Jayanti", date: "21 February, 2026" },
    { day: "21", month: "Feb", title: "Taj Mahotsav", date: "21 February, 2026" },
    { day: "21", month: "Feb", title: "Om Prakash Punyatithi", date: "21 February, 2026" },
    { day: "21", month: "Feb", title: "Vishnu Deo Sai Birthday", date: "21 February, 2026" },
    { day: "22", month: "Feb", title: "World Thinking Day", date: "22 February, 2026" },
    { day: "22", month: "Feb", title: "Kasturba Gandhi Punyatithi", date: "22 February, 2026" },
    { day: "22", month: "Feb", title: "Abul Kalam Azad Punyatithi", date: "22 February, 2026" },
    { day: "23", month: "Feb", title: "Gadge Maharaj Jayanti", date: "23 February, 2026" },
    { day: "23", month: "Feb", title: "Baba Hardev Singh Jayanti", date: "23 February, 2026" },
    { day: "24", month: "Feb", title: "Central Excise Day", date: "24 February, 2026" },
    { day: "24", month: "Feb", title: "Jayaram Jayalalithaa Jayanti", date: "24 February, 2026" },
    { day: "25", month: "Feb", title: "Shahid Kapoor - Birthday", date: "25 February, 2026" },
    { day: "25", month: "Feb", title: "Divya Bharti Janam Jayanti", date: "25 February, 2026" },
    { day: "26", month: "Feb", title: "Ahmedabad Foundation Day", date: "26 February, 2026" },
    { day: "26", month: "Feb", title: "Vinayak Damodar Savarkar Punyatithi", date: "26 February, 2026" },
  ];

  const testimonials = [
    { name: "P M Jewellers", location: "Ahmedabad", text: "Using BrandFlow has been a game-changer for my jewellery business. The gold rate templates keep my clients updated daily, while the offer templates boost my sales. The festival posts create engaging content, and the digital business card makes networking seamless and professional." },
    { name: "Sai Jewellers", location: "Himachal Pradesh", text: "BrandFlow has revolutionised my digital marketing strategy. The festival posts and offer templates have greatly enhanced my customer engagement. I particularly love the birthday templates, which allow me to connect with clients on a personal level, increasing loyalty and repeat business." },
    { name: "Payal Jewellers", location: "Dombivali, MH", text: "With BrandFlow, promoting my jewelry business online is effortless. The gold rate templates are a hit with my clients, and the NFC card feature adds a modern touch. The digital business card and birthday templates keep me connected with clients, fostering stronger relationships." },
    { name: "Parekh Jewellers", location: "Surat, Gujarat", text: "Thanks to BrandFlow, my jewellery business has seen tremendous growth. The offer templates and festival posts have significantly boosted customer interactions. The digital business card and NFC card features are incredibly convenient." },
    { name: "Rajat Gold", location: "MH", text: "BrandFlow has been instrumental in growing my jewelry business. The gold rate and offer templates keep my customers engaged, while the birthday templates add a personal touch. The digital business card is perfect for networking." },
    { name: "KIA Jewellery", location: "Surat", text: "I highly recommend BrandFlow for any jewellery business. The festival posts and offer templates are fantastic for promotions, and the gold rate templates keep clients informed. The NFC card and digital business card features are innovative tools." },
  ];

  return (
    <div className="bg-[#F8F9FA]">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-black/5 shadow-sm mb-8"
            >
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <span className="text-sm font-bold text-black">4.5 stars</span>
              <span className="text-sm text-black/40">66.9K Reviews</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-8xl font-bold tracking-tighter text-black leading-[0.9] mb-8"
            >
              DESIGN, BUILD & <br />
              <span className="animate-multicolor uppercase">GROW YOUR BUSINESS.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-black/60 max-w-3xl mx-auto mb-12 leading-relaxed"
            >
              An all-in-one marketing and branding solution tailored for every industry. Transform your business across all platforms and amplify lead generation with our powerful toolkit.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              {showLogin ? (
                <form onSubmit={handleLoginSubmit} className="bg-white rounded-2xl border border-black/10 p-6 shadow-xl w-full max-w-sm space-y-4">
                  <h3 className="font-bold text-black text-lg">Sign in</h3>
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/20 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/20 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setLoginRole("user")}
                      className={`flex-1 py-2 rounded-xl text-sm font-bold ${loginRole === "user" ? "bg-black text-white" : "bg-black/5 text-black/60"}`}
                    >
                      User
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoginRole("designer")}
                      className={`flex-1 py-2 rounded-xl text-sm font-bold ${loginRole === "designer" ? "bg-black text-white" : "bg-black/5 text-black/60"}`}
                    >
                      Designer
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" disabled={loading} className="flex-1 bg-black text-white py-3 rounded-xl font-bold text-sm hover:bg-black/80 disabled:opacity-50">
                      {loading ? "Signing in..." : "Sign in"}
                    </button>
                    <button type="button" onClick={() => setShowLogin(false)} className="px-4 py-3 rounded-xl border border-black/10 text-sm font-medium text-black/60 hover:bg-black/5">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <button
                    onClick={() => handleAction()}
                    disabled={globalLoading}
                    className="bg-black text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-black/80 transition-all shadow-2xl flex items-center gap-2 disabled:opacity-50"
                  >
                    {user ? "Go to Dashboard" : "Get Started"} <ArrowRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleAction("designer")}
                    disabled={globalLoading}
                    className="bg-white text-black px-10 py-4 rounded-2xl font-bold text-lg border border-black/10 hover:bg-black/5 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {user?.role === "designer" || user?.role === "admin" ? "Go to Studio" : "Login as Designer"}
                  </button>
                </>
              )}
            </motion.div>
          </div>

        </div>
      </section>

      {/* Real-time Templates Library */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-16">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-black/40 mb-4 flex items-center gap-2">
                <Grid className="w-4 h-4" /> Template Library
                <span className="text-[10px] normal-case font-normal text-black/30">— search by category, name or tags</span>
              </div>
              <h2 className="text-4xl font-bold text-black tracking-tight">Templates for your business.</h2>
            </div>
            <div className="flex gap-3 items-center flex-wrap">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/10 text-sm"
                />
              </div>
              <button
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-2 text-sm font-bold text-black hover:translate-x-1 transition-transform whitespace-nowrap"
              >
                Explore Full Library <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          {templateSearch && (
            <p className="text-sm text-black/50 mb-4">Showing results for &quot;{templateSearch}&quot;</p>
          )}

          {orderedSectionKeys.map((cat) => {
            const catsTemplates = templatesByCategory[cat];
            if (!catsTemplates?.length) return null;
            return (
              <div key={cat} className="mb-24 last:mb-0">
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-6">
                    <h3 className="text-3xl font-black text-black tracking-tighter uppercase">{cat}</h3>
                    <div className="h-px w-24 bg-black/10"></div>
                  </div>
                  <button
                    onClick={() => navigate("/dashboard", { state: { category: cat } })}
                    className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40 hover:text-black transition-colors"
                  >
                    View All {cat}
                  </button>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                  {catsTemplates.slice(0, 10).map((t, i) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="group cursor-pointer"
                      onClick={() => user ? navigate(`/editor/${t.id}`) : handleAction()}
                    >
                      <div className="aspect-square bg-[#F3F4F6] rounded-[40px] p-2 border border-black/5 overflow-hidden mb-5 relative group-hover:shadow-2xl group-hover:shadow-black/10 transition-all duration-500">
                        <div className="w-full h-full rounded-[32px] overflow-hidden relative">
                          <img
                            src={t.image_urls?.[0] || ""}
                            alt={t.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4 text-center">
                            <div className="bg-white text-black py-4 px-6 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl transform translate-y-4 group-hover:translate-y-0 transition-transform flex items-center gap-2">
                              {user ? "Personalize" : "Login to use"} <ChevronRight className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      </div>
                      <h4 className="font-black text-sm text-black mb-1 line-clamp-1 uppercase tracking-tight group-hover:text-blue-600 transition-colors">{t.name}</h4>
                      <p className="text-[10px] text-black/20 uppercase tracking-[0.1em] font-black">Professional • 1080x1080</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}

          {templates.length === 0 && (
            <div className="py-20 text-center bg-black/[0.02] rounded-[40px] border border-dashed border-black/10">
              <Plus className="w-12 h-12 text-black/10 mx-auto mb-4" />
              <p className="text-black/40 font-bold uppercase tracking-widest text-xs">No templates published yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* Festival Calendar */}
      <section className="py-24 bg-white border-y border-black/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-4xl font-bold text-black mb-4 tracking-tight">Celebrating Every Festival, Together</h2>
              <p className="text-black/60 max-w-xl">From traditions to trends, we bring you creative designs that capture the spirit of every celebration.</p>
            </div>
            <button
              onClick={() => (user ? navigate("/dashboard", { state: { category: "Festival" } }) : handleAction())}
              className="flex items-center gap-2 text-sm font-bold text-black hover:translate-x-1 transition-transform"
            >
              View Festival Templates <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {festivals.map((f, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="bg-[#F8F9FA] p-6 rounded-[32px] border border-black/5 flex flex-col items-center text-center group cursor-pointer"
              >
                <div className="text-3xl font-bold text-black mb-1">{f.day}</div>
                <div className="text-xs font-bold uppercase tracking-widest text-black/40 mb-4">{f.month}</div>
                <div className="text-sm font-bold text-black leading-tight mb-2 line-clamp-2">{f.title}</div>
                <div className="text-[10px] text-black/40">{f.date}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-12 bg-white border-b border-black/5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-black/40 mb-8">Trusted by 8.4M+ businesses across various industries</p>
          <div className="flex flex-wrap justify-center gap-8 opacity-20 grayscale">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-8 h-8 bg-black rounded"></div>
                <span className="text-sm font-bold">BUSINESS LOGO</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Bento Grid */}
      <section className="py-24 max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <div className="text-xs font-bold uppercase tracking-widest text-black/40 mb-4">Benefits</div>
          <h2 className="text-4xl font-bold text-black tracking-tight">Marketing Simplified for Growth</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[600px]">
          <div className="md:col-span-8 bg-white rounded-[40px] border border-black/5 p-10 flex flex-col justify-between relative overflow-hidden group">
            <div className="relative z-10">
              <h3 className="text-3xl font-bold text-black mb-4">Marketing made simple.</h3>
              <p className="text-black/60 max-w-md">Pre-designed marketing materials tailored for your business across all platforms.</p>
            </div>
            <div className="mt-8 relative z-10">
              <button onClick={() => handleAction()} className="bg-black text-white px-6 py-3 rounded-xl font-bold text-sm">
                {user ? "Go to Dashboard" : "Start creating for free"}
              </button>
            </div>
            <img src="https://picsum.photos/seed/simple/800/600" className="absolute right-0 bottom-0 w-1/2 h-full object-cover opacity-10 group-hover:scale-105 transition-transform duration-700" />
          </div>

          <div className="md:col-span-4 bg-black text-white rounded-[40px] p-10 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-4">Marketing made convenient.</h3>
              <p className="text-white/60 text-sm">Plan, Select and Share content seamlessly and with automated across the platforms.</p>
            </div>
            <div className="flex items-center justify-center py-8">
              <Calendar className="w-20 h-20 opacity-20" />
            </div>
          </div>

          <div className="md:col-span-4 bg-emerald-50 rounded-[40px] p-10 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl font-bold text-emerald-900 mb-4">Marketing made affordable.</h3>
              <p className="text-emerald-900/60 text-sm">Democratizing Branding for All Businesses with cost-effective solutions.</p>
            </div>
            <div className="text-4xl font-bold text-emerald-900/20 mt-8">8.4M+ Users</div>
          </div>

          <div className="md:col-span-8 bg-white rounded-[40px] border border-black/5 p-10 flex items-center gap-12 overflow-hidden group">
            <div className="flex-1">
              <h3 className="text-3xl font-bold text-black mb-4">Power of AI for every brand</h3>
              <p className="text-black/60">Get wings to your creativity with readymade prompts to promote your product/service.</p>
            </div>
            <div className="w-48 h-48 bg-black/5 rounded-full flex items-center justify-center group-hover:rotate-12 transition-transform">
              <Zap className="w-20 h-20 text-black/20" />
            </div>
          </div>
        </div>
      </section>

      {/* AI Tools Section */}
      <section className="py-24 bg-black text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-5xl font-bold tracking-tight mb-8 leading-tight">
                All-in-one AI Business Tools: <br />
                <span className="text-white/40">Generate Leads & Create Content.</span>
              </h2>
              <div className="space-y-8">
                {[
                  { title: "Effortless Lead Generation", desc: "Generate quality leads effortlessly with AI-driven tools. Boost your sales by 10x.", icon: TrendingUp },
                  { title: "Daily Customer Engagement", desc: "Engage your customers daily with high-quality content. Thousands of templates.", icon: MessageSquare },
                  { title: "Professional Quotation Maker", desc: "Create and customize quotes for your clients with ease, improving efficiency.", icon: DollarSign },
                ].map((tool, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <tool.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold mb-2">{tool.title}</h4>
                      <p className="text-white/40 text-sm leading-relaxed">{tool.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => handleAction()}
                className="mt-12 bg-white text-black px-8 py-4 rounded-2xl font-bold hover:bg-white/90 transition-all"
              >
                {user ? "Go to Dashboard" : "Start for free"}
              </button>
            </div>
            <div className="relative">
              <div className="aspect-square bg-white/5 rounded-[60px] border border-white/10 p-12 flex flex-col gap-8">
                <div className="flex-1 bg-white/5 rounded-3xl border border-white/10 p-8 flex flex-col justify-center text-center">
                  <div className="text-xs font-bold uppercase tracking-widest text-white/40 mb-4">NAV AI Powered</div>
                  <h3 className="text-2xl font-bold mb-4">Power of AI for your brand.</h3>
                  <p className="text-white/40 text-sm">NAV AI generates the content with pre-written prompt for your business.</p>
                </div>
                <div className="h-32 bg-white/5 rounded-3xl border border-white/10 flex items-center justify-center gap-8">
                  <Smartphone className="w-8 h-8 opacity-20" />
                  <Globe className="w-8 h-8 opacity-20" />
                  <ShieldCheck className="w-8 h-8 opacity-20" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MSME Mission Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-black/40 mb-6">Our Mission</div>
              <h2 className="text-4xl font-bold text-black tracking-tight mb-8 leading-tight">
                Empowering Indian MSMEs with <br />
                <span className="text-black/40">Digital-First Growth.</span>
              </h2>
              <p className="text-lg text-black/60 leading-relaxed mb-8">
                For Indian MSMEs who lack design expertise, knowledge, and limited branding and marketing budgets, BrandFlow is a simple-to-use platform that increases business visibility and enables digital-first growth.
              </p>
              <p className="text-lg text-black/60 leading-relaxed mb-10">
                Unlike traditional marketing services or complex digital tools, our product offers an accessible, all-in-one solution tailored for resource-constrained small and medium businesses.
              </p>
              <div className="flex flex-wrap gap-4">
                {["Jewellery", "Solar", "Real Estate", "Tours & Travels", "Education"].map(industry => (
                  <span key={industry} className="px-6 py-3 rounded-full bg-black/5 text-sm font-bold text-black">
                    {industry}
                  </span>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square bg-[#F8F9FA] rounded-[60px] border border-black/5 p-12 flex flex-col justify-center gap-12">
                <div className="flex items-center gap-6">
                  <div className="text-5xl font-bold text-black">8.4M+</div>
                  <div className="text-sm font-bold uppercase tracking-widest text-black/40">Trusted <br /> Businesses</div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-5xl font-bold text-black">700K+</div>
                  <div className="text-sm font-bold uppercase tracking-widest text-black/40">Tailored <br /> Designs</div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-5xl font-bold text-black">10s</div>
                  <div className="text-sm font-bold uppercase tracking-widest text-black/40">To Create <br /> A Post</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-black tracking-tight mb-4">Trusted by 8.4M+ businesses</h2>
            <p className="text-black/60">Versatile solutions across industries and scales, driving growth.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-[#F8F9FA] p-10 rounded-[40px] border border-black/5 relative group">
                <Quote className="absolute top-8 right-8 w-12 h-12 text-black/5 group-hover:text-black/10 transition-colors" />
                <div className="flex text-yellow-400 mb-6">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-black/70 mb-8 leading-relaxed italic">"{t.text}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center text-white font-bold">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="font-bold text-black">{t.name}</div>
                    <div className="text-xs text-black/40">{t.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 max-w-7xl mx-auto px-4">
        <div className="bg-black rounded-[60px] p-16 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-5xl font-bold text-white mb-8 tracking-tight">Join BrandFlow Today and <br /> Watch Your Business Grow!</h2>
            <p className="text-white/60 max-w-2xl mx-auto mb-12 text-lg">
              An intuitive platform for Indian MSMEs, offering affordable, user-friendly marketing solutions to boost visibility and digital growth.
            </p>
            <button
              onClick={() => handleAction()}
              className="bg-white text-black px-10 py-5 rounded-2xl font-bold text-lg hover:bg-white/90 transition-all shadow-2xl"
            >
              {user ? "Go to Dashboard" : "Start for free"}
            </button>
          </div>
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white rounded-full blur-[120px]"></div>
          </div>
        </div>
      </section>

      {/* Detailed Footer */}
      <footer className="bg-white border-t border-black/5 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-12 mb-20">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight text-black">BrandFlow AI</span>
              </div>
              <p className="text-sm text-black/60 mb-8 max-w-xs leading-relaxed">
                AI-powered marketing tool for quick business content creation and lead generation across industries, platforms and create personalized business posts rapidly.
              </p>
              <div className="flex gap-4">
                <div className="w-32 h-10 bg-black rounded-lg flex items-center justify-center text-white text-[10px] font-bold uppercase tracking-widest cursor-pointer hover:bg-black/80">Play Store</div>
                <div className="w-32 h-10 bg-black rounded-lg flex items-center justify-center text-white text-[10px] font-bold uppercase tracking-widest cursor-pointer hover:bg-black/80">App Store</div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-black mb-6">We Serve</h4>
              <ul className="space-y-4 text-sm text-black/40">
                <li>Jewellery</li>
                <li>Real Estate</li>
                <li>Education</li>
                <li>Solar</li>
                <li>Tour and Travels</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-black mb-6">Quick Links</h4>
              <ul className="space-y-4 text-sm text-black/40">
                <li>Daily Images</li>
                <li>Festival Images</li>
                <li>Custom Templates</li>
                <li>About Us</li>
                <li>Faqs</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-black mb-6">Our Products</h4>
              <ul className="space-y-4 text-sm text-black/40">
                <li>BrandFlow</li>
                <li>ChannelFlow</li>
                <li>RemoveBG</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-black mb-6">Legal</h4>
              <ul className="space-y-4 text-sm text-black/40">
                <li>Privacy policy</li>
                <li>Refund policy</li>
                <li>Terms</li>
                <li>Refer & Earn</li>
              </ul>
            </div>
          </div>

          <div className="pt-12 border-t border-black/5 flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-xs text-black/40">© 2026 BrandFlow AI. All rights reserved.</p>
            <div className="flex gap-8 text-xs font-bold uppercase tracking-widest text-black/40">
              <span className="hover:text-black cursor-pointer">Twitter</span>
              <span className="hover:text-black cursor-pointer">Instagram</span>
              <span className="hover:text-black cursor-pointer">LinkedIn</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
