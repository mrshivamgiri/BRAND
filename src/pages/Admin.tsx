import { useState } from "react";
import { User } from "../types";
import { motion } from "motion/react";
import { Users, FileText, BarChart3, ShieldCheck, Search, MoreVertical, TrendingUp, DollarSign } from "lucide-react";

interface AdminProps {
  user: User;
}

export default function Admin({ user }: AdminProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const stats = [
    { name: "Total Users", value: "1,284", change: "+12%", icon: Users },
    { name: "Templates", value: "456", change: "+5%", icon: FileText },
    { name: "Revenue", value: "$12,450", change: "+18%", icon: DollarSign },
    { name: "Downloads", value: "8,920", change: "+24%", icon: TrendingUp },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-black mb-2">Admin Panel</h1>
        <p className="text-black/50">Manage the BrandFlow AI ecosystem.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[32px] border border-black/5 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-black/5 rounded-xl flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-black" />
              </div>
              <span className="text-emerald-500 text-xs font-bold">{stat.change}</span>
            </div>
            <div className="text-2xl font-bold text-black">{stat.value}</div>
            <div className="text-xs text-black/40 font-medium uppercase tracking-widest mt-1">{stat.name}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Navigation */}
        <div className="space-y-2">
          {[
            { id: "overview", name: "Overview", icon: BarChart3 },
            { id: "users", name: "User Management", icon: Users },
            { id: "templates", name: "Template Approval", icon: FileText },
            { id: "security", name: "Security", icon: ShieldCheck },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold text-sm transition-all ${
                activeTab === item.id ? "bg-black text-white shadow-lg" : "text-black/40 hover:text-black hover:bg-black/5"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-8">
          <section className="bg-white rounded-[40px] border border-black/5 overflow-hidden shadow-sm">
            <div className="p-8 border-b border-black/5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-black">Recent Users</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20" />
                <input
                  type="text"
                  placeholder="Search users..."
                  className="pl-10 pr-4 py-2 rounded-full border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-black/[0.02]">
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-black/40">User</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-black/40">Plan</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-black/40">Status</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-black/40">Joined</th>
                    <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-black/40"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {[
                    { name: "Alex Johnson", email: "alex@example.com", plan: "Pro", status: "Active", date: "2 hours ago" },
                    { name: "Sarah Miller", email: "sarah@design.co", plan: "Designer", status: "Active", date: "5 hours ago" },
                    { name: "Mike Ross", email: "mike@law.com", plan: "Free", status: "Inactive", date: "1 day ago" },
                  ].map((user, i) => (
                    <tr key={i} className="hover:bg-black/[0.01] transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-black/5 rounded-full flex items-center justify-center font-bold text-black/40">
                            {user.name[0]}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-black">{user.name}</div>
                            <div className="text-xs text-black/40">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="px-3 py-1 rounded-full bg-black/5 text-[10px] font-bold uppercase tracking-widest text-black">
                          {user.plan}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${user.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                          <span className="text-xs font-medium text-black/60">{user.status}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-xs text-black/40 font-medium">{user.date}</td>
                      <td className="px-8 py-6 text-right">
                        <button className="text-black/20 hover:text-black transition-colors">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-6 bg-black/[0.02] text-center">
              <button className="text-sm font-bold text-black/40 hover:text-black transition-colors">
                View All Users
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
