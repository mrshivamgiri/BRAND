import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { User, BusinessProfile, Template } from "../types";
import { Stage, Layer, Image as KonvaImage, Text, Rect, Group } from "react-konva";
import useImage from "use-image";
import { Download, ChevronLeft, Layout, Type, Palette, Sparkles, Share2, MessageCircle, Facebook } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

interface EditorProps {
  user: User;
  profile: BusinessProfile | null;
}

export default function Editor({ user, profile }: EditorProps) {
  const { templateId } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const stageRef = useRef<any>(null);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Load template data
  useEffect(() => {
    fetch("/api/templates")
      .then(res => res.json())
      .then(data => {
        const t = data.find((item: Template) => item.id === Number(templateId));
        setTemplate(t);
        setLoading(false);
      });
  }, [templateId]);

  const imageUrls = Array.isArray(template?.image_urls)
    ? template!.image_urls
    : typeof template?.image_urls === "string"
      ? (() => { try { return JSON.parse(template.image_urls); } catch { return []; } })()
      : [];
  const [bgImage] = useImage(imageUrls[selectedImageIndex] || "");
  const [logoImage] = useImage(profile?.logo_url || "");

  let config: {
    logo?: { x: number; y: number; width: number; height: number; layoutMode?: string };
    text?: { x: number; y: number; fontSize: number; color: string }
  } | null = null;
  if (template?.config) {
    try {
      config = typeof template.config === "string" ? JSON.parse(template.config) : template.config;
    } catch {
      config = null;
    }
  }

  const getDataUrl = () => {
    const stage = stageRef.current;
    if (!stage) return null;
    return stage.toDataURL({ pixelRatio: 1080 / 600, mimeType: "image/png" });
  };

  const handleDownload = () => {
    const uri = getDataUrl();
    if (!uri) return;
    const link = document.createElement("a");
    link.download = `${template?.name || "post"}-branded.png`;
    link.href = uri;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shareText = [profile?.company_name, profile?.tagline, profile?.offer_text].filter(Boolean).join(" | ") || "Check out my post!";
  const shareUrl = typeof window !== "undefined" ? window.location.origin + "/" : "";

  const handleShare = (platform: "whatsapp" | "facebook" | "native") => {
    const uri = getDataUrl();
    if (platform === "native" && navigator.share && uri) {
      fetch(uri)
        .then((r) => r.blob())
        .then((blob) => {
          const f = new File([blob], `${template?.name || "post"}.png`, { type: "image/png" });
          return navigator.share({ title: template?.name, text: shareText, files: [f] });
        })
        .catch(() => { });
      return;
    }
    if (platform === "whatsapp") {
      const text = encodeURIComponent(shareText);
      window.open(`https://wa.me/?text=${text}`, "_blank");
    }
    if (platform === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`, "_blank");
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading editor...</div>;
  if (!template) return <div className="flex items-center justify-center min-h-screen">Template not found.</div>;

  return (
    <div className="h-[calc(100vh-64px)] flex overflow-hidden bg-[#F0F1F2]">
      {/* Left Sidebar: Controls */}
      <aside className="w-80 bg-white border-r border-black/5 flex flex-col">
        <div className="p-6 border-b border-black/5">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm font-medium text-black/40 hover:text-black transition-colors mb-6"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <h2 className="text-xl font-bold text-black">Editor</h2>
          <p className="text-xs text-black/40 mt-1">Customize your branded post</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <section>
            <div className="flex items-center justify-between mb-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-black/40">Active Brand Identity</label>
              <div className="bg-emerald-500/10 text-emerald-600 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">Verified</div>
            </div>
            <div className="p-5 rounded-[32px] bg-black text-white shadow-2xl relative overflow-hidden group">
              <div className="relative z-10 flex items-center gap-4">
                <div className="w-14 h-14 bg-white rounded-2xl p-2 flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                  {profile?.logo_url ? <img src={profile.logo_url} className="w-full h-full object-contain" /> : <Sparkles className="w-6 h-6 text-black/20" />}
                </div>
                <div>
                  <div className="text-sm font-black truncate max-w-[140px] uppercase tracking-tighter">{profile?.company_name || "Enter Brand Name"}</div>
                  <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest">{profile?.designation || "No Designation"}</div>
                </div>
              </div>
              <button
                onClick={() => navigate("/dashboard")}
                className="w-full mt-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-black uppercase tracking-widest transition-all backdrop-blur-md"
              >
                Refine Settings
              </button>
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
            </div>
          </section>

          <section>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-black/40 mb-4">Design Variations</label>
            <div className="grid grid-cols-3 gap-2">
              {imageUrls.map((url, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square rounded-xl border-2 overflow-hidden transition-all ${selectedImageIndex === index
                    ? "border-blue-500 ring-2 ring-blue-200"
                    : "border-black/10 hover:border-black/20"
                    }`}
                >
                  <img src={url} alt={`Variation ${index + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-black/5 bg-black/[0.01] space-y-3">
          <button
            onClick={handleDownload}
            className="w-full bg-[#0f172a] bg-animate-luxury text-white py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-xl hover:shadow-black/5 transition-all flex items-center justify-center gap-3"
          >
            <Download className="w-5 h-5" /> Download
          </button>
        </div>
      </aside>

      {/* Main Content: Canvas */}
      <main className="flex-1 flex flex-col items-center justify-center p-12 relative">

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-50 p-16 rounded-[48px] border border-slate-200/50 shadow-inner"
        >
          <div className="bg-white shadow-[0_32px_120px_-20px_rgba(0,0,0,0.3)] border-4 border-white">
            <Stage
              width={520}
              height={520}
              ref={stageRef}
              scaleX={520 / 800}
              scaleY={520 / 800}
            >
              <Layer>
                {/* Background */}
                {bgImage && (
                  <KonvaImage
                    image={bgImage}
                    width={800}
                    height={800}
                  />
                )}

                {/* Luxury Badge (Top Left) */}
                {config?.logo && (config.logo as any).layoutMode === 'pro' && (
                  <Group x={30} y={30}>
                    <Rect width={84} height={84} fill="#0f172a" cornerRadius={16} />
                    <Text x={22} y={22} width={40} height={40} text="✨" fontSize={26} fill="#f1f5f9" />
                  </Group>
                )}

                {/* Luxury Branding Strip */}
                {config?.logo && (config.logo as any).layoutMode === 'pro' && (
                  <>
                    <Rect x={0} y={630} width={800} height={90} fill="#0f172a" />
                    <Rect x={0} y={720} width={800} height={80} fill="#fdfbf7" />
                    <Rect
                      x={30} y={605}
                      width={170} height={170}
                      fill="#ffffff"
                      cornerRadius={85}
                      stroke="#0f172a"
                      strokeWidth={4}
                      shadowColor="rgba(0,0,0,0.2)"
                      shadowBlur={20}
                      shadowOpacity={0.5}
                    />
                  </>
                )}

                {/* Logo */}
                {logoImage && config?.logo && (
                  <KonvaImage
                    image={logoImage}
                    x={(config.logo as any).layoutMode === 'pro' ? 40 : config.logo.x}
                    y={(config.logo as any).layoutMode === 'pro' ? 615 : config.logo.y}
                    width={(config.logo as any).layoutMode === 'pro' ? 150 : config.logo.width}
                    height={(config.logo as any).layoutMode === 'pro' ? 150 : config.logo.height}
                    draggable={(config.logo as any).layoutMode !== 'pro'}
                    cornerRadius={(config.logo as any).layoutMode === 'pro' ? 75 : 0}
                  />
                )}

                {/* Company Name */}
                {profile?.company_name && config?.text && (
                  <Text
                    text={profile.company_name}
                    x={(config.logo as any).layoutMode === 'pro' ? 220 : config.text.x}
                    y={(config.logo as any).layoutMode === 'pro' ? 660 : config.text.y}
                    fontSize={(config.logo as any).layoutMode === 'pro' ? 42 : config.text.fontSize}
                    fill={(config.logo as any).layoutMode === 'pro' ? "#f8fafc" : config.text.color}
                    fontFamily="Space Grotesk"
                    fontStyle="700"
                    align={(config.logo as any).layoutMode === 'pro' ? "left" : "center"}
                    width={550}
                    draggable={(config.logo as any).layoutMode !== 'pro'}
                    letterSpacing={(config.logo as any).layoutMode === 'pro' ? -1 : 0}
                  />
                )}

                {/* Phone Number with Icon */}
                {profile?.contact_phone && config?.logo && (config.logo as any).layoutMode === 'pro' && (
                  <Group x={220} y={745}>
                    <Text text="📞" fontSize={22} fill="#0f172a" />
                    <Text
                      text={profile.contact_phone}
                      x={35} y={0}
                      fontSize={26} fill="#0f172a"
                      fontFamily="Space Grotesk" fontStyle="700"
                      width={300}
                    />
                  </Group>
                )}

                {/* Website */}
                {profile?.website && config?.logo && (config.logo as any).layoutMode === 'pro' && (
                  <Text
                    text={profile.website}
                    x={410} y={747}
                    fontSize={22} fill="#0f172a"
                    fontFamily="Space Grotesk" fontStyle="500"
                    width={340} align="right"
                    opacity={0.8}
                  />
                )}

                {/* Designation */}
                {profile?.designation && config?.logo && (config.logo as any).layoutMode === 'pro' && (
                  <Text
                    text={profile.designation}
                    x={220} y={692}
                    fontSize={14} fill="#94a3b8"
                    fontFamily="Space Grotesk" fontStyle="500"
                    width={400} letterSpacing={2}
                    textTransform="uppercase"
                  />
                )}
              </Layer>
            </Stage>
          </div>
        </motion.div>

        <div className="mt-8 flex items-center gap-6 text-black/40">
          <div className="flex items-center gap-2 text-xs font-medium">
            <kbd className="px-2 py-1 bg-white border border-black/10 rounded shadow-sm">Space</kbd> Pan
          </div>
          <div className="flex items-center gap-2 text-xs font-medium">
            <kbd className="px-2 py-1 bg-white border border-black/10 rounded shadow-sm">⌘</kbd> + <kbd className="px-2 py-1 bg-white border border-black/10 rounded shadow-sm">+</kbd> Zoom
          </div>
        </div>
      </main>
    </div>
  );
}
