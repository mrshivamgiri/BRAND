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
  const [bgImage] = useImage(imageUrls[selectedImageIndex] || "", "anonymous");
  const [logoImage] = useImage(profile?.logo_url || "", "anonymous");

  // Fallback defaults if config is missing or partial
  const defaultRules = {
    logo: { x: 340, y: 620, width: 120, height: 120 },
    brand: { x: 0, y: 550, fontSize: 42, color: "#000000", fontFamily: "Inter", fontWeight: "bold", align: "center", letterSpacing: 0 },
    mobile: { x: 0, y: 730, fontSize: 24, color: "#000000", fontFamily: "Inter", fontWeight: "bold", align: "center", letterSpacing: 0 },
    strip: { x: 0, y: 680, width: 800, height: 100, fill: "#000000", opacity: 0.8, cornerRadius: 0 },
    layerOrder: ['strip', 'logo', 'brand', 'mobile']
  };

  let config: any = null;
  if (template?.config) {
    try {
      let parsed = typeof template.config === "string" ? JSON.parse(template.config) : template.config;
      if (typeof parsed === "string") parsed = JSON.parse(parsed);
      config = parsed;
    } catch (e) {
      console.error("Config parse error:", e);
    }
  }

  const renderElement = (key: string) => {
    const rule = config?.[key] || (defaultRules as any)[key];
    if (!rule) return null;

    switch (key) {
      case 'strip':
        return (
          <Rect
            key="strip"
            x={rule.x} y={rule.y} width={rule.width} height={rule.height}
            fill={rule.fill} opacity={rule.opacity} cornerRadius={rule.cornerRadius}
          />
        );
      case 'logo':
        return (
          <Group key={`logo-${profile?.logo_url}`} x={rule.x} y={rule.y}>
            <Rect width={rule.width} height={rule.height} cornerRadius={rule.cornerRadius !== undefined ? rule.cornerRadius : rule.width / 2} fill="#ffffff" />
            {logoImage ? (
              <KonvaImage
                image={logoImage}
                width={rule.width}
                height={rule.height}
                cornerRadius={rule.cornerRadius !== undefined ? rule.cornerRadius : rule.width / 2}
              />
            ) : (
              <Text
                text="LOGO"
                width={rule.width}
                height={rule.height}
                verticalAlign="middle"
                align="center"
                fontSize={rule.width / 4}
                fill="#000000"
                opacity={0.3}
              />
            )}
          </Group>
        );
      case 'brand':
        return (
          <Text
            key={`brand-${profile?.company_name}`}
            text={profile?.company_name || "Enter Brand Name"}
            x={rule.x} y={rule.y} fontSize={rule.fontSize} fill={rule.color}
            fontFamily={rule.fontFamily} fontStyle={rule.fontWeight} align={rule.align}
            letterSpacing={rule.letterSpacing} width={800}
          />
        );
      case 'mobile':
        return (
          <Text
            key={`mobile-${profile?.contact_phone}`}
            text={profile?.contact_phone || "No Mobile Number"}
            x={rule.x} y={rule.y} fontSize={rule.fontSize} fill={rule.color}
            fontFamily={rule.fontFamily} fontStyle={rule.fontWeight} align={rule.align}
            letterSpacing={rule.letterSpacing} width={800}
          />
        );
      default: return null;
    }
  };

  const finalOrder = config?.layerOrder || defaultRules.layerOrder;

  const getDataUrl = () => {
    const stage = stageRef.current;
    if (!stage) return null;
    return stage.toDataURL({ pixelRatio: 1080 / 520, mimeType: "image/png" });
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
      {/* ... Left Sidebar Content ... */}
      <aside className="w-80 bg-white border-r border-black/5 flex flex-col">
        <div className="p-6 border-b border-black/5">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm font-medium text-black/40 hover:text-black transition-colors mb-6"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <h2 className="text-xl font-bold text-black">Preview</h2>
          <p className="text-xs text-black/40 mt-1">Your branded creative is ready</p>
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
                  <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest">{profile?.contact_phone || "No Mobile Number"}</div>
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

      <main className="flex-1 flex flex-col items-center justify-center p-12 relative overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-50 p-8 rounded-[48px] border border-slate-200/50 shadow-inner max-w-full"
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
                {/* Background Artwork */}
                {bgImage && <KonvaImage image={bgImage} width={800} height={800} />}

                {/* Dynamically Ordered Frame Elements */}
                {finalOrder.map(key => renderElement(key))}
              </Layer>
            </Stage>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
