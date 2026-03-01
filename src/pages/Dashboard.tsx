import { useState, useEffect } from "react";
import { User, BusinessProfile, Template } from "../types";
import { motion } from "motion/react";
import { Upload, Plus, Search, Filter, ChevronRight, Image as ImageIcon, X, Phone, User as UserIcon, Type, ShieldCheck, Clock, Briefcase, Settings, LogOut, LayoutDashboard } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "../lib/utils";
import { AnimatePresence } from "motion/react";

interface DashboardProps {
  user: User;
  profile: BusinessProfile | null;
  setProfile: (profile: BusinessProfile) => void;
}

export default function Dashboard({ user, profile, setProfile }: DashboardProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const location = useLocation();
  const initialCategory = (location.state as { category?: string })?.category;
  const [category, setCategory] = useState(initialCategory || "All");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [modalName, setModalName] = useState("");
  const [modalPhone, setModalPhone] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (selectedTemplate) {
      setModalName(profile?.company_name || "");
      setModalPhone(profile?.contact_phone || "");
      setLogoPreview(profile?.logo_url || null);
    }
  }, [selectedTemplate, profile]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data) => setTemplates(Array.isArray(data) ? data : []));
  }, []);

  useEffect(() => {
    if (initialCategory) setCategory(initialCategory);
  }, [initialCategory]);

  const handleProfileUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append("userId", user.id.toString());

    setUploading(true);
    const res = await fetch("/api/business-profile", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    setUploading(false);

    if (data.success) {
      fetch(`/api/user/${user.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.profile) setProfile(data.profile);
        });
    }
  };

  const categories = ["All", ...Array.from(new Set(templates.map((t) => t.category).filter(Boolean)))].filter((c) => c);
  const filteredTemplates = templates.filter(
    (t) =>
      (category === "All" || t.category === category) &&
      (t.name?.toLowerCase().includes(search.toLowerCase()) ||
        t.category?.toLowerCase().includes(search.toLowerCase()) ||
        (Array.isArray(t.tags) && t.tags.some((tag: string) => tag?.toLowerCase().includes(search.toLowerCase()))))
  );

  const sidebarLinks = [
    { name: "Home", icon: ImageIcon, cat: "All" },
    { name: "Daily Post", icon: Clock, cat: "Daily Post" },
    { name: "Festivals", icon: Plus, cat: "Festival" },
    { name: "Business", icon: Briefcase, cat: "Business" },
    { name: "Greetings", icon: UserIcon, cat: "Greetings" },
    { name: "My Profile", icon: Settings, cat: "Profile" },
  ];

  const upcomingEvents = [
    { name: "Maha Shivaratri", date: "Feb 26", color: "bg-orange-500" },
    { name: "Women's Day", date: "Mar 08", color: "bg-pink-500" },
    { name: "Holi Festival", date: "Mar 14", color: "bg-red-500" },
    { name: "Ramadan", date: "Mar 22", color: "bg-emerald-500" },
  ];

  return (
    <div className="flex bg-[#F8F9FA] min-h-screen">
      {/* Sidebar (Left) */}
      <aside className="w-64 bg-white border-r border-black/5 hidden lg:flex flex-col sticky top-0 h-screen">
        <div className="p-8 border-b border-black/5">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-black/30 mb-8">Navigation</div>
          <nav className="space-y-2">
            {sidebarLinks.map(link => (
              <button
                key={link.name}
                onClick={() => setCategory(link.cat)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all",
                  category === link.cat
                    ? "bg-black text-white shadow-xl shadow-black/10"
                    : "text-black/40 hover:bg-black/[0.03] hover:text-black"
                )}
              >
                <link.icon className="w-4 h-4" />
                {link.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 p-8 overflow-y-auto">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-black/30 mb-8">Your Credits</div>
          <div className="p-6 rounded-[32px] bg-black text-white relative overflow-hidden group">
            <div className="relative z-10">
              <div className="text-3xl font-black mb-1">{user.downloads_remaining}</div>
              <div className="text-[10px] opacity-40 uppercase font-black tracking-widest mb-4">Downloads Left</div>
              <button className="w-full py-2.5 rounded-xl bg-white text-black text-[10px] font-black uppercase tracking-widest hover:bg-white/90 transition-all">
                Upgrade
              </button>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-[40px] -mr-16 -mt-16 group-hover:bg-emerald-500/20 transition-all"></div>
          </div>
        </div>

        <div className="p-8 border-t border-black/5">
          <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-4 py-3 text-red-500 text-sm font-bold opacity-60 hover:opacity-100 transition-all">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-h-screen overflow-hidden">
        {/* Top bar with Search & Daily Strip */}
        <header className="bg-white border-b border-black/5 sticky top-0 z-30 px-8 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-12">
            <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20" />
              <input
                type="text"
                placeholder="Search Festival, Business, Birthday..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-black/[0.04] border-transparent focus:bg-white focus:border-black/5 focus:ring-4 focus:ring-black/5 transition-all text-sm font-bold"
              />
            </div>
            <div className="flex items-center gap-4">
              {upcomingEvents.map(event => (
                <div key={event.name} className="flex flex-col items-center">
                  <div className={cn("px-4 py-2 rounded-xl text-white text-[10px] font-black uppercase tracking-widest shadow-lg mb-1", event.color)}>
                    {event.date}
                  </div>
                  <div className="text-[8px] font-black uppercase text-black/40 tracking-tighter">{event.name}</div>
                </div>
              ))}
            </div>
          </div>
        </header>

        <div className="p-8 max-w-6xl mx-auto">
          {category === "Profile" ? (
            <div className="animate-in fade-in slide-in-from-bottom-4">
              <div className="max-w-3xl">
                <h1 className="text-4xl font-black tracking-tighter mb-8">Brand Profile</h1>
                <div className="bg-white p-10 rounded-[48px] border border-black/5 shadow-sm space-y-10">
                  <form onSubmit={handleProfileUpdate} className="grid md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/30">Profile Logo</label>
                      <div className="group relative w-full aspect-square bg-black/[0.02] border-4 border-dashed border-black/[0.05] hover:border-black/20 rounded-[40px] transition-all overflow-hidden flex items-center justify-center cursor-pointer">
                        {(logoPreview || profile?.logo_url) ? (
                          <img src={logoPreview || profile?.logo_url || ""} className="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform" />
                        ) : (
                          <Upload className="w-12 h-12 text-black/10" />
                        )}
                        <input type="file" name="logo" onChange={handleLogoChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>
                    </div>
                    <div className="space-y-6">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/30">Organization Details</label>
                      <div className="space-y-4">
                        <input name="companyName" defaultValue={profile?.company_name || ""} placeholder="Brand / Business Name" className="w-full px-6 py-4 rounded-2xl bg-black/[0.02] text-sm font-bold border-transparent focus:bg-white focus:border-black/5 transition-all" required />
                        <input name="designation" defaultValue={profile?.designation || ""} placeholder="Your Designation (Owner, CEO, etc.)" className="w-full px-6 py-4 rounded-2xl bg-black/[0.02] text-sm font-bold border-transparent focus:bg-white focus:border-black/5 transition-all" />
                        <input name="tagline" defaultValue={profile?.tagline || ""} placeholder="Tagline or Slogan" className="w-full px-6 py-4 rounded-2xl bg-black/[0.02] text-sm font-bold border-transparent focus:bg-white focus:border-black/5 transition-all" />
                        <input name="website" defaultValue={profile?.website || ""} placeholder="Website URL" className="w-full px-6 py-4 rounded-2xl bg-black/[0.02] text-sm font-bold border-transparent focus:bg-white focus:border-black/5 transition-all" />
                        <input name="contactPhone" defaultValue={profile?.contact_phone || ""} placeholder="Mobile Number" className="w-full px-6 py-4 rounded-2xl bg-black/[0.02] text-sm font-bold border-transparent focus:bg-white focus:border-black/5 transition-all" />
                        <textarea name="address" defaultValue={profile?.address || ""} placeholder="Business Address" className="w-full px-6 py-4 rounded-2xl bg-black/[0.02] text-sm font-bold border-transparent focus:bg-white focus:border-black/5 transition-all min-h-[100px]" />
                      </div>
                      <button type="submit" disabled={uploading} className="w-full bg-black text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-2xl hover:bg-black/80 transition-all">
                        {uploading ? "Saving..." : "Save Brand Profile"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-black tracking-tighter uppercase">{category === 'All' ? 'All Content' : category}</h1>
                  <p className="text-emerald-500 text-xs font-bold uppercase tracking-widest mt-1">100% Free • High Quality Export</p>
                </div>
                <div className="flex bg-black/[0.03] p-1 rounded-xl">
                  <button className="px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest bg-white shadow-sm">All Content</button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredTemplates.map((template, i) => (
                  <motion.div
                    key={template.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedTemplate(template)}
                    className="group cursor-pointer"
                  >
                    <div className="aspect-square bg-white rounded-[40px] p-2 border border-black/5 shadow-sm group-hover:shadow-2xl group-hover:shadow-black/10 group-hover:-translate-y-2 transition-all duration-500 overflow-hidden relative">
                      <img
                        src={template.image_urls?.[0] || ""}
                        alt={template.name}
                        className="w-full h-full object-cover rounded-[32px] group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="bg-white text-black px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
                          Full Preview <ChevronRight className="w-3 h-3" />
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between px-2">
                      <div className="text-[10px] font-black uppercase tracking-widest text-black/30 italic">#{template.category}</div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg">1080p HD</div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {filteredTemplates.length === 0 && (
                <div className="py-32 text-center bg-white rounded-[48px] border border-black/5">
                  <Search className="w-12 h-12 text-black/10 mx-auto mb-6" />
                  <h3 className="text-xl font-black text-black uppercase tracking-tighter">No designs found</h3>
                  <p className="text-black/30 text-xs font-bold uppercase tracking-widest">Try a different category or keywords</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Customization Modal */}
      <AnimatePresence>
        {
          selectedTemplate && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedTemplate(null)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-white w-full max-w-5xl rounded-[48px] overflow-hidden shadow-2xl flex flex-col md:flex-row min-h-[500px]"
              >
                {(() => {
                  let config: any = null;
                  if (selectedTemplate?.config) {
                    try {
                      config = typeof selectedTemplate.config === "string" ? JSON.parse(selectedTemplate.config) : selectedTemplate.config;
                    } catch { config = null; }
                  }
                  const scale = 340 / 800;

                  return (
                    <>
                      {/* Close Button */}
                      <button
                        onClick={() => setSelectedTemplate(null)}
                        className="absolute top-6 right-6 z-10 w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg"
                      >
                        <X className="w-6 h-6" />
                      </button>

                      {/* Left Side: Preview */}
                      <div className="flex-1 bg-[#F8F9FA] p-12 flex items-center justify-center">
                        <div className="relative">
                          <div className="w-[340px] aspect-square bg-white rounded-[32px] overflow-hidden shadow-2xl border-8 border-white relative">
                            <img
                              src={Array.isArray(selectedTemplate.image_urls) ? selectedTemplate.image_urls[0] : (typeof selectedTemplate.image_urls === 'string' ? JSON.parse(selectedTemplate.image_urls)[0] : "")}
                              className="w-full h-full object-cover"
                              alt="Preview"
                            />

                            {/* Dynamic Logo Overlay */}
                            {config?.logo && (
                              <div
                                className="absolute pointer-events-none"
                                style={{
                                  left: `${config.logo.x * scale}px`,
                                  top: `${config.logo.y * scale}px`,
                                  width: `${config.logo.width * scale}px`,
                                  height: `${config.logo.height * scale}px`,
                                }}
                              >
                                {logoPreview || profile?.logo_url ? (
                                  <img src={logoPreview || profile?.logo_url || ""} className="w-full h-full object-contain rounded-full bg-white shadow-sm" />
                                ) : (
                                  <div className="w-full h-full border-2 border-dashed border-black/20 bg-white/40 backdrop-blur-md rounded-full flex items-center justify-center text-[6px] font-black uppercase text-black/30 text-center">
                                    Logo
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Dynamic Name Overlay */}
                            {config?.brand && (
                              <div
                                className="absolute pointer-events-none font-bold text-center flex items-center justify-center"
                                style={{
                                  left: `${config.brand.x * scale}px`,
                                  top: `${config.brand.y * scale}px`,
                                  fontSize: `${config.brand.fontSize * scale}px`,
                                  color: config.brand.color,
                                  fontFamily: config.brand.fontFamily,
                                  fontWeight: config.brand.fontWeight === 'bold' ? 700 : 400,
                                  width: `${(800 - config.brand.x * 2) * scale}px`,
                                  textShadow: "0 2px 4px rgba(0,0,0,0.2)"
                                }}
                              >
                                {modalName || profile?.company_name || "Your Brand"}
                              </div>
                            )}

                            {/* Dynamic Mobile Overlay */}
                            {config?.mobile && (
                              <div
                                className="absolute pointer-events-none font-bold text-center flex items-center justify-center"
                                style={{
                                  left: `${config.mobile.x * scale}px`,
                                  top: `${config.mobile.y * scale}px`,
                                  fontSize: `${config.mobile.fontSize * scale}px`,
                                  color: config.mobile.color,
                                  fontFamily: config.mobile.fontFamily,
                                  fontWeight: config.mobile.fontWeight === 'bold' ? 700 : 400,
                                  width: `${(800 - config.mobile.x * 2) * scale}px`,
                                  textShadow: "0 2px 4px rgba(0,0,0,0.1)"
                                }}
                              >
                                {modalPhone || profile?.contact_phone || "Mobile Number"}
                              </div>
                            )}
                          </div>
                          <div className="absolute top-4 left-4 w-8 h-8 bg-black rounded-xl flex items-center justify-center shadow-lg">
                            <ShieldCheck className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Form */}
                      <div className="flex-1 p-12 flex flex-col justify-center">
                        <div className="mb-10">
                          <h2 className="text-3xl font-black text-black tracking-tight mb-2">Instant Branding</h2>
                          <p className="text-black/40 text-sm font-medium">Verify your details. They will be perfectly placed on the design.</p>
                        </div>

                        <div className="space-y-6">
                          <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-3">Brand Name<span className="text-red-500">*</span></label>
                            <div className="relative">
                              <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20" />
                              <input
                                type="text"
                                placeholder="Enter your brand name"
                                value={modalName}
                                onChange={(e) => setModalName(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-black/[0.02] border border-black/5 focus:bg-white focus:border-black/10 focus:ring-0 transition-all text-sm font-bold"
                              />
                            </div>
                          </div>

                          <div className="group relative">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-3">Brand Logo</label>
                            <div className="relative">
                              {logoPreview || profile?.logo_url ? (
                                <div className="flex items-center gap-4 p-4 rounded-2xl bg-black/[0.02] border border-black/5">
                                  <img src={logoPreview || profile?.logo_url || ""} className="w-12 h-12 object-contain rounded-lg bg-white p-1 shadow-sm" alt="Preview" />
                                  <div className="flex-1">
                                    <div className="text-xs font-bold text-black">Logo ready</div>
                                    <div className="text-[10px] text-black/40 uppercase font-black">Click to change</div>
                                  </div>
                                  <input
                                    type="file"
                                    name="logo"
                                    accept="image/*"
                                    onChange={handleLogoChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                  />
                                </div>
                              ) : (
                                <button className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl border-2 border-dashed border-black/[0.05] hover:border-black/10 bg-black/[0.01] transition-all relative">
                                  <Upload className="w-4 h-4 text-black/20 group-hover:text-black transition-colors" />
                                  <span className="text-sm font-bold text-black/40 group-hover:text-black transition-colors">Upload Logo</span>
                                  <input
                                    type="file"
                                    name="logo"
                                    accept="image/*"
                                    onChange={handleLogoChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                  />
                                </button>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-3">Mobile Number<span className="text-red-500">*</span></label>
                            <div className="relative">
                              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20" />
                              <input
                                type="tel"
                                placeholder="Enter your mobile number"
                                value={modalPhone}
                                onChange={(e) => setModalPhone(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-black/[0.02] border border-black/5 focus:bg-white focus:border-black/10 focus:ring-0 transition-all text-sm font-bold"
                              />
                            </div>
                          </div>

                          <div className="pt-6">
                            <button
                              onClick={async () => {
                                // Save profile first if changed
                                if (modalName !== profile?.company_name || modalPhone !== profile?.contact_phone || logoPreview) {
                                  const formData = new FormData();
                                  formData.append("userId", user.id.toString());
                                  formData.append("companyName", modalName);
                                  formData.append("contactPhone", modalPhone);
                                  const logoFile = (document.querySelector('input[name="logo"]') as HTMLInputElement)?.files?.[0];
                                  if (logoFile) formData.append("logo", logoFile);

                                  await fetch("/api/business-profile", { method: "POST", body: formData });
                                  const userRes = await fetch(`/api/user/${user.id}`);
                                  const userData = await userRes.json();
                                  if (userData.profile) setProfile(userData.profile);
                                }
                                navigate(`/editor/${selectedTemplate.id}`);
                              }}
                              className="w-full bg-black text-white py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-xl hover:shadow-black/5 transition-all"
                            >
                              Instant Brand & Download
                            </button>
                            <p className="text-center text-[10px] text-black/30 font-bold mt-4 italic">
                              * details will be auto-fitted to circular frame & styled fonts.
                            </p>
                          </div>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </motion.div>
            </div>
          )
        }
      </AnimatePresence >
    </div >
  );
}
