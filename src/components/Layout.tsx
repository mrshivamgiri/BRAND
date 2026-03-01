import { Link, useLocation } from "react-router-dom";
import { User } from "../types";
import { LayoutDashboard, Palette, ShieldCheck, LogOut, Sparkles } from "lucide-react";
import { cn } from "../lib/utils";
import { motion, useSpring, useMotionValue } from "framer-motion";
import { useEffect, useState } from "react";

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  logout: () => void;
}

function CustomCursor() {
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const [isHovering, setIsHovering] = useState(false);

  const springConfig = { damping: 20, stiffness: 200, mass: 0.5 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      const target = e.target as HTMLElement;
      const isClickable =
        target.tagName === 'A' ||
        target.tagName === 'BUTTON' ||
        target.closest('a') !== null ||
        target.closest('button') !== null ||
        target.style.cursor === 'pointer';

      setIsHovering(isClickable);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 bg-black rounded-full pointer-events-none z-[9999] hidden md:block"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      />
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 border border-black/10 rounded-full pointer-events-none z-[9998] hidden md:block"
        animate={{
          scale: isHovering ? 2 : 1,
          backgroundColor: isHovering ? "rgba(0,0,0,0.05)" : "rgba(0,0,0,0)",
          borderColor: isHovering ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.1)",
        }}
        style={{
          x: cursorX,
          y: cursorY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      />
    </>
  );
}

export default function Layout({ children, user, logout }: LayoutProps) {
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, show: !!user },
    { name: "Designer", path: "/designer", icon: Palette, show: user?.role === 'designer' || user?.role === 'admin' },
    { name: "Admin", path: "/admin", icon: ShieldCheck, show: user?.role === 'admin' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans select-none md:cursor-none">
      <CustomCursor />
      {!location.pathname.startsWith('/dashboard') && (
        <header className="bg-white border-b border-black/5 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-black">BrandFlow AI</span>
            </Link>

            <nav className="flex items-center gap-6">
              {navItems.filter(item => item.show).map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-2 text-sm font-medium transition-colors hover:text-black",
                    location.pathname === item.path ? "text-black" : "text-black/50"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </Link>
              ))}

              {user ? (
                <button
                  onClick={logout}
                  className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              ) : (
                <Link
                  to="/"
                  className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-black/80 transition-all shadow-sm"
                >
                  Get Started
                </Link>
              )}
            </nav>
          </div>
        </header>
      )}

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-white border-t border-black/5 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-black/40">
            © 2026 BrandFlow AI. Built for small businesses.
          </p>
        </div>
      </footer>
    </div>
  );
}
