import { useState, useEffect } from "react";
import { User, Template } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  Users, FileText, BarChart3, ShieldCheck, Search,
  CheckCircle2, XCircle, Trash2, Ban, UserCheck,
  TrendingUp, DollarSign, Layout, Plus,
  MoreHorizontal
} from "lucide-react";
import { cn } from "../lib/utils";

interface AdminStat {
  name: string;
  value: string | number;
  change: string;
  icon: any;
}

export default function Admin() {
  const [activeTab, setActiveTab] = useState("overview");
  const [designers, setDesigners] = useState<User[]>([]);
  const [allTemplates, setAllTemplates] = useState<Template[]>([]);
  const [stats, setStats] = useState<AdminStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [templateFilter, setTemplateFilter] = useState('all');

  const fetchData = async () => {
    try {
      const [uRes, tRes, sRes] = await Promise.all([
        fetch("/api/admin/designers"),
        fetch("/api/admin/templates"),
        fetch("/api/admin/stats")
      ]);
      setDesigners(await uRes.json());
      setAllTemplates(await tRes.json());
      const statsData = await sRes.json();
      setStats([
        { name: "Total Users", value: statsData.totalUsers, change: "+12%", icon: Users },
        { name: "Total Templates", value: statsData.totalTemplates, change: "+5%", icon: FileText },
        { name: "Premium Revenue", value: `₹${statsData.revenue}`, change: "+18%", icon: DollarSign },
        { name: "Total Downloads", value: statsData.totalDownloads, change: "+24%", icon: TrendingUp },
        { name: "Online Designers", value: statsData.onlineDesigners, change: "LIVE", icon: GlobeIcon },
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const handleDesignerAction = async (id: number, action: 'approved' | 'rejected') => {
    await fetch(`/api/admin/designers/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: action })
    });
    fetchData();
  };

  const handleRoleAction = async (id: number, role: string) => {
    await fetch(`/api/admin/users/${id}/role`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    fetchData();
  };

  const handleTemplateAction = async (id: number, action: 'approved' | 'rejected' | 'delete' | 'published') => {
    if (action === 'delete') {
      if (!confirm("Are you sure you want to delete this template permanently?")) return;
      await fetch(`/api/templates/${id}`, { method: 'DELETE' });
    } else {
      await fetch(`/api/templates/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: action })
      });
    }
    fetchData();
  };

  const pendingDesigners = designers.filter(d => d.status === 'pending');
  const pendingTemplates = allTemplates.filter(t => t.status === 'pending');

  const isOnline = (lastActive?: string) => {
    if (!lastActive) return false;
    const last = new Date(lastActive).getTime();
    const now = new Date().getTime();
    return (now - last) < (5 * 60 * 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 md:py-20">
      <header className="mb-12">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white shadow-2xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter text-black uppercase">Super Control Panel</h1>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-black/20">System Administration & MSME Growth Monitor</p>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-16">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-[40px] border border-black/5 shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 bg-black/5 rounded-2xl flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all">
                <stat.icon className="w-6 h-6" />
              </div>
              <span className={cn(
                "text-[10px] font-black uppercase tracking-widest",
                stat.change === 'LIVE' ? "text-emerald-500 animate-pulse" : "text-emerald-500"
              )}>{stat.change}</span>
            </div>
            <div className="text-3xl font-black text-black tracking-tighter">{stat.value}</div>
            <div className="text-[10px] text-black/20 font-black uppercase tracking-[0.2em] mt-2 italic">{stat.name}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-12">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 space-y-3">
          {[
            { id: "overview", name: "Overview", icon: BarChart3, badge: 0 },
            { id: "designers", name: "Designer Apps", icon: UserCheck, badge: pendingDesigners.length },
            { id: "templates", name: "Template Review", icon: Layout, badge: pendingTemplates.length },
            { id: "users", name: "User Base", icon: Users, badge: 0 },
            { id: "security", name: "Security Protocols", icon: ShieldCheck, badge: 0 },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center justify-between px-8 py-5 rounded-[24px] font-black text-[10px] uppercase tracking-[0.2em] transition-all",
                activeTab === item.id
                  ? "bg-black text-white shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] translate-x-3"
                  : "text-black/30 hover:text-black hover:bg-black/5"
              )}
            >
              <div className="flex items-center gap-4">
                <item.icon className="w-4 h-4" />
                {item.name}
              </div>
              {item.badge > 0 && (
                <span className="bg-red-500 text-white text-[8px] px-2 py-0.5 rounded-full">{item.badge}</span>
              )}
            </button>
          ))}
        </div>

        {/* Dynamic Content Area */}
        <div className="lg:col-span-9">
          <AnimatePresence mode="wait">
            {activeTab === 'designers' && (
              <motion.div
                key="designers"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white rounded-[48px] border border-black/5 overflow-hidden shadow-sm"
              >
                <div className="p-10 border-b border-black/5 flex items-center justify-between">
                  <h2 className="text-2xl font-black text-black tracking-tight uppercase">Designer Management</h2>
                </div>
                <div className="divide-y divide-black/5">
                  {designers.length === 0 ? (
                    <div className="p-20 text-center text-black/20 font-black uppercase tracking-widest text-xs">No designer data found</div>
                  ) : designers.map((d) => (
                    <div key={d.id} className="p-10 flex items-center justify-between hover:bg-black/[0.01] transition-colors relative group">
                      <div className="flex items-center gap-6">
                        <div className="relative">
                          <div className="w-16 h-16 bg-black/5 rounded-[24px] flex items-center justify-center font-black text-black/30 text-xl border border-black/5">
                            {d.name[0]}
                          </div>
                          {isOnline(d.last_active) && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-white animate-pulse" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <div className="text-lg font-black text-black tracking-tight uppercase">{d.name}</div>
                            <span className={cn(
                              "text-[8px] font-black uppercase tracking-[0.2em] px-2 py-1 rounded-md border",
                              d.role === 'admin' ? "bg-purple-100 text-purple-600 border-purple-200" :
                                d.role === 'content_admin' ? "bg-amber-100 text-amber-600 border-amber-200" :
                                  "bg-blue-100 text-blue-600 border-blue-200"
                            )}>
                              {d.role.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-black/40 lowercase">{d.email}</div>
                          <div className="mt-2 text-[8px] font-bold text-black/20 uppercase tracking-widest">
                            Last Active: {d.last_active ? new Date(d.last_active).toLocaleTimeString() : 'Never'}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {d.role === 'designer' && (
                          <button
                            onClick={() => handleRoleAction(d.id, 'content_admin')}
                            className="px-4 py-2 border border-black/5 rounded-xl text-[8px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-sm"
                          >
                            Promote
                          </button>
                        )}
                        {d.role === 'content_admin' && (
                          <button
                            onClick={() => handleRoleAction(d.id, 'designer')}
                            className="px-4 py-2 border border-black/5 rounded-xl text-[8px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all shadow-sm"
                          >
                            Demote
                          </button>
                        )}
                        {d.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleDesignerAction(d.id, 'approved')}
                              className="p-4 bg-emerald-500 text-white rounded-2xl hover:scale-110 transition-transform shadow-lg shadow-emerald-500/20"
                            >
                              <CheckCircle2 className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDesignerAction(d.id, 'rejected')}
                              className="p-4 bg-red-500 text-white rounded-2xl hover:scale-110 transition-transform shadow-lg shadow-red-500/20"
                            >
                              <XCircle className="w-5 h-5" />
                            </button>
                          </>
                        )}
                        <button className="p-4 bg-black/5 text-black/20 rounded-2xl hover:bg-black hover:text-white transition-all">
                          <Ban className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'templates' && (
              <motion.div
                key="templates"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-10"
              >
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-black text-black tracking-tight uppercase">Template Review & Moderation</h2>
                  <div className="flex gap-2 bg-black/5 p-1.5 rounded-2xl">
                    {['all', 'pending', 'published', 'draft'].map((s) => (
                      <button
                        key={s}
                        onClick={() => setTemplateFilter(s)}
                        className={cn(
                          "px-6 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all",
                          templateFilter === s ? "bg-black text-white shadow-lg" : "text-black/30 hover:text-black"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {allTemplates
                    .filter(t => templateFilter === 'all' || t.status === templateFilter)
                    .map((t) => (
                      <div key={t.id} className="bg-white p-6 rounded-[48px] border border-black/5 shadow-sm overflow-hidden group hover:shadow-2xl transition-all">
                        <div className="aspect-square rounded-[36px] overflow-hidden mb-6 relative">
                          <img src={t.image_urls?.[0]} alt={t.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                          <div className="absolute top-4 right-4 flex gap-2">
                            <span className={cn(
                              "px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest backdrop-blur-md",
                              t.status === 'published' ? 'bg-emerald-500/90 text-white' :
                                t.status === 'approved' ? 'bg-blue-500/90 text-white' :
                                  t.status === 'pending' ? 'bg-amber-500/90 text-white' : 'bg-black/40 text-white'
                            )}>
                              {t.status}
                            </span>
                          </div>
                        </div>

                        <div className="px-2">
                          <h3 className="text-base font-black text-black tracking-tight uppercase mb-1 truncate">{t.name}</h3>
                          <p className="text-[10px] text-black/30 font-bold uppercase tracking-widest mb-6">
                            Designer: {t.designer_id ? `#${t.designer_id}` : "System / Legacy"} • Category: {t.category || "Uncategorized"}
                          </p>

                          <div className="flex gap-2">
                            {t.status === 'pending' && (
                              <button
                                onClick={() => handleTemplateAction(t.id, 'approved')}
                                className="flex-1 py-4 bg-emerald-500 text-white rounded-[20px] font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:scale-[1.05] transition-transform"
                              >
                                Approve
                              </button>
                            )}
                            {(t.status === 'approved' || t.status === 'pending') && (
                              <button
                                onClick={() => handleTemplateAction(t.id, 'published')}
                                className="flex-1 py-4 bg-black text-white rounded-[20px] font-black text-[10px] uppercase tracking-widest shadow-lg hover:scale-[1.05] transition-transform"
                              >
                                Publish
                              </button>
                            )}
                            {t.status === 'published' && (
                              <button
                                onClick={() => handleTemplateAction(t.id, 'approved')}
                                className="flex-1 py-4 bg-amber-500 text-white rounded-[20px] font-black text-[10px] uppercase tracking-widest shadow-lg shadow-amber-500/20 hover:scale-[1.05] transition-transform"
                              >
                                Unpublish
                              </button>
                            )}
                            <button
                              onClick={() => handleTemplateAction(t.id, 'delete')}
                              className="py-4 px-6 bg-red-100 text-red-600 rounded-[20px] hover:bg-red-600 hover:text-white transition-all group/del"
                              title="Delete Permanently"
                            >
                              <Trash2 className="w-5 h-5 group-hover/del:animate-bounce" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  {allTemplates.filter(t => templateFilter === 'all' || t.status === templateFilter).length === 0 && (
                    <div className="col-span-full py-40 text-center">
                      <div className="text-black/20 font-black uppercase tracking-[0.4em] text-xs">No {templateFilter} templates found</div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'overview' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="lg:col-span-12 space-y-12">
                <div className="grid md:grid-cols-2 gap-12">
                  <div className="bg-white p-10 rounded-[48px] border border-black/5 shadow-sm">
                    <h3 className="text-xs font-black uppercase tracking-[0.4em] text-black/20 mb-10">Quick Logs</h3>
                    <div className="space-y-8">
                      {designers.slice(0, 5).map((d, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={cn("w-2 h-2 rounded-full", isOnline(d.last_active) ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "bg-black/10")} />
                            <div className="text-[10px] font-black uppercase tracking-widest text-black/60">{d.name} Role: {d.role}</div>
                          </div>
                          <div className="text-[8px] font-bold text-black/20">
                            {isOnline(d.last_active) ? "ONLINE" : "OFFLINE"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-black text-white p-12 rounded-[48px] flex flex-col justify-between overflow-hidden relative">
                    <div className="relative z-10">
                      <div className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 mb-6">System Health</div>
                      <div className="text-4xl font-black tracking-tighter uppercase mb-4">Operations <br /> are Green.</div>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-white/20">All cloud and on-prem systems functioning normally.</p>
                    </div>
                    <div className="mt-12 flex gap-4">
                      <div className="bg-white/10 p-4 rounded-2xl border border-white/5 backdrop-blur-sm">
                        <TrendingUp className="w-6 h-6 text-emerald-400" />
                      </div>
                      <div className="bg-white/10 p-4 rounded-2xl border border-white/5 backdrop-blur-sm">
                        <BarChart3 className="w-6 h-6 text-blue-400" />
                      </div>
                    </div>
                    <GlobeIcon className="absolute -bottom-20 -right-20 w-80 h-80 text-white/[0.03]" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24" height="24"
      viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20" />
      <path d="M2 12h20" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20" />
      <path d="M12 2a14.5 14.5 0 0 1 0 20" />
    </svg>
  );
}
