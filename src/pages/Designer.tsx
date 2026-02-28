import { useState, useRef, useEffect } from "react";
import { User, Template } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  Upload, Plus, Settings, Eye, Save, Trash2, Layers,
  MousePointer2, CheckCircle2, Type, Move, LayoutDashboard,
  Grid, Briefcase, BarChart3, Clock, TrendingUp, Download,
  MoreVertical, Edit3, Archive, Ban, UserCircle, Wallet, ArrowRight
} from "lucide-react";
import { Stage, Layer, Rect, Text, Transformer, Group, Image as KonvaImage } from "react-konva";
import useImage from "use-image";

interface DesignerProps {
  user: User;
}

const URLElement = ({ url, isLogo, rule, onUpdate, sampleText }: any) => {
  const [image] = useImage(url || "", "anonymous");
  const shapeRef = useRef<any>(null);
  const trRef = useRef<any>(null);
  const [isSelected, setIsSelected] = useState(false);

  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  const commonProps = {
    ref: shapeRef,
    x: rule.x,
    y: rule.y,
    draggable: true,
    onClick: () => setIsSelected(!isSelected),
    onDragEnd: (e: any) => onUpdate({ ...rule, x: e.target.x(), y: e.target.y() }),
    stroke: isSelected ? "#3b82f6" : "transparent",
    strokeWidth: 2,
  };

  if (isLogo) {
    return (
      <>
        {image ? (
          <KonvaImage
            image={image}
            {...commonProps}
            width={rule.width}
            height={rule.height}
            onTransformEnd={() => {
              const node = shapeRef.current;
              if (!node) return;
              const scaleX = node.scaleX();
              const scaleY = node.scaleY();
              node.scaleX(1);
              node.scaleY(1);
              onUpdate({
                ...rule,
                x: node.x(),
                y: node.y(),
                width: Math.max(20, node.width() * scaleX),
                height: Math.max(20, node.height() * scaleY),
              });
            }}
          />
        ) : (
          <Rect
            {...commonProps}
            width={rule.width}
            height={rule.height}
            fill="#e5e7eb"
            opacity={0.6}
            onTransformEnd={() => {
              const node = shapeRef.current;
              if (!node) return;
              const scaleX = node.scaleX();
              const scaleY = node.scaleY();
              node.scaleX(1);
              node.scaleY(1);
              onUpdate({
                ...rule,
                x: node.x(),
                y: node.y(),
                width: Math.max(20, node.width() * scaleX),
                height: Math.max(20, node.height() * scaleY),
              });
            }}
          />
        )}
        {isSelected && (
          <Transformer
            ref={trRef}
            rotateEnabled={false}
            boundBoxFunc={(oldBox, newBox) => (newBox.width < 20 || newBox.height < 20 ? oldBox : newBox)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <Text
        {...commonProps}
        text={sampleText || "BRAND NAME"}
        fontSize={rule.fontSize}
        fill={rule.color}
        fontStyle="bold"
        fontFamily="Inter"
        onTransformEnd={() => {
          const node = shapeRef.current;
          if (!node) return;
          const scaleX = node.scaleX();
          node.scaleX(1);
          node.scaleY(1);
          onUpdate({
            ...rule,
            x: node.x(),
            y: node.y(),
            fontSize: Math.max(8, rule.fontSize * scaleX),
          });
        }}
      />
      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled={false}
          enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
        />
      )}
    </>
  );
};

const TemplateCanvas = ({ imageUrl, logoRule, setLogoRule, textRule, setTextRule, previewMode }: any) => {
  const [image] = useImage(imageUrl || "", "anonymous");
  return (
    <div className={`bg-white rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 origin-top relative border-8 border-white ${previewMode === 'mobile' ? 'w-[320px] h-[580px] scale-90' : 'w-[500px] h-[500px]'}`}>
      <Stage
        width={previewMode === 'mobile' ? 320 : 500}
        height={previewMode === 'mobile' ? 580 : 500}
        scaleX={(previewMode === 'mobile' ? 320 : 500) / 800}
        scaleY={(previewMode === 'mobile' ? 580 : 500) / 800}
      >
        <Layer>
          {image && <KonvaImage image={image} width={800} height={800} />}

          {/* Top-Left Brand Logo (Luxury Square) */}
          {logoRule.layoutMode === 'pro' && (
            <Group x={30} y={30}>
              <Rect width={84} height={84} fill="#0f172a" cornerRadius={16} />
              <Text x={22} y={22} width={40} height={40} text="✨" fontSize={26} fill="#f1f5f9" />
            </Group>
          )}

          {/* Luxury Branding Strip */}
          {logoRule.layoutMode === 'pro' && (
            <>
              {/* Primary Dark Bar (Elegance) */}
              <Rect x={0} y={630} width={800} height={90} fill="#0f172a" />
              {/* Secondary Light Bar (Luxury Ivory) */}
              <Rect x={0} y={720} width={800} height={80} fill="#fdfbf7" cornerRadius={[0, 0, 20, 20]} />
              {/* Logo Base (Refined Luxury Circle) */}
              <Rect x={30} y={605} width={170} height={170} fill="#ffffff" cornerRadius={85} stroke="#0f172a" strokeWidth={4} shadowBlur={20} shadowOpacity={0.5} />
            </>
          )}

          <URLElement isLogo={true} rule={{
            ...logoRule,
            x: logoRule.layoutMode === 'pro' ? 40 : logoRule.x,
            y: logoRule.layoutMode === 'pro' ? 615 : logoRule.y,
            width: logoRule.layoutMode === 'pro' ? 150 : logoRule.width,
            height: logoRule.layoutMode === 'pro' ? 150 : logoRule.height
          }} onUpdate={setLogoRule} />

          <URLElement isLogo={false} rule={{
            ...textRule,
            x: logoRule.layoutMode === 'pro' ? 220 : textRule.x,
            y: logoRule.layoutMode === 'pro' ? 660 : textRule.y,
            fontSize: logoRule.layoutMode === 'pro' ? 42 : textRule.fontSize,
            color: logoRule.layoutMode === 'pro' ? "#f8fafc" : textRule.color
          }} onUpdate={setTextRule} />

          {/* Premium Preview Labels */}
          {logoRule.layoutMode === 'pro' && (
            <>
              <Text text="YOUR DESIGNATION" x={220} y={692} fontSize={14} fill="#94a3b8" fontFamily="Space Grotesk" fontStyle="500" letterSpacing={2} />
              <Group x={220} y={745}>
                <Text text="📞" fontSize={22} fill="#0f172a" />
                <Text text="+91 00000 00000" x={35} y={0} fontSize={26} fill="#0f172a" fontFamily="Space Grotesk" fontStyle="700" />
              </Group>
              <Text text="www.yourbrand.com" x={410} y={747} width={340} align="right" fontSize={22} fill="#0f172a" fontFamily="Space Grotesk" fontStyle="500" opacity={0.8} />
            </>
          )}
        </Layer>
      </Stage>
    </div>
  );
};

export default function Designer({ user }: DesignerProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<any>(null);
  const [myTemplates, setMyTemplates] = useState<Template[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);

  // Upload State
  const [uploadStep, setUploadStep] = useState(1);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Festival");
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [images, setImages] = useState<(File | null)[]>(Array(1).fill(null));
  const [previewUrls, setPreviewUrls] = useState<string[]>(Array(1).fill(""));
  const [tagsInput, setTagsInput] = useState("");
  const [logoRule, setLogoRule] = useState<any>({ x: 50, y: 630, width: 140, height: 140, layoutMode: 'pro' });
  const [textRule, setTextRule] = useState({ x: 220, y: 665, fontSize: 32, color: "#ffffff" });
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [useProLayout, setUseProLayout] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchData();
  }, [user.id]);

  const fetchData = async () => {
    try {
      const [statsRes, templatesRes, catsRes, assetsRes] = await Promise.all([
        fetch(`/api/designer/stats?designerId=${user.id}`),
        fetch(`/api/designer/templates?designerId=${user.id}`),
        fetch("/api/categories"),
        fetch(`/api/assets?designerId=${user.id}`)
      ]);

      setStats(await statsRes.json());
      setMyTemplates(await templatesRes.json());
      setCategories(await catsRes.json());
      setAssets(await assetsRes.json());
    } catch (error) {
      console.error("Error fetching designer data", error);
    }
  };


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setImages([files[0]]);
      setPreviewUrls([URL.createObjectURL(files[0])]);
    }
    e.target.value = "";
  };

  const removeImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImages([null]);
    setPreviewUrls([""]);
  };

  const handlePublish = async () => {
    setLoading(true);
    const formData = new FormData();

    // Check if we have a new image or an existing one
    const existingImages: string[] = [];
    if (images[0]) {
      formData.append("images", images[0]);
    } else if (previewUrls[0] && !previewUrls[0].startsWith('blob:')) {
      existingImages.push(previewUrls[0]);
    }

    if (existingImages.length === 0 && !images[0]) {
      alert("Please upload a template image.");
      setLoading(false);
      return;
    }

    formData.append("existingImages", JSON.stringify(existingImages));
    formData.append("designerId", user.id.toString());
    formData.append("name", name);
    formData.append("description", description);
    formData.append("category", isNewCategory ? newCategoryName : category);
    formData.append("tags", JSON.stringify(tagsInput.split(",").map(t => t.trim()).filter(Boolean)));
    formData.append("config", JSON.stringify({ logo: logoRule, text: textRule }));

    const url = editingId ? `/api/templates/${editingId}` : "/api/templates";
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, { method, body: formData });
      if (res.ok) {
        setSuccess(true);
        fetchData();
        setTimeout(() => {
          setSuccess(false);
          setActiveTab("templates");
          resetUpload();
        }, 2000);
      }
    } catch (error) {
      alert("Failed to publish template");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (template: any) => {
    setEditingId(template.id);
    setName(template.name);
    setDescription(template.description || "");
    setCategory(template.category);
    setTagsInput(Array.isArray(template.tags) ? template.tags.join(", ") : "");

    const config = JSON.parse(template.config || "{}");
    if (config.logo) setLogoRule(config.logo);
    if (config.text) setTextRule(config.text);

    const urls = Array(1).fill("");
    if (template.image_urls && template.image_urls.length > 0) {
      urls[0] = template.image_urls[0];
    }
    setPreviewUrls(urls);
    setImages([null]);

    setActiveTab("upload");
    setUploadStep(1);
  };

  const handleDeleteTemplate = async (id: number) => {
    if (!confirm("Are you sure you want to delete this template?")) return;
    await fetch(`/api/templates/${id}`, { method: "DELETE" });
    fetchData();
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm("Delete this section?")) return;
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    fetchData();
  };

  const handleWithdraw = () => {
    alert("Withdrawal request of ₹" + (user.id * 100) + " has been sent to processing.");
  };

  const resetUpload = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setCategory("Festival");
    setTagsInput("");
    setImages([null]);
    setPreviewUrls([""]);
    setUploadStep(1);
    setLogoRule({ x: 50, y: 50, width: 100, height: 100 });
    setTextRule({ x: 50, y: 160, fontSize: 32, color: "#ffffff" });
  };

  const renderOverview = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Templates", value: stats?.totalTemplates || 0, icon: Grid, color: "bg-blue-500" },
          { label: "Total Views", value: stats?.totalViews || 0, icon: Eye, color: "bg-emerald-500" },
          { label: "Total Downloads", value: stats?.totalDownloads || 0, icon: Download, color: "bg-purple-500" },
          { label: "Pending Review", value: stats?.pendingTemplates || 0, icon: Clock, color: "bg-amber-500" },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-[32px] border border-black/5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className={`${item.color} w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg`}>
              <item.icon className="w-6 h-6" />
            </div>
            <p className="text-black/40 font-bold text-xs uppercase tracking-widest">{item.label}</p>
            <h3 className="text-3xl font-black mt-1">{item.value.toLocaleString()}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[40px] border border-black/5 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold">Most Used Template</h3>
            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
              Trending
            </span>
          </div>
          {stats?.mostUsedTemplate ? (
            <div className="flex items-center gap-6">
              <div className="w-32 h-32 bg-black/5 rounded-3xl overflow-hidden flex-shrink-0">
                {/* Find the template details for image */}
                {myTemplates.find(t => t.name === stats.mostUsedTemplate)?.image_urls[0] && (
                  <img
                    src={myTemplates.find(t => t.name === stats.mostUsedTemplate)?.image_urls[0]}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div>
                <h4 className="text-2xl font-black">{stats.mostUsedTemplate}</h4>
                <p className="text-black/50 mt-1">This template has the highest conversion rate this week.</p>
                <button
                  onClick={() => setActiveTab("templates")}
                  className="mt-4 text-sm font-bold flex items-center gap-2 hover:translate-x-1 transition-transform"
                >
                  View full analytics <TrendingUp className="w-4 h-4 text-emerald-500" />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-black/20 font-bold">No data available yet</div>
          )}
        </div>

        <div className="bg-black text-white p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2">Designer Earning</h3>
            <p className="text-white/50 text-sm mb-8">Withdraw your earnings directly to your UPI/Bank account.</p>
            <div className="text-4xl font-black mb-1">₹{user.id * 100}.00</div>
            <p className="text-emerald-400 text-xs font-bold flex items-center gap-1 mb-8">
              <TrendingUp className="w-3 h-3" /> +12% from last month
            </p>
            <button
              onClick={handleWithdraw}
              className="w-full bg-white text-black py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/90"
            >
              <Wallet className="w-5 h-5" /> Withdraw Money
            </button>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16" />
        </div>
      </div>
    </div>
  );

  const renderTemplates = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black">My Templates ({myTemplates.length})</h2>
        <button
          onClick={() => { resetUpload(); setActiveTab("upload"); }}
          className="bg-black text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Create Design
        </button>
      </div>

      <div className="bg-white rounded-[40px] border border-black/5 overflow-hidden shadow-sm">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-black text-white">
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-widest">Template</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-widest">Category</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-widest">Stats</th>
              <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {myTemplates.map((template, idx) => (
                <motion.tr
                  key={template.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="group hover:bg-black/[0.02] border-b border-black/5 last:border-0"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-black/5 overflow-hidden flex-shrink-0">
                        <img src={template.image_urls[0]} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="font-bold text-sm">{template.name}</div>
                        <div className="text-[10px] text-black/40 font-medium">Added {new Date(template.created_at).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold px-3 py-1 bg-black/5 rounded-full">{template.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${template.status === "approved" ? "bg-emerald-500" :
                        template.status === "pending" ? "bg-amber-500" : "bg-red-500"
                        }`} />
                      <span className="text-xs font-bold capitalize">{template.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex flex-col items-end">
                      <div className="text-sm font-black flex items-center gap-1"><Eye className="w-3 h-3" /> {template.views}</div>
                      <div className="text-[10px] text-black/40 font-bold uppercase tracking-widest"><Download className="w-3 h-3 inline pb-0.5" /> {template.downloads} downloads</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(template)}
                        className="p-2 hover:bg-black/5 rounded-lg transition-colors"
                      >
                        <Edit3 className="w-4 h-4 text-black/40 group-hover:text-black" />
                      </button>
                      <button
                        onClick={() => handleDeleteTemplate(template.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-black/40 hover:text-red-500" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
        {myTemplates.length === 0 && (
          <div className="py-20 text-center font-bold text-black/20">You haven&apos;t uploaded any templates yet.</div>
        )}
      </div>
    </div>
  );

  const renderUpload = () => {
    return (
      <div className="grid lg:grid-cols-4 gap-8">
        {/* Navigation */}
        <div className="space-y-3">
          {[
            { id: 1, label: "Images", icon: Grid },
            { id: 2, label: "Branding Zones", icon: Layers },
            { id: 3, label: "Details & Publish", icon: Save },
          ].map(step => (
            <button
              key={step.id}
              onClick={() => setUploadStep(step.id)}
              className={`w-full flex items-center gap-4 px-6 py-5 rounded-2xl font-bold text-sm transition-all ${uploadStep === step.id ? "bg-black text-white shadow-xl" : "bg-white text-black/40 hover:bg-black/5"
                }`}
            >
              <step.icon className="w-5 h-5" /> {step.label}
            </button>
          ))}
          <button
            onClick={resetUpload}
            className="w-full flex items-center gap-4 px-6 py-5 rounded-2xl font-bold text-sm text-red-500 hover:bg-red-50 transition-all mt-8"
          >
            <Trash2 className="w-5 h-5" /> Discard Draft
          </button>
        </div>

        <div className="lg:col-span-3">
          {uploadStep === 1 && (
            <div className="bg-white rounded-[40px] border border-black/5 p-12 min-h-full flex flex-col items-center justify-center text-center shadow-sm">
              <div className="w-full max-w-xl">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`group relative aspect-video border-4 border-dashed rounded-[48px] flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all ${previewUrls[0]
                    ? "border-emerald-500 bg-emerald-50/5"
                    : "border-black/5 hover:border-black/10 bg-black/[0.01]"
                    }`}
                >
                  {previewUrls[0] ? (
                    <>
                      <img src={previewUrls[0]} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
                        <div className="bg-white text-black px-6 py-3 rounded-2xl font-bold shadow-2xl flex items-center gap-2">
                          <Edit3 className="w-5 h-5" /> Change Template
                        </div>
                        <button
                          onClick={removeImage}
                          className="text-white/60 hover:text-red-400 font-bold text-sm transition-colors"
                        >
                          Remove Image
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-6 p-12">
                      <div className="w-24 h-24 bg-black/5 rounded-[32px] flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload className="w-10 h-10 text-black/20" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-black text-black mb-2">Upload Master Template</h2>
                        <p className="text-black/40 text-sm">Drag and drop or click to browse. <br />High quality (PNG/JPG) recommended.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
              />

              {previewUrls[0] && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setUploadStep(2);
                  }}
                  className="mt-12 bg-black text-white px-12 py-6 rounded-[32px] font-black shadow-2xl hover:bg-black/80 active:scale-95 transition-all flex items-center gap-4"
                >
                  Continue to Branding Zones <ArrowRight className="w-6 h-6" />
                </button>
              )}
            </div>
          )}

          {uploadStep === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="bg-black rounded-[40px] p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-white text-xl font-bold">Configure Branding Zones</h3>
                    <p className="text-white/40 text-xs mt-1">Drag and resize placeholders to define where user brand assets will appear.</p>
                  </div>
                  <div className="flex bg-white/10 p-1 rounded-xl">
                    <button
                      onClick={() => setPreviewMode('desktop')}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${previewMode === 'desktop' ? 'bg-white text-black shadow-lg' : 'text-white/40'}`}
                    >
                      Desktop
                    </button>
                    <button
                      onClick={() => setPreviewMode('mobile')}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${previewMode === 'mobile' ? 'bg-white text-black shadow-lg' : 'text-white/40'}`}
                    >
                      Mobile
                    </button>
                  </div>
                </div>

                {!previewUrls[0] ? (
                  <div className="bg-white/5 rounded-3xl p-20 text-center">
                    <Upload className="w-12 h-12 text-white/20 mx-auto mb-4" />
                    <p className="text-white font-bold">No master template uploaded</p>
                    <button onClick={() => setUploadStep(1)} className="mt-4 bg-white text-black px-6 py-2 rounded-xl text-sm font-bold">Go Back</button>
                  </div>
                ) : (
                  <div className="flex justify-center flex-col items-center gap-8">
                    <TemplateCanvas
                      imageUrl={previewUrls[0]}
                      logoRule={logoRule}
                      setLogoRule={setLogoRule}
                      textRule={textRule}
                      setTextRule={setTextRule}
                      previewMode={previewMode}
                    />

                    {/* Layout Presets */}
                    <div className="w-full max-w-lg space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-white/40">Template Branding Mode</label>
                        <div className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-[8px] font-black uppercase rounded">Recommended</div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() => {
                            setLogoRule({ x: 50, y: 630, width: 140, height: 140, layoutMode: 'pro' });
                            setTextRule({ ...textRule, x: 220, y: 665, color: '#ffffff' });
                          }}
                          className={`p-5 rounded-[32px] border-2 transition-all text-left relative overflow-hidden group ${logoRule.layoutMode === 'pro' ? 'border-emerald-500 bg-emerald-500/10 text-white' : 'border-white/5 hover:border-white/10 text-white/40'}`}
                        >
                          <div className="relative z-10">
                            <div className="font-black text-sm uppercase tracking-tighter mb-1">Standard Branding</div>
                            <div className="text-[10px] opacity-60 leading-tight">Fixed professional strip at bottom (Safe & Fast)</div>
                          </div>
                          {logoRule.layoutMode === 'pro' && <div className="absolute top-4 right-4"><CheckCircle2 className="w-4 h-4 text-emerald-500" /></div>}
                        </button>

                        <button
                          onClick={() => {
                            setLogoRule({ x: 50, y: 50, width: 100, height: 100, layoutMode: 'custom' });
                            setTextRule({ ...textRule, x: 50, y: 160 });
                          }}
                          className={`p-5 rounded-[32px] border-2 transition-all text-left ${logoRule.layoutMode !== 'pro' ? 'border-white bg-white/10 text-white' : 'border-white/5 hover:border-white/10 text-white/40'}`}
                        >
                          <div className="font-black text-sm uppercase tracking-tighter mb-1">Legacy Custom</div>
                          <div className="text-[10px] opacity-60 leading-tight">Manually place logo & name anywhere</div>
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
                      <div className="bg-white/5 p-6 rounded-[28px] border border-white/5">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block mb-4">Text Styling</label>
                        <input
                          type="range" min="12" max="150" value={textRule.fontSize}
                          onChange={e => setTextRule({ ...textRule, fontSize: parseInt(e.target.value) })}
                          className="w-full accent-white"
                        />
                        <div className="flex gap-2 mt-4">
                          {["#ffffff", "#000000", "#ff4757", "#2ed573", "#1e90ff"].map(c => (
                            <button
                              key={c} onClick={() => setTextRule({ ...textRule, color: c })}
                              className={`w-6 h-6 rounded-full border-2 ${textRule.color === c ? 'border-white' : 'border-transparent'}`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="bg-amber-500/10 p-6 rounded-[28px] border border-amber-500/20 flex flex-col justify-center">
                        <h4 className="text-amber-500 text-sm font-bold flex items-center gap-2 mb-2"><TrendingUp className="w-4 h-4" /> Pro Tip</h4>
                        <p className="text-white/60 text-xs">Place the logo in an area with high contrast for better visibility.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-4 mt-12">
                <button
                  onClick={() => setUploadStep(1)}
                  className="px-10 py-5 rounded-2xl font-bold border-2 border-black/5 hover:bg-black/5 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => setUploadStep(3)}
                  className="px-10 py-5 rounded-2xl font-bold bg-black text-white shadow-xl hover:bg-black/80 transition-all flex items-center gap-2"
                >
                  Continue to Details <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {uploadStep === 3 && (
            <div className="max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4">
              <div className="bg-white p-10 rounded-[40px] border border-black/5 shadow-xl space-y-6">
                <h3 className="text-2xl font-black">Post Details</h3>
                <div>
                  <label className="text-xs font-bold text-black/40 uppercase tracking-widest block mb-1">Template Name</label>
                  <input
                    type="text" value={name} onChange={e => setName(e.target.value)}
                    placeholder="e.g. Minimalist Diwali Wish"
                    className="w-full p-4 bg-black/[0.02] border border-black/5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-black/40 uppercase tracking-widest block mb-1">Description (Optional)</label>
                  <textarea
                    value={description} onChange={e => setDescription(e.target.value)}
                    placeholder="Write a few lines about this design..."
                    className="w-full p-4 bg-black/[0.02] border border-black/5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black h-32"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-black/40 uppercase tracking-widest block mb-1">Category</label>
                    <select
                      value={category} onChange={e => setCategory(e.target.value)}
                      className="w-full p-4 bg-black/[0.02] border border-black/5 rounded-2xl appearance-none"
                    >
                      {categories.map(c => <option key={c.id} value={c.name}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-black/40 uppercase tracking-widest block mb-1">Tags (Comma separated)</label>
                    <input
                      type="text" value={tagsInput} onChange={e => setTagsInput(e.target.value)}
                      placeholder="festival, bright, poster"
                      className="w-full p-4 bg-black/[0.02] border border-black/5 rounded-2xl"
                    />
                  </div>
                </div>
                <button
                  onClick={handlePublish}
                  disabled={loading}
                  className="w-full bg-black text-white py-5 rounded-[24px] font-black text-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-3"
                >
                  {loading ? "Publishing..." : <><CheckCircle2 className="w-6 h-6" /> Publish Template</>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderAssets = () => (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black">Asset Library</h2>
        <input
          type="file"
          id="asset-upload"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const formData = new FormData();
            formData.append("asset", file);
            formData.append("designerId", user.id.toString());
            formData.append("name", file.name);
            formData.append("type", file.type.split('/')[1]);
            setLoading(true);
            await fetch("/api/assets", { method: "POST", body: formData });
            setLoading(false);
            fetchData();
          }}
        />
        <button
          onClick={() => document.getElementById('asset-upload')?.click()}
          className="bg-black text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Upload Asset
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        <div className="aspect-square border-2 border-dashed border-black/5 rounded-[32px] flex flex-col items-center justify-center text-black/20 hover:border-black/20 bg-black/[0.01] cursor-pointer transition-all">
          <Plus className="w-8 h-8 mb-2" />
          <span className="text-[10px] uppercase font-bold tracking-widest">New Asset</span>
        </div>
        {assets.map(asset => (
          <div key={asset.id} className="aspect-square bg-white border border-black/5 rounded-[32px] overflow-hidden group shadow-sm">
            <div className="w-full h-full p-4 flex items-center justify-center bg-black/[0.02]">
              <img src={asset.url} className="max-w-full max-h-full object-contain" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-3 bg-white border-t border-black/5 translate-y-full group-hover:translate-y-0 transition-transform">
              <p className="text-[10px] font-bold truncate">{asset.name}</p>
              <p className="text-[8px] text-black/40 uppercase font-black">{asset.type}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <div className="max-w-[1600px] mx-auto px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Sidebar */}
          <aside className="w-full lg:w-72 shrink-0 space-y-10">
            <div className="flex items-center gap-4 px-2">
              <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white shadow-xl">
                <Move className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight">Studio</h1>
                <p className="text-[10px] text-black/40 font-bold uppercase tracking-widest">Designer Mode</p>
              </div>
            </div>

            <nav className="space-y-2">
              {[
                { id: "overview", label: "Overview", icon: LayoutDashboard },
                { id: "templates", label: "My Templates", icon: Briefcase },
                { id: "upload", label: "Create Design", icon: Plus },
                { id: "assets", label: "Asset Library", icon: Layers },
                { id: "categories", label: "Sections", icon: Grid },
                { id: "analytics", label: "Analytics", icon: BarChart3 },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === "upload") resetUpload();
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-sm transition-all ${activeTab === item.id ? "bg-white text-black shadow-xl ring-1 ring-black/5" : "text-black/40 hover:text-black"
                    }`}
                >
                  <item.icon className="w-5 h-5" /> {item.label}
                </button>
              ))}
            </nav>

            <div className="bg-black rounded-[32px] p-8 text-white relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mb-1">Current User</p>
                <h4 className="font-bold truncate mb-6">{user.name}</h4>
                <button className="w-full py-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors text-xs font-bold flex items-center justify-center gap-2">
                  <Settings className="w-4 h-4" /> Settings
                </button>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-colors" />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <header className="mb-10 flex items-center justify-between">
              <div>
                <h2 className="text-4xl font-black capitalize">{activeTab.replace("-", " ")}</h2>
                <p className="text-black/40 font-medium">Welcome back, {user.name.split(' ')[0]}!</p>
              </div>
              {activeTab !== "upload" && (
                <button
                  onClick={() => { resetUpload(); setActiveTab("upload"); }}
                  className="bg-black text-white px-8 py-4 rounded-2xl font-black shadow-2xl hover:scale-105 transition-transform flex items-center gap-3"
                >
                  <Upload className="w-5 h-5" /> Create Design
                </button>
              )}
            </header>

            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="min-h-[70vh]"
            >
              {activeTab === "overview" && renderOverview()}
              {activeTab === "templates" && renderTemplates()}
              {activeTab === "upload" && renderUpload()}
              {activeTab === "assets" && renderAssets()}
              {activeTab === "categories" && (
                <div className="space-y-8 animate-in fade-in">
                  <div className="bg-white p-10 rounded-[40px] border border-black/5 shadow-sm">
                    <h3 className="text-xl font-black mb-6">Manage Homepage Sections</h3>
                    <div className="space-y-4 max-w-lg">
                      <div className="flex gap-4">
                        <input
                          id="new-cat-name"
                          className="flex-1 p-4 bg-black/[0.02] border border-black/5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black"
                          placeholder="New Section Name"
                        />
                        <button
                          onClick={async () => {
                            const input = document.getElementById('new-cat-name') as HTMLInputElement;
                            if (!input.value) return;
                            await fetch("/api/categories", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ name: input.value, label: input.value })
                            });
                            input.value = "";
                            fetchData();
                          }}
                          className="bg-black text-white px-8 rounded-2xl font-bold"
                        >
                          Add
                        </button>
                      </div>
                      <div className="pt-8">
                        <p className="text-[10px] font-black text-black/40 uppercase tracking-widest mb-4">Current Sections</p>
                        <div className="grid grid-cols-2 gap-3">
                          {categories.map(cat => (
                            <div key={cat.id} className="p-4 bg-black/[0.02] rounded-2xl flex items-center justify-between group">
                              <span className="font-bold text-sm">{cat.label}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-black/20 font-black">P: {cat.priority}</span>
                                <button
                                  onClick={() => handleDeleteCategory(cat.id)}
                                  className="p-1 hover:bg-red-50 rounded group-hover:block hidden"
                                >
                                  <Trash2 className="w-3 h-3 text-red-400" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {activeTab === "analytics" && (
                <div className="bg-white p-20 rounded-[40px] text-center font-bold text-black/20">
                  Detailed analytics dashboard coming soon.
                </div>
              )}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}
