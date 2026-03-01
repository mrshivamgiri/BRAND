import { useState, useRef, useEffect } from "react";
import { User, Template, BusinessProfile } from "../types";
import { motion, AnimatePresence } from "motion/react";
import {
  Upload, Plus, Settings, Eye, Save, Trash2, Layers,
  MousePointer2, CheckCircle2, Type, Move, LayoutDashboard,
  Grid, Briefcase, BarChart3, Clock, TrendingUp, Download,
  MoreVertical, Edit3, Archive, Ban, UserCircle, Wallet, ArrowRight, Search, X, Sparkles
} from "lucide-react";
import { Stage, Layer, Rect, Text, Transformer, Group, Image as KonvaImage, Line } from "react-konva";
import useImage from "use-image";

interface DesignerProps {
  user: User;
  profile: BusinessProfile | null;
}

const FONTS = ["Inter", "Space Grotesk", "Outfit", "Playfair Display", "Montserrat", "Roboto"];

const CategorySelect = ({ value, onChange, options, isNew, onNewChange, newName, onNewNameChange, tags, onTagsChange }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredOptions = options.filter((opt: any) =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (opt: any) => {
    onNewChange(false);
    onChange(opt.name);
    setSearchTerm("");
    setIsOpen(false);
  };

  const handleCreateNew = () => {
    onNewNameChange(searchTerm);
    onNewChange(true);
    setIsOpen(false);
    setSearchTerm("");
  };

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      e.preventDefault();
      if (!tags.includes(searchTerm.trim())) {
        onTagsChange([...tags, searchTerm.trim()]);
      }
      setSearchTerm("");
    }
  };

  const removeTag = (tag: string) => {
    onTagsChange(tags.filter((t: string) => t !== tag));
  };

  return (
    <div className="space-y-4" ref={dropdownRef}>
      <div className="relative">
        <label className="text-[10px] font-black uppercase tracking-widest text-black/40 block mb-2">Category / Labels</label>
        <div className="relative flex items-center bg-black/[0.02] border border-black/5 rounded-2xl p-2 focus-within:bg-white focus-within:ring-2 focus-within:ring-black/5 transition-all">
          <Search className="w-4 h-4 text-black/20 ml-2" />
          <input
            type="text"
            value={isNew ? newName : (isOpen ? searchTerm : options.find((o: any) => o.name === value)?.label || searchTerm)}
            onChange={(e) => isNew ? onNewNameChange(e.target.value) : (setSearchTerm(e.target.value), setIsOpen(true))}
            onFocus={() => setIsOpen(true)}
            onKeyDown={addTag}
            placeholder={isNew ? "Enter new category name..." : "Search or type to add tags..."}
            className="flex-1 bg-transparent px-3 py-2 text-sm font-bold focus:outline-none"
          />
          {isNew && (
            <button onClick={() => onNewChange(false)} className="p-1 hover:bg-black/5 rounded-full mr-2">
              <X className="w-4 h-4 text-black/40" />
            </button>
          )}
        </div>

        <AnimatePresence>
          {isOpen && !isNew && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute z-50 w-full mt-2 bg-white border border-black/5 shadow-2xl rounded-2xl overflow-hidden max-h-60 overflow-y-auto"
            >
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => handleSelect(opt)}
                    className="w-full text-left px-4 py-3 text-sm font-bold hover:bg-black/[0.02] flex items-center justify-between group"
                  >
                    <span>{opt.label}</span>
                    <Plus className="w-4 h-4 text-black/0 group-hover:text-black/20" />
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-xs text-black/40 italic">No exact matches...</div>
              )}
              <button
                onClick={handleCreateNew}
                className="w-full text-left px-4 py-3 text-sm font-black text-blue-600 hover:bg-blue-50/50 border-t border-black/5 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Create new category "{searchTerm}"
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap gap-2">
        {tags.map((tag: string) => (
          <span key={tag} className="flex items-center gap-1 bg-black text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
            {tag}
            <button onClick={() => removeTag(tag)} className="hover:text-red-400 transition-colors">
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        {tags.length === 0 && !isNew && !searchTerm && (
          <p className="text-[10px] text-black/20 font-bold italic">Press Enter to add tags like "Diwali", "Business", etc.</p>
        )}
      </div>
    </div>
  );
};

const URLElement = ({ isLogo, rule, onUpdate, sampleText, isMobile, onDragMove }: any) => {
  const [image] = useImage(rule.url || "", "anonymous");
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
    draggable: !rule.locked,
    onClick: () => setIsSelected(!isSelected),
    onDragMove: (e: any) => {
      if (onDragMove) onDragMove(e, (newPos: any) => onUpdate({ ...rule, ...newPos }));
    },
    onDragEnd: (e: any) => onUpdate({ ...rule, x: e.target.x(), y: e.target.y() }),
    stroke: isSelected ? "#3b82f6" : "transparent",
    strokeWidth: 2,
  };

  if (isLogo) {
    return (
      <Group {...commonProps}>
        <Rect
          width={rule.width} height={rule.height} fill="#ffffff"
          cornerRadius={rule.cornerRadius !== undefined ? rule.cornerRadius : rule.width / 2} stroke="#000000" strokeWidth={1} dash={[5, 5]}
        />
        {image ? (
          <KonvaImage
            image={image} width={rule.width} height={rule.height} cornerRadius={rule.cornerRadius !== undefined ? rule.cornerRadius : rule.width / 2}
            onTransformEnd={() => {
              const node = shapeRef.current;
              if (!node) return;
              const scaleX = node.scaleX();
              node.scaleX(1); node.scaleY(1);
              onUpdate({ ...rule, x: node.x(), y: node.y(), width: Math.max(20, node.width() * scaleX), height: Math.max(20, node.width() * scaleX) });
            }}
          />
        ) : (
          <Text text="LOGO" width={rule.width} height={rule.height} verticalAlign="middle" align="center" fontSize={rule.width / 4} fill="#000000" opacity={0.3} />
        )}
        {isSelected && !rule.locked && (
          <Transformer
            ref={trRef} rotateEnabled={false} enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
            boundBoxFunc={(oldBox, newBox) => { newBox.width = Math.max(20, newBox.width); newBox.height = newBox.width; return newBox; }}
          />
        )}
      </Group>
    );
  }

  return (
    <>
      <Text
        {...commonProps}
        text={sampleText || (isMobile ? "00000 00000" : "BRAND NAME")}
        fontSize={rule.fontSize}
        fill={rule.color || "#000000"}
        fontStyle={rule.fontWeight || "bold"}
        fontFamily={rule.fontFamily || "Inter"}
        align={rule.align || "left"}
        width={800}
        letterSpacing={rule.letterSpacing || 0}
        onTransformEnd={() => {
          const node = shapeRef.current;
          if (!node) return;
          const scaleX = node.scaleX();
          node.scaleX(1); node.scaleY(1);
          onUpdate({ ...rule, x: node.x(), y: node.y(), fontSize: Math.max(8, rule.fontSize * scaleX) });
        }}
      />
      {isSelected && !rule.locked && (
        <Transformer ref={trRef} rotateEnabled={false} enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]} />
      )}
    </>
  );
};

