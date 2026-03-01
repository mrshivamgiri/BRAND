import { useState, useEffect } from "react";
import { User, Template } from "../types";
import { motion } from "motion/react";
import {
  ArrowRight, CheckCircle2, Zap, Layout as LayoutIcon, Download,
  Star, Search, Calendar, ChevronRight, Users, TrendingUp,
  DollarSign, MessageSquare, Quote, Smartphone, Globe, ShieldCheck,
  Grid, Plus, Sparkles, Laptop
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
  const [loginRole, setLoginRole] = useState<"user" | "designer" | "admin">("user");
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

  const handleAction = (role?: "user" | "designer" | "admin") => {
    if (user) {
      if (role === "admin" && user.role !== "admin") {
        setShowLogin(true);
        setLoginRole("admin");
      } else if (role === "designer" && user.role !== "designer" && user.role !== "admin") {
        setShowLogin(true);
        setLoginRole("designer");
      } else {
        navigate(user.role === "admin" ? "/admin" : (user.role === "designer" || user.role === "content_admin" ? "/designer" : "/dashboard"));
      }
    } else {
      setShowLogin(true);
      setLoginRole(role || "user");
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
    const target = loginRole === "admin" ? "/admin" : (loginRole === "designer" || (loginRole as any) === "content_admin" ? "/designer" : "/dashboard");
    setTimeout(() => navigate(target), 0);
  };

  const [selectedFestivalDate, setSelectedFestivalDate] = useState("28-02-2026");

  const festivalsByDate = {
    "28-02-2026": [
      { name: "Dr. Rajendra Prasad Punyatithi", date: "28 Feb, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1613370285.jpg" },
      { name: "Kamala Nehru Punyatithi", date: "28 Feb, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645075477.jpg" },
      { name: "Digvijay Singh Birthday", date: "28 Feb, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645597298.jpg" },
      { name: "Balmukund Dave Punyatithi", date: "28 Feb, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1675830557.jpg" },
      { name: "Rare Disease Day", date: "28 Feb, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/863141708335707.jpg" },
      { name: "world tailor's day", date: "28 Feb, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/524011709097406.jpg" },
      { name: "National Science Day", date: "28 Feb, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1611900939.jpg" },
    ],
    "01-03-2026": [
      { name: "R.P Goyanka Jayanti", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645789225.jpg" },
      { name: "Manmohan Desai Punyatithi", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1677575914.jpg" },
      { name: "M. K. Stalin Birthday", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1677575593.jpg" },
      { name: "Narayan Sadashiv Marathe Punyatithi", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645790470.jpg" },
      { name: "Leishemba Sanajaoba Birthday", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645788642.jpg" },
      { name: "Ramvichar Netam Birthday", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645788107.jpg" },
      { name: "World Compliment Day", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645786880.jpg" },
      { name: "World Civil Defence Day", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1613023172.jpg" },
      { name: "Kunjarani Devi - Birthday", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645786281.jpg" },
      { name: "Vasantdada Patil Punyatithi", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645785675.jpg" },
      { name: "Zero Discrimination Day", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1614428551.jpg" },
      { name: "Nitish Kumar Birthday", date: "1 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645787529.jpg" },
    ],
    "02-03-2026": [
      { name: "World Teen Mental Wellness Day", date: "2 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/996491709199992.jpg" },
      { name: "Kashinath Ghanekar Punyatithi", date: "2 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645791111.jpg" },
      { name: "Tiger Shroff Birthday", date: "2 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645790707.jpg" },
      { name: "Sarojini Naidu Punyatithi", date: "2 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1613034615.jpg" },
    ],
    "03-03-2026": [
      { name: "Holika Dahan", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/287461709621989.jpg" },
      { name: "Lakshmi Jayanti", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1646892139.jpg" },
      { name: "Rajaram Bhosale Punyatithi", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645439518.jpg" },
      { name: "Phalguna Purnima Vrat", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1646805028.jpg" },
      { name: "Ranjana Deshmukh Punyatithi", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1646046230.jpg" },
      { name: "Grandmaster Abhijeet Kunte Birthday", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645795519.jpg" },
      { name: "Jaspal Bhatti Jayanti", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645794988.jpg" },
      { name: "Jamsetji Tata Jayanti", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645794110.jpg" },
      { name: "Subedar Sanjay Kumar Birthday", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645793537.jpg" },
      { name: "World Hearing Day", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645793051.jpg" },
      { name: "Shraddha Kapoor Birthday", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645792753.jpg" },
      { name: "Ram Nath Thakur Birthday", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645792171.jpg" },
      { name: "Chaitanya Mahaprabhu Jayanti", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1678101179.jpg" },
      { name: "World Wildlife Day", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1613037091.jpg" },
      { name: "Shankar Mahadevan Birthday", date: "3 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1645793931.jpg" },
    ],
    "04-03-2026": [
      { name: "Happy Dhuleti", date: "4 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1613720064.jpg" },
      { name: "Gangaur", date: "4 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1678077242.jpg" },
      { name: "Hola Mohalla", date: "4 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1646894526.jpg" },
      { name: "Actor Iftekhar Punyatithi", date: "4 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1646049936.jpg" },
      { name: "National Security Day", date: "4 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1614768412.jpg" },
      { name: "National Safety Day", date: "4 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1613133658.jpg" },
      { name: "Holi", date: "4 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/724561709615739.jpg" },
    ],
    "05-03-2026": [
      { name: "Bhai Dooj", date: "5 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/986691698209913.png" },
      { name: "Nassar Birthday", date: "5 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1646051628.jpg" },
      { name: "G.P Birla Punyatithi", date: "5 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1646054098.jpg" },
      { name: "Shivraj Singh Chouhan Birthday", date: "5 Mar, 2026", image: "https://d3jbu7vaxvlagf.cloudfront.net/v2/category/Fest_1646207334.jpg" },
    ]
  };

  const calendarDates = [
    { id: "28-02-2026", day: "28", month: "Feb" },
    { id: "01-03-2026", day: "1", month: "Mar" },
    { id: "02-03-2026", day: "2", month: "Mar" },
    { id: "03-03-2026", day: "3", month: "Mar" },
    { id: "04-03-2026", day: "4", month: "Mar" },
    { id: "05-03-2026", day: "5", month: "Mar" },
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
                      className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${loginRole === "user" ? "bg-black text-white shadow-lg" : "bg-black/5 text-black/30 hover:bg-black/10"}`}
                    >
                      User
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoginRole("designer")}
                      className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${loginRole === "designer" ? "bg-black text-white shadow-lg" : "bg-black/5 text-black/30 hover:bg-black/10"}`}
                    >
                      Designer
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoginRole("admin")}
                      className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${loginRole === "admin" ? "bg-black text-white shadow-lg" : "bg-black/5 text-black/30 hover:bg-black/10"}`}
                    >
                      Admin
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

      {/* Festival Calendar Section */}
      <section className="py-24 bg-white border-y border-black/5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="relative z-30 w-full rounded-[48px] bg-[#F8F9FA] p-10 border border-black/5">
            <div className="mb-10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white shadow-2xl">
                  <Calendar className="w-6 h-6" />
                </div>
                <h2 className="text-3xl font-black text-black tracking-tighter uppercase">Festival Calendar 2026</h2>
              </div>
              <button
                onClick={() => navigate("/dashboard", { state: { category: "Festival" } })}
                className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-2"
              >
                View more <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Date Selector */}
            <div className="mb-12 overflow-x-auto hide-scrollbar pb-4">
              <div className="flex space-x-4">
                {calendarDates.map((date) => (
                  <motion.div
                    key={date.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedFestivalDate(date.id)}
                    className={cn(
                      "flex items-center space-x-2 whitespace-nowrap rounded-2xl px-8 py-4 text-sm font-black uppercase tracking-wider transition-all duration-300 cursor-pointer",
                      selectedFestivalDate === date.id
                        ? "bg-black text-white shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] ring-2 ring-black/10"
                        : "bg-white border border-black/5 text-black/40 hover:bg-white hover:text-black hover:shadow-xl"
                    )}
                  >
                    <span>{date.day}</span>
                    <span className="opacity-40">{date.month}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Festival Cards Horizontal Scroll */}
            <div className="overflow-x-auto hide-scrollbar">
              <motion.div
                key={selectedFestivalDate}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex space-x-6 pb-6"
              >
                {festivalsByDate[selectedFestivalDate as keyof typeof festivalsByDate]?.map((fest, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="min-w-[280px] bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border border-black/5 group cursor-pointer"
                  >
                    <div className="h-64 overflow-hidden relative">
                      <img
                        src={fest.image}
                        alt={fest.name}
                        className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="p-6">
                      <h3 className="text-base font-black text-black tracking-tight uppercase line-clamp-1">{fest.name}</h3>
                      <p className="mt-2 text-[10px] font-bold text-black/30 uppercase tracking-[0.1em]">{fest.date}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us (Trust Builder) */}
      <section className="py-32 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="inline-block px-4 py-1.5 rounded-full bg-black/5 text-[10px] font-black uppercase tracking-[0.2em] text-black/40 mb-6"
            >
              Why Choose BrandFlow?
            </motion.div>
            <motion.h2
              className="text-5xl md:text-6xl font-black text-black mb-6 tracking-tighter"
            >
              <motion.span
                animate={{
                  color: ["#9ca3af", "#ef4444", "#9ca3af", "#9ca3af", "#9ca3af", "#ffffff", "#9ca3af"]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  times: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1],
                  ease: "easeInOut"
                }}
              >
                Trust.
              </motion.span>{" "}
              <motion.span
                animate={{
                  color: ["#9ca3af", "#9ca3af", "#facc15", "#9ca3af", "#9ca3af", "#ffffff", "#9ca3af"]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  times: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1],
                  ease: "easeInOut"
                }}
              >
                Speed.
              </motion.span>{" "}
              <motion.span
                animate={{
                  color: ["#9ca3af", "#9ca3af", "#9ca3af", "#22c55e", "#9ca3af", "#ffffff", "#9ca3af"]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  times: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1],
                  ease: "easeInOut"
                }}
              >
                Growth.
              </motion.span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-lg text-black/40 max-w-xl mx-auto font-medium"
            >
              Everything you need to build a powerful brand identity in minutes.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              { title: "Smart Alignment", desc: "Canva-like intelligent snapping for perfect designs every time.", icon: LayoutIcon, color: "from-blue-500/20" },
              { title: "Reusable Frames", desc: "Save your layout structures and reuse them for different festival posts.", icon: Grid, color: "from-purple-500/20" },
              { title: "Auto Branding", desc: "Your logo and details are placed automatically based on saved rules.", icon: Zap, color: "from-emerald-500/20" },
              { title: "Designer Layouts", desc: "Strictly controlled layouts ensure your brand always looks professional.", icon: Smartphone, color: "from-orange-500/20" },
              { title: "No Skills Required", desc: "Zero design knowledge? No problem. Create like a pro in seconds.", icon: Sparkles, color: "from-pink-500/20" }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{
                  delay: i * 0.1,
                  type: "spring",
                  stiffness: 100,
                  damping: 15
                }}
                className="group relative bg-[#F8F9FA] p-8 rounded-[40px] border border-black/5 flex flex-col items-center text-center overflow-hidden transition-all duration-500 hover:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.1)] hover:-translate-y-2"
              >
                {/* Inner Gradient Hover Overlay */}
                <div className={cn(
                  "absolute inset-0 bg-gradient-to-br to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none",
                  item.color
                )} />

                <div className="relative z-10 w-16 h-16 bg-black text-white rounded-2xl flex items-center justify-center mb-8 shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 ease-out">
                  <item.icon className="w-8 h-8" />
                </div>

                <div className="relative z-10">
                  <h4 className="text-xs font-black uppercase tracking-widest mb-4 text-black group-hover:text-black/80 transition-colors">{item.title}</h4>
                  <p className="text-[11px] text-black/40 leading-relaxed font-bold group-hover:text-black/60 transition-colors uppercase tracking-tight">{item.desc}</p>
                </div>

                {/* Subtle border shine effect */}
                <div className="absolute inset-0 border-2 border-transparent group-hover:border-black/5 rounded-[40px] transition-colors duration-500" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Background Decorative Element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-black/[0.01] rounded-full blur-[120px] pointer-events-none" />
      </section>

      {/* Trusted By Section (Infinite Scroll) */}
      <section className="py-20 bg-white border-b border-black/5 overflow-hidden relative group">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-black/30 mb-12"
          >
            Trusted by 8.4M+ businesses across <span className="text-black/60">Global Markets</span>
          </motion.p>

          <div className="relative flex overflow-hidden">
            <div className="flex gap-16 animate-marquee whitespace-nowrap">
              {[...Array(2)].map((_, groupIndex) => (
                <div key={groupIndex} className="flex gap-16 items-center">
                  {[
                    { name: "Microsoft", icon: Globe },
                    { name: "Google", icon: Search },
                    { name: "Amazon", icon: Smartphone },
                    { name: "Meta", icon: Users },
                    { name: "Apple", icon: Laptop },
                    { name: "Netflix", icon: TrendingUp },
                    { name: "Adobe", icon: LayoutIcon },
                    { name: "Salesforce", icon: ShieldCheck }
                  ].map((brand, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ scale: 1.1, opacity: 1 }}
                      className="flex items-center gap-4 opacity-20 grayscale transition-all duration-300 cursor-default"
                    >
                      <div className="w-10 h-10 bg-black/5 rounded-2xl flex items-center justify-center">
                        <brand.icon className="w-5 h-5 text-black" />
                      </div>
                      <span className="text-xl font-black tracking-tighter text-black">{brand.name}</span>
                    </motion.div>
                  ))}
                </div>
              ))}
            </div>

            {/* Gradient Overlays for smooth edges */}
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-white to-transparent z-20" />
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-white to-transparent z-20" />
          </div>
        </div>

        {/* Premium Motion Graphics (Floating Elements) */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -30, 0],
              x: [0, 20, 0],
              rotate: [0, 45, 0],
              opacity: [0.05, 0.1, 0.05]
            }}
            transition={{
              duration: 10 + i * 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute pointer-events-none"
            style={{
              top: `${20 + i * 30}%`,
              left: `${15 + i * 35}%`,
              zIndex: 1
            }}
          >
            <div className={`w-${16 + i * 8} h-${16 + i * 8} border border-black/5 rounded-full`} />
          </motion.div>
        ))}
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
      <section className="py-32 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-black/30 mb-8">Our Mission</div>
              <h2 className="text-5xl font-black text-black tracking-tighter mb-10 leading-[1.1]">
                Empowering Indian MSMEs with <br />
                <span className="animate-multicolor uppercase">Digital-First Growth.</span>
              </h2>
              <p className="text-xl text-black/60 leading-relaxed mb-10 font-medium">
                For Indian MSMEs who lack design expertise, we provide a simple-to-use platform that increases business visibility and enables digital-first growth.
              </p>

              <div className="flex flex-wrap gap-3">
                {["Jewellery", "Solar", "Real Estate", "Tours & Travels", "Education"].map((industry, idx) => (
                  <motion.span
                    key={industry}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + (idx * 0.1) }}
                    className="px-6 py-3 rounded-2xl bg-[#F8F9FA] text-xs font-black text-black border border-black/5 hover:bg-black hover:text-white transition-colors cursor-default"
                  >
                    {industry}
                  </motion.span>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="aspect-square bg-black rounded-[64px] p-16 flex flex-col justify-center gap-16 relative overflow-hidden group shadow-[0_40px_100px_-20px_rgba(0,0,0,0.4)]">
                {/* Animated Background Mesh */}
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 90, 0]
                  }}
                  transition={{ duration: 20, repeat: Infinity }}
                  className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-emerald-500/20 via-transparent to-blue-500/20 opacity-30 blur-3xl"
                />

                {[
                  { label: "Trusted Businesses", value: "8.4M+" },
                  { label: "Tailored Designs", value: "700K+" },
                  { label: "To Create A Post", value: "10s" }
                ].map((stat, i) => (
                  <div key={i} className="relative z-10 flex items-center gap-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 + (i * 0.2), type: "spring" }}
                      className="text-6xl font-black text-white tracking-tighter"
                    >
                      {stat.value}
                    </motion.div>
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 leading-relaxed">
                      {stat.label.split(' ').map((word, j) => (
                        <div key={j}>{word}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="inline-block px-4 py-1.5 rounded-full bg-black/5 text-[10px] font-black uppercase tracking-[0.2em] text-black/40 mb-6"
            >
              Customer Success Stories
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-5xl font-black text-black mb-6 tracking-tighter"
            >
              Trusted by 8.4M+ <span className="text-black/20">Businesses.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-lg text-black/40 max-w-xl mx-auto font-medium"
            >
              Versatile solutions across industries and scales, driving growth.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                whileHover={{ y: -10 }}
                transition={{
                  delay: i * 0.1,
                  type: "spring",
                  stiffness: 100,
                  damping: 15
                }}
                className="bg-[#F8F9FA] p-12 rounded-[48px] border border-black/5 relative group transition-all duration-500 hover:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] hover:bg-white"
              >
                <div className="absolute top-10 right-10 opacity-5 group-hover:opacity-20 transition-opacity duration-500">
                  <Quote className="w-16 h-16 text-black rotate-12" />
                </div>

                <div className="flex text-black/20 mb-8 gap-1 group-hover:text-amber-400 transition-colors duration-500">
                  {[...Array(5)].map((_, j) => (
                    <motion.div
                      key={j}
                      initial={{ scale: 0.8 }}
                      whileInView={{ scale: 1 }}
                      transition={{ delay: (i * 0.1) + (j * 0.05) }}
                    >
                      <Star className="w-5 h-5 fill-current" />
                    </motion.div>
                  ))}
                </div>

                <p className="text-lg text-black/70 mb-10 leading-relaxed font-medium italic relative z-10">
                  "{t.text}"
                </p>

                <div className="flex items-center gap-5 border-t border-black/5 pt-8">
                  <div className="relative">
                    <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg relative z-10 group-hover:rotate-6 transition-transform duration-500">
                      {t.name[0]}
                    </div>
                    <div className="absolute -inset-1 bg-black/10 rounded-2xl blur-lg scale-0 group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div>
                    <div className="font-black text-black text-lg tracking-tight">{t.name}</div>
                    <div className="text-[10px] text-black/40 font-black uppercase tracking-widest">{t.location}</div>
                  </div>
                </div>

                {/* Card Shine Effect */}
                <div className="absolute inset-0 rounded-[48px] overflow-hidden pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Floating Motion Graphics */}
        <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 translate-x-1/3 translate-y-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />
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