const StripElement = ({ rule, onUpdate, onDragMove }: any) => {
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
    width: rule.width,
    height: rule.height,
    fill: rule.fill || "#000000",
    opacity: rule.opacity || 1,
    cornerRadius: rule.cornerRadius || 0,
    draggable: !rule.locked,
    onClick: () => setIsSelected(!isSelected),
    onDragMove: (e: any) => {
      if (onDragMove) onDragMove(e, (newPos: any) => onUpdate({ ...rule, ...newPos }));
    },
    onDragEnd: (e: any) => onUpdate({ ...rule, x: e.target.x(), y: e.target.y() }),
    stroke: isSelected ? "#3b82f6" : "transparent",
    strokeWidth: 2,
  };

  return (
    <>
      <Rect
        {...commonProps}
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
            width: Math.max(5, node.width() * scaleX),
            height: Math.max(5, node.height() * scaleY),
          });
        }}
      />
      {isSelected && !rule.locked && (
        <Transformer
          ref={trRef}
          rotateEnabled={true}
          enabledAnchors={["top-left", "top-center", "top-right", "middle-right", "middle-left", "bottom-left", "bottom-center", "bottom-right"]}
        />
      )}
    </>
  );
};

const TemplateCanvas = ({ imageUrl, logoRule, setLogoRule, brandRule, setBrandRule, mobileRule, setMobileRule, stripRule, setStripRule, previewMode, profile, layerOrder }: any) => {
  const [image] = useImage(imageUrl || "", "anonymous");
  const [guides, setGuides] = useState<any[]>([]);

  const sampleLogoUrl = profile?.logo_url || "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=200&auto=format&fit=crop";
  const canvasSize = previewMode === 'mobile' ? { w: 320, h: 580 } : { w: 500, h: 500 };
  const stageScale = canvasSize.w / 800;

  const handleDragMove = (e: any, elementKey: string) => {
    const node = e.target;
    const stageWidth = 800;
    const stageHeight = previewMode === 'mobile' ? (580 / stageScale) : 800;
    const SNAP_THRESHOLD = 5;

    let newX = node.x();
    let newY = node.y();
    const newGuides: any[] = [];

    const pointsH = [stageWidth / 2];
    const pointsV = [stageHeight / 2];

    if (elementKey !== 'logo') { pointsV.push(logoRule.y + logoRule.height / 2); pointsH.push(logoRule.x + logoRule.width / 2); }
    if (elementKey !== 'brand') { pointsV.push(brandRule.y + brandRule.fontSize / 2); }
    if (elementKey !== 'mobile') { pointsV.push(mobileRule.y + mobileRule.fontSize / 2); }
    if (elementKey !== 'strip') { pointsV.push(stripRule.y + stripRule.height / 2); }

    const centerX = elementKey === 'logo' ? newX + logoRule.width / 2 : (elementKey === 'strip' ? newX + stripRule.width / 2 : newX + 400);
    pointsH.forEach(snapX => {
      if (Math.abs(centerX - snapX) < SNAP_THRESHOLD) {
        newX = snapX - (elementKey === 'logo' ? logoRule.width / 2 : (elementKey === 'strip' ? stripRule.width / 2 : 400));
        newGuides.push({ points: [snapX, 0, snapX, stageHeight], orientation: 'V' });
      }
    });

    const centerY = elementKey === 'logo' ? newY + logoRule.height / 2 : (elementKey === 'strip' ? newY + stripRule.height / 2 : newY + (elementKey === 'brand' ? brandRule.fontSize : mobileRule.fontSize) / 2);
    pointsV.forEach(snapY => {
      if (Math.abs(centerY - snapY) < SNAP_THRESHOLD) {
        newY = snapY - (elementKey === 'logo' ? logoRule.height / 2 : (elementKey === 'strip' ? stripRule.height / 2 : (elementKey === 'brand' ? brandRule.fontSize : mobileRule.fontSize) / 2));
        newGuides.push({ points: [0, snapY, stageWidth, snapY], orientation: 'H' });
      }
    });

    node.position({ x: newX, y: newY });
    setGuides(newGuides);
  };

  const clearGuides = () => setGuides([]);

  const renderElement = (key: string) => {
    switch (key) {
      case 'logo':
        return <URLElement key="logo" isLogo={true} rule={{ ...logoRule, url: logoRule.url || sampleLogoUrl }} onUpdate={setLogoRule} onDragMove={(e: any) => handleDragMove(e, 'logo')} />;
      case 'brand':
        return <URLElement key="brand" isLogo={false} rule={brandRule} onUpdate={setBrandRule} sampleText={profile?.company_name || "BRAND NAME"} onDragMove={(e: any) => handleDragMove(e, 'brand')} />;
      case 'mobile':
        return <URLElement key="mobile" isLogo={false} rule={mobileRule} onUpdate={setMobileRule} sampleText={profile?.contact_phone || "+91 00000 00000"} isMobile={true} onDragMove={(e: any) => handleDragMove(e, 'mobile')} />;
      case 'strip':
        return <StripElement key="strip" rule={stripRule} onUpdate={setStripRule} onDragMove={(e: any) => handleDragMove(e, 'strip')} />;
      default:
        return null;
    }
  };

  return (
    <div className={`bg-white rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 origin-top relative border-8 border-white ${previewMode === 'mobile' ? 'w-[320px] h-[580px] scale-90' : 'w-[500px] h-[500px]'}`}>
      <Stage
        width={canvasSize.w}
        height={canvasSize.h}
        scaleX={stageScale}
        scaleY={stageScale}
        onDragEnd={clearGuides}
      >
        <Layer>
          {image && <KonvaImage image={image} width={800} height={800} />}
          {layerOrder.map((key: string) => renderElement(key))}
          {guides.map((g, i) => (
            <Line key={i} points={g.points} stroke="#fb7185" strokeWidth={1} dash={[6, 3]} />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};


export default function Designer({ user, profile }: DesignerProps) {
  // Role & Approval Protection
  if (user.status !== 'approved') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 bg-black overflow-hidden relative">
        {/* Abstract Background Animation */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute inset-0 opacity-20 bg-gradient-to-tr from-blue-500 via-transparent to-purple-600 blur-[120px]"
        />

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 max-w-lg w-full bg-white/5 backdrop-blur-3xl border border-white/10 p-12 rounded-[60px] text-center shadow-2xl"
        >
          <div className="w-24 h-24 bg-white/10 rounded-[32px] flex items-center justify-center mx-auto mb-10 border border-white/10">
            <Clock className="w-12 h-12 text-white animate-pulse" />
          </div>

          <h2 className="text-4xl font-black text-white tracking-tighter uppercase mb-6 italic">
            Approval <span className="text-white/20">Pending</span>
          </h2>

          <p className="text-white/40 text-sm font-bold leading-relaxed uppercase tracking-widest mb-10">
            Our curators are currently reviewing your portfolio. Once approved, you'll gain access to world-class design tools.
          </p>

          <div className="space-y-4">
            <button
              onClick={() => window.location.reload()}
              className="w-full py-5 bg-white text-black rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] hover:scale-105 transition-all"
            >
              Check Status
            </button>
            <button className="w-full py-5 bg-white/5 text-white/40 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] border border-white/5 hover:bg-white/10 transition-all text-center">
              Contact Support
            </button>
          </div>

          <div className="mt-12 flex items-center justify-center gap-6">
            <div className="flex -space-x-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full bg-white/10 border border-black" />
              ))}
            </div>
            <span className="text-[10px] font-black uppercase text-white/20 tracking-widest">Joined by 12k+ Designers</span>
          </div>
        </motion.div>
      </div>
    );
  }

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
  const [tags, setTags] = useState<string[]>([]);

  const [savedFrames, setSavedFrames] = useState<any[]>([]);
  const [frameName, setFrameName] = useState("");
  const [layerOrder, setLayerOrder] = useState(['strip', 'logo', 'brand', 'mobile']);

  const [logoRule, setLogoRule] = useState<any>({ x: 340, y: 620, width: 120, height: 120, cornerRadius: 60, locked: false });
  const [brandRule, setBrandRule] = useState<any>({ x: 0, y: 550, fontSize: 42, color: "#000000", fontFamily: "Inter", fontWeight: "bold", align: "center", letterSpacing: 0, locked: false });
  const [mobileRule, setMobileRule] = useState<any>({ x: 0, y: 730, fontSize: 24, color: "#000000", fontFamily: "Inter", fontWeight: "bold", align: "center", letterSpacing: 0, locked: false });
  const [stripRule, setStripRule] = useState<any>({ x: 0, y: 680, width: 800, height: 100, fill: "#000000", opacity: 0.8, cornerRadius: 0, locked: false });

  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeElement, setActiveElement] = useState<'logo' | 'brand' | 'mobile' | 'strip'>('logo');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchData();
    const storedFrames = localStorage.getItem('designer_frames');
    if (storedFrames) setSavedFrames(JSON.parse(storedFrames));
  }, [user.id]);

  const saveFrame = () => {
    if (!frameName) return alert("Enter a frame name.");
    const newFrame = {
      name: frameName,
      id: Date.now(),
      config: { logoRule, brandRule, mobileRule, stripRule, layerOrder }
    };
    const updated = [...savedFrames, newFrame];
    setSavedFrames(updated);
    localStorage.setItem('designer_frames', JSON.stringify(updated));
    setFrameName("");
  };

  const applyFrame = (frame: any) => {
    setLogoRule(frame.config.logoRule);
    setBrandRule(frame.config.brandRule);
    setMobileRule(frame.config.mobileRule);
    setStripRule(frame.config.stripRule);
    if (frame.config.layerOrder) setLayerOrder(frame.config.layerOrder);
  };

  const moveLayer = (direction: 'up' | 'down') => {
    const idx = layerOrder.indexOf(activeElement);
    const newOrder = [...layerOrder];
    if (direction === 'up' && idx < 3) {
      [newOrder[idx], newOrder[idx + 1]] = [newOrder[idx + 1], newOrder[idx]];
    } else if (direction === 'down' && idx > 0) {
      [newOrder[idx], newOrder[idx - 1]] = [newOrder[idx - 1], newOrder[idx]];
    }
    setLayerOrder(newOrder);
  };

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

  const handlePublish = async (targetStatus: 'draft' | 'pending' | 'published' = 'pending') => {
    setLoading(true);
    const formData = new FormData();

    // Determine final status based on role and target
    let finalStatus = targetStatus;
    if (user.role === 'admin' || user.role === 'content_admin') {
      if (targetStatus === 'pending') finalStatus = 'published';
    } else {
      if (targetStatus === 'published') finalStatus = 'pending';
    }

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

    formData.append("status", finalStatus);
    formData.append("existingImages", JSON.stringify(existingImages));
    formData.append("designerId", user.id.toString());
    formData.append("name", name);
    formData.append("description", description);
    formData.append("category", isNewCategory ? newCategoryName : category);
    formData.append("tags", JSON.stringify(tags));
    formData.append("config", JSON.stringify({ logo: logoRule, brand: brandRule, mobile: mobileRule, strip: stripRule, layerOrder }));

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
    setTags(Array.isArray(template.tags) ? template.tags : []);

    const config = JSON.parse(template.config || "{}");
    if (config.logo) setLogoRule(config.logo);
    if (config.brand) setBrandRule(config.brand);
    if (config.mobile) setMobileRule(config.mobile);
    if (config.strip) setStripRule(config.strip);
    if (config.layerOrder) setLayerOrder(config.layerOrder);

    const urls = Array(1).fill("");
    if (template.image_urls && template.image_urls.length > 0) {
      urls[0] = template.image_urls[0];
    }
    setPreviewUrls(urls);
    setImages([null]);

    setActiveTab("upload");
    setUploadStep(2);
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
    setTags([]);
    setUploadStep(1);
    setLogoRule({ x: 340, y: 620, width: 120, height: 120, cornerRadius: 60, locked: false });
    setBrandRule({ x: 0, y: 550, fontSize: 42, color: "#000000", fontFamily: "Inter", fontWeight: "bold", align: "center", letterSpacing: 0, locked: false });
    setMobileRule({ x: 0, y: 730, fontSize: 24, color: "#000000", fontFamily: "Inter", fontWeight: "bold", align: "center", letterSpacing: 0, locked: false });
    setStripRule({ x: 0, y: 680, width: 800, height: 100, fill: "#000000", opacity: 0.8, cornerRadius: 0, locked: false });
    setLayerOrder(['strip', 'logo', 'brand', 'mobile']);
    setImages([null]);
    setPreviewUrls([""]);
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
                        <img src={Array.isArray(template.image_urls) ? template.image_urls[0] : JSON.parse(template.image_urls)[0]} className="w-full h-full object-cover" />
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
    const activeRule = activeElement === 'brand' ? brandRule : activeElement === 'mobile' ? mobileRule : activeElement === 'strip' ? stripRule : null;
    const setActiveRule = activeElement === 'brand' ? setBrandRule : activeElement === 'mobile' ? setMobileRule : activeElement === 'strip' ? setStripRule : null;

    return (
      <div className="grid lg:grid-cols-4 gap-8">
        {/* Navigation */}
        <div className="space-y-3">
          {[
            { id: 1, label: "1. Upload Base", icon: Grid },
            { id: 2, label: "2. Branding Zones", icon: Layers },
            { id: 3, label: "3. Finalize", icon: Save },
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
              <div className="bg-slate-900 rounded-[40px] p-8 shadow-2xl flex flex-col lg:flex-row gap-8">
                <div className="flex-1 flex flex-col items-center">
                  <div className="w-full flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-white text-xl font-bold">Design Canvas</h3>
                      <p className="text-white/40 text-xs mt-1">Drag & Resize elements on the template.</p>
                    </div>
                  </div>

                  <TemplateCanvas
                    imageUrl={previewUrls[0]}
                    logoRule={logoRule} setLogoRule={setLogoRule}
                    brandRule={brandRule} setBrandRule={setBrandRule}
                    mobileRule={mobileRule} setMobileRule={setMobileRule}
                    stripRule={stripRule} setStripRule={setStripRule}
                    previewMode={previewMode}
                    profile={profile}
                    layerOrder={layerOrder}
                  />
                </div>

                {/* Right Sidebar: Controls */}
                <div className="w-full lg:w-80 space-y-6">
                  <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block mb-4">Select Element</label>
                    <div className="grid grid-cols-4 gap-2">
                      <button onClick={() => setActiveElement('logo')} className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${activeElement === 'logo' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 text-white/40'}`}>
                        <div className="w-6 h-6 rounded-full border border-white/20" />
                        <span className="text-[10px] font-bold">Logo</span>
                      </button>
                      <button onClick={() => setActiveElement('brand')} className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${activeElement === 'brand' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 text-white/40'}`}>
                        <Type className="w-6 h-6" />
                        <span className="text-[10px] font-bold">Brand</span>
                      </button>
                      <button onClick={() => setActiveElement('mobile')} className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${activeElement === 'mobile' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 text-white/40'}`}>
                        <Type className="w-6 h-6" />
                        <span className="text-[10px] font-bold">Mobile</span>
                      </button>
                      <button onClick={() => setActiveElement('strip')} className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${activeElement === 'strip' ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 text-white/40'}`}>
                        <Move className="w-6 h-6" />
                        <span className="text-[10px] font-bold">Strip</span>
                      </button>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button onClick={() => moveLayer('up')} className="flex-1 p-2 bg-white/10 rounded-xl text-[10px] font-bold text-white hover:bg-white/20">Bring Forward</button>
                      <button onClick={() => moveLayer('down')} className="flex-1 p-2 bg-white/10 rounded-xl text-[10px] font-bold text-white hover:bg-white/20">Send Backward</button>
                    </div>
                  </div>

                  <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block mb-4">Frame Library</label>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                      {savedFrames.map(f => (
                        <button key={f.id} onClick={() => applyFrame(f)} className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/5 text-xs text-white hover:bg-white/10 flex justify-between">
                          {f.name}
                          <ArrowRight className="w-4 h-4 opacity-40" />
                        </button>
                      ))}
                      {savedFrames.length === 0 && <p className="text-[10px] text-white/20 italic">No frames saved yet.</p>}
                    </div>
                    <div className="mt-4 flex gap-2">
                      <input
                        type="text" value={frameName} onChange={e => setFrameName(e.target.value)}
                        placeholder="Frame Name"
                        className="flex-1 bg-white/10 border border-white/10 rounded-xl p-2 text-[10px] text-white focus:outline-none"
                      />
                      <button onClick={saveFrame} className="p-2 bg-white text-black rounded-xl text-[10px] font-black">SAVE</button>
                    </div>
                  </div>

                  {activeElement === 'strip' && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                      <div className="bg-white/5 p-6 rounded-3xl border border-white/5 space-y-4">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">Strip Controls</label>
                        <div className="flex flex-wrap gap-2">
                          {["#000000", "#ffffff", "#ff4757", "#2ed573", "#1e90ff", "#ffa502"].map(c => (
                            <button
                              key={c} onClick={() => setStripRule({ ...stripRule, fill: c })}
                              className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${stripRule.fill === c ? 'border-white' : 'border-transparent'}`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] text-white/40 font-bold">Opacity</label>
                          <input type="range" min="0" max="1" step="0.1" value={stripRule.opacity} onChange={e => setStripRule({ ...stripRule, opacity: parseFloat(e.target.value) })} className="w-full accent-white" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] text-white/40 font-bold">Corner Radius</label>
                          <input type="range" min="0" max="50" value={stripRule.cornerRadius} onChange={e => setStripRule({ ...stripRule, cornerRadius: parseInt(e.target.value) })} className="w-full accent-white" />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeRule && setActiveRule && activeElement !== 'strip' && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                      <div className="bg-white/5 p-6 rounded-3xl border border-white/5 space-y-4">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">Typography</label>

                        <select
                          value={activeRule.fontFamily}
                          onChange={e => setActiveRule({ ...activeRule, fontFamily: e.target.value })}
                          className="w-full bg-white/10 border border-white/10 rounded-xl p-3 text-white text-xs focus:outline-none"
                        >
                          {FONTS.map(f => <option key={f} value={f} className="text-black">{f}</option>)}
                        </select>

                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={activeRule.fontWeight}
                            onChange={e => setActiveRule({ ...activeRule, fontWeight: e.target.value })}
                            className="w-full bg-white/10 border border-white/10 rounded-xl p-3 text-white text-xs focus:outline-none"
                          >
                            <option value="normal" className="text-black">Regular</option>
                            <option value="bold" className="text-black">Bold</option>
                            <option value="italic" className="text-black">Italic</option>
                          </select>
                          <div className="flex items-center bg-white/10 border border-white/10 rounded-xl px-3 group">
                            <span className="text-[10px] text-white/40 font-bold mr-2">SZ</span>
                            <input
                              type="number" value={activeRule.fontSize}
                              onChange={e => setActiveRule({ ...activeRule, fontSize: parseInt(e.target.value) })}
                              className="w-full bg-transparent p-3 text-white text-xs focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 justify-between">
                          {["left", "center", "right"].map(a => (
                            <button
                              key={a} onClick={() => setActiveRule({ ...activeRule, align: a })}
                              className={`flex-1 p-2 rounded-lg border border-white/10 text-[10px] font-bold uppercase transition-all ${activeRule.align === a ? 'bg-white text-black' : 'text-white/40'}`}
                            >
                              {a}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white/5 p-6 rounded-3xl border border-white/5 space-y-4">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">Styling</label>
                        <div className="flex flex-wrap gap-2">
                          {["#ffffff", "#000000", "#ff4757", "#2ed573", "#1e90ff", "#ffa502", "#747d8c"].map(c => (
                            <button
                              key={c} onClick={() => setActiveRule({ ...activeRule, color: c })}
                              className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${activeRule.color === c ? 'border-white' : 'border-transparent'}`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-white/20">
                            <input
                              type="color" value={activeRule.color}
                              onChange={e => setActiveRule({ ...activeRule, color: e.target.value })}
                              className="absolute inset-0 w-[200%] h-[200%] -translate-x-1/4 -translate-y-1/4 cursor-pointer"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-[10px] text-white/40 font-bold">Spacing</span>
                            <span className="text-[10px] text-white font-bold">{activeRule.letterSpacing}px</span>
                          </div>
                          <input
                            type="range" min="-5" max="20" value={activeRule.letterSpacing}
                            onChange={e => setActiveRule({ ...activeRule, letterSpacing: parseInt(e.target.value) })}
                            className="w-full accent-white"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeElement === 'logo' && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white/5 p-6 rounded-3xl border border-white/5 space-y-4">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">Logo Frame Size</label>
                      <input
                        type="range" min="40" max="300" value={logoRule.width}
                        onChange={e => setLogoRule({ ...logoRule, width: parseInt(e.target.value), height: parseInt(e.target.value) })}
                        className="w-full accent-white"
                      />

                      <div className="pt-4 border-t border-white/5">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block mb-4">Shape Type</label>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setLogoRule({ ...logoRule, cornerRadius: logoRule.width / 2 })}
                            className={`flex-1 py-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${logoRule.cornerRadius > 20 ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 text-white/40'}`}
                          >
                            <div className="w-6 h-6 rounded-full border border-white/40" />
                            <span className="text-[10px] font-bold">Circle</span>
                          </button>
                          <button
                            onClick={() => setLogoRule({ ...logoRule, cornerRadius: 0 })}
                            className={`flex-1 py-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${logoRule.cornerRadius === 0 ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 text-white/40'}`}
                          >
                            <div className="w-6 h-6 rounded-none border border-white/40" />
                            <span className="text-[10px] font-bold">Square</span>
                          </button>
                          <button
                            onClick={() => setLogoRule({ ...logoRule, cornerRadius: 12 })}
                            className={`flex-1 py-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${(logoRule.cornerRadius > 0 && logoRule.cornerRadius < 20) ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-white/5 text-white/40'}`}
                          >
                            <div className="w-6 h-6 rounded-md border border-white/40" />
                            <span className="text-[10px] font-bold">Rounded</span>
                          </button>
                        </div>
                      </div>

                      <p className="text-[10px] text-white/40 text-center">User logo will be clipped to this frame shape.</p>
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-4">
                <button onClick={() => setUploadStep(1)} className="px-10 py-5 rounded-2xl font-bold border-2 border-black/5 hover:bg-black/5 transition-colors">Back</button>
                <button onClick={() => setUploadStep(3)} className="px-10 py-5 rounded-2xl font-bold bg-black text-white shadow-xl hover:bg-black/80 transition-all flex items-center gap-2">Finalize <ArrowRight className="w-5 h-5" /></button>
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
                <div className="bg-black/[0.01] border border-black/5 p-8 rounded-[32px] space-y-8">
                  <CategorySelect
                    value={category}
                    onChange={setCategory}
                    options={categories}
                    isNew={isNewCategory}
                    onNewChange={setIsNewCategory}
                    newName={newCategoryName}
                    onNewNameChange={setNewCategoryName}
                    tags={tags}
                    onTagsChange={setTags}
                  />

                  <div className="pt-4 border-t border-black/5">
                    <p className="text-[10px] text-black/40 font-bold uppercase tracking-[0.2em] mb-4">Quick Suggestions</p>
                    <div className="flex flex-wrap gap-2">
                      {["Diwali", "Dussehra", "Festival", "Business", "Promotion", "Education", "Offer", "Announcement"].map(s => (
                        <button
                          key={s}
                          onClick={() => !tags.includes(s) && setTags([...tags, s])}
                          className="px-4 py-2 rounded-xl bg-white border border-black/5 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-sm"
                        >
                          + {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => handlePublish('draft')}
                    disabled={loading}
                    className="flex-1 py-5 rounded-[24px] font-black text-[10px] uppercase tracking-[0.2em] border border-black/5 text-black/40 hover:bg-black/5 transition-all"
                  >
                    {loading ? "Processing..." : "Save as Draft"}
                  </button>
                  {(user.role === 'admin' || user.role === 'content_admin') ? (
                    <button
                      onClick={() => handlePublish('published')}
                      disabled={loading}
                      className="flex-[2] py-5 rounded-[24px] font-black text-[10px] uppercase tracking-[0.2em] bg-black text-white shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
                    >
                      {loading ? "Publishing..." : <>Live on Server <Sparkles className="w-4 h-4" /></>}
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePublish('pending')}
                      disabled={loading}
                      className="flex-[2] py-5 rounded-[24px] font-black text-[10px] uppercase tracking-[0.2em] bg-blue-600 text-white shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
                    >
                      {loading ? "Submitting..." : <>Submit for Review <Plus className="w-4 h-4" /></>}
                    </button>
                  )}
                </div>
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
                          className="flex-1 p-5 bg-black/[0.02] border border-black/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black font-bold h-16"
                          placeholder="e.g. Promotional Offers"
                        />
                        <button
                          onClick={async () => {
                            const input = document.getElementById('new-cat-name') as HTMLInputElement;
                            if (!input.value) return;
                            setLoading(true);
                            await fetch("/api/categories", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ name: input.value, label: input.value, priority: 1 })
                            });
                            input.value = "";
                            fetchData();
                            setLoading(false);
                          }}
                          className="bg-black text-white px-10 rounded-2xl font-black h-16 shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                        >
                          <Plus className="w-5 h-5" /> Add Section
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
