import React, { useState, useEffect } from 'react';
import { 
  Truck, Menu, Home, FileText, Settings, ArrowRight,
  Search, Package, Zap, DollarSign, BarChart3, Copy, CheckCircle, ChevronDown, ChevronRight,
  Plus, Trash2, X, Lock, Save, Tag
} from 'lucide-react';

import { PRICING, FURNITURE_CATALOG, KEYWORD_MAPPING } from './data/constants.js';
import { parseLeadTextLogic, calculateQuoteLogic } from './utils/logic';
import MARKET_STANDARD from './data/market_standard_2025.json';

const MOVE_TEMPLATES = {
  small: {
    name: 'Kleiner Umzug',
    description: 'Kleine Wohnung oder ein Zimmer',
    emoji: '📦',
    items: [
      { keyword: 'bett', qty: 1 },
      { keyword: 'schrank', qty: 1 },
      { keyword: 'tisch', qty: 1 }
    ],
    boxes: 10,
    floorOrigin: 0,
    floorDest: 0,
    elevator: false,
    distance: 15,
    m2: 30
  },
  medium: {
    name: 'Mittlerer Umzug',
    description: 'Wohnung mit zwei Schlafzimmern',
    emoji: '📦📦',
    items: [
      { keyword: 'bett', qty: 1 },
      { keyword: 'schränke', qty: 1 },
      { keyword: 'kleiderschrank', qty: 1 },
      { keyword: 'sofa', qty: 1 },
      { keyword: 'tisch', qty: 1 },
      { keyword: 'kühlschrank', qty: 1 },
      { keyword: 'waschmaschine', qty: 1 },
      { keyword: 'fernseher', qty: 1 }
    ],
    boxes: 20,
    floorOrigin: 0,
    floorDest: 0,
    elevator: false,
    distance: 50,
    m2: 60
  },
  large: {
    name: 'Großer Umzug',
    description: 'Villa oder große Wohnung',
    emoji: '📦📦📦',
    items: [
      { keyword: 'bett', qty: 2 },
      { keyword: 'schränke', qty: 1 },
      { keyword: 'kleiderschrank', qty: 1 },
      { keyword: 'sofa', qty: 1 },
      { keyword: 'tisch', qty: 2 },
      { keyword: 'kühlschrank', qty: 1 },
      { keyword: 'waschmaschine', qty: 1 },
      { keyword: 'trockner', qty: 1 },
      { keyword: 'fernseher', qty: 1 },
      { keyword: 'sideboard', qty: 1 }
    ],
    boxes: 60,
    floorOrigin: 1,
    floorDest: 2,
    elevator: true,
    distance: 100,
    m2: 85
  }
};

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const [textInput, setTextInput] = useState("");
  const [inventory, setInventory] = useState({});
  const [formData, setFormData] = useState({ m2: 0, distanceKm: 0, floorOrigin: 0, floorDest: 0, elevatorOrigin: false, elevatorDest: false });
  const [quote, setQuote] = useState(null);
  const [totalVolume, setTotalVolume] = useState(0);
  const [extractedInfo, setExtractedInfo] = useState([]);
  const [copied, setCopied] = useState(false);
  
  const [pricingSource, setPricingSource] = useState('local');
  const [teamOverride, setTeamOverride] = useState('auto');
  const [numWorkersInput, setNumWorkersInput] = useState(0);
  const [hourlyRateInput, setHourlyRateInput] = useState(0);
  const [stairsStatus, setStairsStatus] = useState('normal');
  const [walkingDistance, setWalkingDistance] = useState('door');
  const [packingProvider, setPackingProvider] = useState('self');
  const [numBoxesManual, setNumBoxesManual] = useState('');
  const [demontage, setDemontage] = useState(false);
  const [assembly, setAssembly] = useState(false);
  const [priceTier, setPriceTier] = useState('mittel');
  const [markupPercent, setMarkupPercent] = useState(20);
  
  const [customItems, setCustomItems] = useState([]);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemVolume, setNewItemVolume] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('other');
  const [newItemSize, setNewItemSize] = useState('m');
  
  const [pricingConfig, setPricingConfig] = useState({
    basePrices: [500, 600, 700, 800],
    selectedBasePrice: 600,
    kmRate: 3,
    groundFloorCost: 50,
    perFloorIncrease: 15
  });
  const [showSaveMsg, setShowSaveMsg] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    moveDetails: true,
    pricingFactors: true
  });
  const [searchFurniture, setSearchFurniture] = useState('');
  const [showQuickInsights, setShowQuickInsights] = useState(true);

  const SERVICES_CATALOG = [
    {
      category: 'نقل الأثاث',
      icon: '🚚',
      services: [
        { name: 'نقل شقة صغيرة (1-2 غرف)', min: 250, max: 450, desc: 'حتى 30 م²' },
        { name: 'نقل شقة متوسطة (2-3 غرف)', min: 450, max: 750, desc: 'حتى 60 م²' },
        { name: 'نقل شقة كبيرة (3-4 غرف)', min: 750, max: 1200, desc: 'حتى 90 م²' },
        { name: 'نقل فيلا/منزل كبير', min: 1200, max: 2000, desc: '90+ م²' },
        { name: 'نقل مكتب/محل', min: 500, max: 1500, desc: 'بحسب الحجم' }
      ]
    },
    {
      category: 'خدمات إضافية',
      icon: '⚙️',
      services: [
        { name: 'تفكيك الأثاث (للقطعة)', min: 25, max: 80, desc: 'سوفا، دولاب، سرير' },
        { name: 'تركيب الأثاث (للقطعة)', min: 30, max: 100, desc: 'بعد النقل' },
        { name: 'تعبئة الأثاث (للكرتونة)', min: 3, max: 8, desc: 'ورق، رغوة، فيلم' },
        { name: 'رسوم الطابق (للشخص)', min: 15, max: 30, desc: 'لكل طابق إضافي' },
        { name: 'رسوم عدم توفر مصعد', min: 50, max: 150, desc: 'رسوم إضافية' }
      ]
    },
    {
      category: 'خدمات البستان',
      icon: '🌿',
      services: [
        { name: 'نقل وتجميع الأثاث الخارجي', min: 150, max: 350, desc: 'كراسي، طاولات، مقاعد' },
        { name: 'نقل وتركيب شمسية/خيمة', min: 80, max: 200, desc: 'الفك والتركيب' },
        { name: 'نقل براميل النباتات الثقيلة', min: 40, max: 100, desc: 'النقل والتثبيت' }
      ]
    },
    {
      category: 'خدمات الحمام والمطبخ',
      icon: '🚿',
      services: [
        { name: 'نقل وتركيب الحوض/الدش', min: 150, max: 350, desc: 'مع التوصيلات' },
        { name: 'نقل وتركيب الحمام المحمول', min: 100, max: 250, desc: 'فك وتركيب' },
        { name: 'نقل مطبخ مدمج', min: 300, max: 800, desc: 'مع التوصيلات الكهربائية' },
        { name: 'نقل ثلاجة/فريزر', min: 80, max: 150, desc: 'مع التغليف والتثبيت' },
        { name: 'نقل موقد/فرن', min: 100, max: 250, desc: 'إذا كان آمناً للنقل' }
      ]
    },
    {
      category: 'خدمات التنظيف والترميم',
      icon: '🧹',
      services: [
        { name: 'تنظيف الشقة القديمة', min: 200, max: 500, desc: 'بعد النقل' },
        { name: 'تنظيف الشقة الجديدة', min: 150, max: 350, desc: 'قبل النقل' },
        { name: 'تفريغ وترتيب', min: 100, max: 300, desc: 'ساعات إضافية' },
        { name: 'إزالة/التخلص من أثاث قديم', min: 100, max: 350, desc: 'حسب الحجم' }
      ]
    },
    {
      category: 'خدمات الترقل الذكية',
      icon: '📦',
      services: [
        { name: 'صناديق النقل (الشراء)', min: 3, max: 6, desc: 'للصندوق الواحد' },
        { name: 'تأجير الصناديق', min: 1, max: 3, desc: 'للصندوق شهرياً' },
        { name: 'مواد التعبئة (الشراء)', min: 30, max: 80, desc: 'مجموعة كاملة' },
        { name: 'خدمة التعبئة الاحترافية', min: 40, max: 60, desc: 'لكل ساعة' }
      ]
    },
    {
      category: 'خدمات النقل والمسافة',
      icon: '🛣️',
      services: [
        { name: 'سعر الكيلومتر (ذهاب/عودة)', min: 1.5, max: 3, desc: 'إضافي على الأساسي' },
        { name: 'رسوم الوقوف/المواقف', min: 50, max: 150, desc: 'عند عدم توفر موقف' },
        { name: 'نقل طويل المسافة (100+ كم)', min: 200, max: 500, desc: 'رسم إضافي' },
        { name: 'النقل الدولي', min: 500, max: 2000, desc: 'أوروبا والدول المجاورة' }
      ]
    },
    {
      category: 'خدمات الأشياء الثقيلة والخاصة',
      icon: '🎹',
      services: [
        { name: 'نقل البيانو', min: 300, max: 800, desc: 'مع التأمين' },
        { name: 'نقل الخزائن/الأقفال', min: 250, max: 600, desc: 'مع التثبيت' },
        { name: 'نقل الفنون/اللوحات', min: 100, max: 350, desc: 'تغليف خاص' },
        { name: 'نقل الأنتيكا والقطع النادرة', min: 200, max: 800, desc: 'تعامل احترافي' },
        { name: 'نقل الدراجات النارية/الدراجات', min: 80, max: 200, desc: 'مع التثبيت' }
      ]
    },
    {
      category: 'خدمات الراحة والفندقية',
      icon: '🛏️',
      services: [
        { name: 'سكن مؤقت (ليلة واحدة)', min: 60, max: 150, desc: 'للعاملين/الفريق' },
        { name: 'وجبات الغداء للفريق', min: 15, max: 40, desc: 'للشخص الواحد' },
        { name: 'توقف في الطريق (للراحة)', min: 50, max: 100, desc: 'ساعة توقف' },
        { name: 'تأمين اضافي (قيمة عالية)', min: 100, max: 500, desc: 'للقطع الثمينة' }
      ]
    }
  ];

  useEffect(() => {
    const saved = localStorage.getItem('pricingConfig');
    if (saved) {
      try {
        setPricingConfig(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load pricing config', e);
      }
    }
  }, []);

  useEffect(() => {
    let vol = 0;
    Object.entries(inventory).forEach(([key, count]) => {
      const [itemId, size] = key.split('-');
      const item = FURNITURE_CATALOG.find(i => i.id === itemId);
      if (item && item.sizes[size]) {
        vol += item.sizes[size] * count;
      }
    });
    customItems.forEach(item => {
      vol += Number(item.volume) || 0;
    });
    setTotalVolume(vol);
  }, [inventory, customItems]);

  const handleParse = () => {
    const result = parseLeadTextLogic(textInput);
    if (result) {
      setInventory(result.inventory);
      setFormData({ ...formData, ...result.formData });
      setExtractedInfo(result.infoLog);
      setCurrentPage('inventory');
    }
  };

  const handleCalculate = () => {
    const opts = {};
    if (pricingSource === 'market') {
      const p = MARKET_STANDARD.pricing || {};
      if (p.teamRates) {
        opts.pricingOverrides = {
          hourlyRate2Men: p.teamRates.S,
          hourlyRate3Men: p.teamRates.M,
          hourlyRate4Men: p.teamRates.L,
          kmRate: p.kmRate,
          floorFee: p.floorFeePerFloorPerPerson,
          minHours: p.minBookingHours,
          teamRates: { S: p.teamRates.S, M: p.teamRates.M, L: p.teamRates.L }
        };
      }
      if (teamOverride && teamOverride !== 'auto') opts.teamOverride = teamOverride;
    } else if (teamOverride && teamOverride !== 'auto') {
      opts.teamOverride = teamOverride;
    }
    
    opts.pricingConfig = pricingConfig;
    
    opts.smartOptions = {
      numWorkers: numWorkersInput > 0 ? Number(numWorkersInput) : undefined,
      hourlyRate: hourlyRateInput > 0 ? Number(hourlyRateInput) : undefined,
      stairsStatus,
      walkingDistance,
      packingProvider,
      numBoxes: numBoxesManual ? Number(numBoxesManual) : undefined,
      demontage,
      assembly,
      priceTier,
      markupPercent: Number(markupPercent)
    };

    const result = calculateQuoteLogic(formData, totalVolume, formData.m2, opts);
    setQuote(result);
  };

  const applyTemplate = (templateKey) => {
    const template = MOVE_TEMPLATES[templateKey];
    if (!template) return;

    let text = '';
    for (const item of template.items) {
      text += `${item.keyword} ${item.qty}\n`;
    }
    text += `Anzahl der Umzugskartons: ${template.boxes}\n`;
    text += `Wohnbereiche in m²: ${template.m2}\n`;
    text += `Auszug aus Etage: ${template.floorOrigin === 0 ? 'Erdgeschoss' : template.floorOrigin}\n`;
    text += `Einzug in Etage: ${template.floorDest === 0 ? 'Erdgeschoss' : template.floorDest}\n`;
    text += `Aufzug am Startort: ${template.elevator ? 'Ja' : 'Nein'}\n`;
    text += `Aufzug am Zielort: ${template.elevator ? 'Ja' : 'Nein'}`;

    setTextInput(text);
    setFormData({
      ...formData,
      elevatorOrigin: template.elevator,
      elevatorDest: template.elevator
    });
    setCurrentPage('text');
  };

  const copyToClipboard = () => {
    const text = `Angebot: ${quote.min}€ - ${quote.max}€ (Netto)`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetForm = () => {
    setTextInput("");
    setInventory({});
    setCustomItems([]);
    setFormData({ m2: 0, distanceKm: 0, floorOrigin: 0, floorDest: 0, elevatorOrigin: false, elevatorDest: false });
    setQuote(null);
    setExtractedInfo([]);
  };

  const addCustomItem = () => {
    if (newItemName.trim() && newItemVolume) {
      const newItem = {
        id: `custom-${Date.now()}`,
        name: newItemName,
        volume: Number(newItemVolume),
        category: newItemCategory,
        size: newItemSize
      };
      setCustomItems([...customItems, newItem]);
      setNewItemName('');
      setNewItemVolume('');
      setNewItemCategory('other');
      setNewItemSize('m');
      setShowAddItemModal(false);
    }
  };

  const removeCustomItem = (id) => {
    setCustomItems(customItems.filter(item => item.id !== id));
  };

  const savePricingConfig = () => {
    localStorage.setItem('pricingConfig', JSON.stringify(pricingConfig));
    setShowSaveMsg(true);
    setTimeout(() => setShowSaveMsg(false), 3000);
  };

  const getSmartRecommendation = () => {
    if (totalVolume === 0) return null;
    const isComplex = formData.floorOrigin > 2 || formData.floorDest > 2 || formData.distanceKm > 100 || !formData.elevatorOrigin || !formData.elevatorDest;
    const complexity = [
      formData.floorOrigin > 2 ? 1 : 0,
      formData.floorDest > 2 ? 1 : 0,
      formData.distanceKm > 100 ? 1 : 0,
      !formData.elevatorOrigin ? 1 : 0,
      !formData.elevatorDest ? 1 : 0
    ].reduce((a, b) => a + b, 0);
    
    return {
      isComplex,
      complexity,
      suggestion: complexity === 0 ? 'Einfacher Umzug - Standardpreisierung empfohlen' : 
                  complexity <= 2 ? 'Moderater Umzug - Kleine Zusatzgebühren möglich' :
                  'Komplexer Umzug - Höhere Zusatzgebühren zu erwarten'
    };
  };

  const filteredFurniture = searchFurniture.trim() 
    ? FURNITURE_CATALOG.filter(item => item.name.toLowerCase().includes(searchFurniture.toLowerCase()))
    : FURNITURE_CATALOG;

  const pages = [
    { id: 'home', label: 'Startseite', icon: Home },
    { id: 'text', label: 'Textanalyse', icon: FileText },
    { id: 'inventory', label: 'Inventar', icon: Package },
    { id: 'templates', label: 'Vorlagen', icon: Zap },
    { id: 'quote', label: 'Preis', icon: DollarSign },
    { id: 'services', label: 'Dienstleistungen', icon: Tag },
    { id: 'settings', label: 'Einstellungen', icon: Settings },
    { id: 'admin', label: 'Admin', icon: Lock }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0726] via-[#1a0d2e] to-[#130f25] text-white flex flex-col md:flex-row overflow-hidden" dir="ltr">
      {/* Sidebar - Hidden on mobile by default */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} ${sidebarOpen ? 'block' : 'hidden md:block'} bg-black/40 border-l border-purple-500/20 backdrop-blur-xl transition-all duration-300 flex flex-col`}>
        <div className="p-4 border-b border-purple-500/20 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-xl font-bold text-purple-300">SmartMover</h1>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hover:bg-purple-600/20 p-2 rounded-lg">
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {pages.map(page => {
            const Icon = page.icon;
            return (
              <button
                key={page.id}
                onClick={() => setCurrentPage(page.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                  currentPage === page.id
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-400 hover:bg-purple-600/20 hover:text-purple-200'
                }`}
              >
                <Icon size={20} />
                {sidebarOpen && <span className="text-sm font-medium">{page.label}</span>}
              </button>
            );
          })}
        </nav>

        {sidebarOpen && (
          <div className="p-4 border-t border-purple-500/20 text-xs text-gray-500">
            <div className="bg-purple-600/10 p-3 rounded-lg">
              <div className="font-bold text-purple-300 mb-1">Version</div>
              <div>v2.0 Pro</div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-purple-500/20 bg-black/40">
        <h1 className="text-lg font-bold text-purple-300">SmartMover</h1>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hover:bg-purple-600/20 p-2 rounded-lg">
          <Menu size={24} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-3 md:p-6">
          {/* Home Page */}
          {currentPage === 'home' && (
            <div className="space-y-4 md:space-y-6">
              <div className="text-center py-6 md:py-12">
                <Truck size={48} className="mx-auto text-purple-400 mb-3 md:mb-4 sm:w-12 sm:h-12" />
                <h1 className="text-2xl md:text-4xl font-bold mb-2">SmartMover Pro</h1>
                <p className="text-xs md:text-base text-gray-400">Professionelles Werkzeug zur Berechnung von Umzugspreisen</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                {[
                  { icon: FileText, title: 'Textanalyse', desc: 'Anfragetexte automatisch analysieren' },
                  { icon: Zap, title: 'Vorlagen', desc: 'Vordefinierte Vorlagen verwenden' },
                  { icon: BarChart3, title: 'Preisberechnung', desc: 'Preise präzise berechnen' }
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-purple-500/30 p-4 md:p-6 rounded-2xl hover:scale-105 transition-transform">
                      <Icon size={28} className="text-purple-400 mb-2 md:mb-3" />
                      <h3 className="font-bold text-base md:text-lg mb-1 md:mb-2">{item.title}</h3>
                      <p className="text-xs md:text-sm text-gray-400">{item.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="bg-gradient-to-r from-purple-600/20 to-indigo-600/20 border border-purple-500/30 p-6 md:p-8 rounded-3xl text-center">
                <h2 className="text-xl md:text-2xl font-bold mb-2 md:mb-4">Jetzt starten</h2>
                <p className="text-xs md:text-base text-gray-300 mb-4 md:mb-6">Wählen Sie Ihre bevorzugte Arbeitsmethode</p>
                <div className="flex flex-col md:flex-row gap-2 md:gap-4 justify-center">
                  <button onClick={() => setCurrentPage('text')} className="bg-purple-600 hover:bg-purple-500 px-6 md:px-8 py-2 md:py-3 rounded-lg font-bold flex items-center justify-center gap-2 text-sm md:text-base">
                    <FileText size={18} className="md:w-5 md:h-5" /> Textanalyse
                  </button>
                  <button onClick={() => setCurrentPage('templates')} className="bg-indigo-600 hover:bg-indigo-500 px-6 md:px-8 py-2 md:py-3 rounded-lg font-bold flex items-center justify-center gap-2 text-sm md:text-base">
                    <Zap size={18} className="md:w-5 md:h-5" /> Vorlage
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Text Analysis Page */}
          {currentPage === 'text' && (
            <div className="space-y-4 md:space-y-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Textanalyse</h1>
                <p className="text-xs md:text-base text-gray-400">Fügen Sie Anfragtext ein, um Daten automatisch zu extrahieren</p>
              </div>

              <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl">
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Anfragtext hier einfügen..."
                  className="w-full h-40 md:h-64 bg-black/30 border border-white/10 rounded-xl p-3 md:p-4 text-white font-mono text-xs md:text-sm focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                />
                <div className="flex flex-col md:flex-row gap-2 md:gap-3 mt-3 md:mt-4">
                  <button onClick={handleParse} className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 py-2 md:py-3 rounded-xl font-bold text-sm md:text-base hover:shadow-lg hover:shadow-purple-500/30 transition-all">
                    Analyse und Datenerstellung
                  </button>
                  <button onClick={() => setTextInput('')} className="px-4 md:px-6 bg-white/5 hover:bg-white/10 rounded-xl font-bold text-sm md:text-base">
                    Löschen
                  </button>
                </div>

                {extractedInfo.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {extractedInfo.map((info, i) => (
                      <span key={i} className="text-xs bg-green-500/20 px-3 py-1 rounded-lg text-green-200 border border-green-500/30">
                        ✓ {info}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Templates Page */}
          {currentPage === 'templates' && (
            <div className="space-y-4 md:space-y-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Vorlagen</h1>
                <p className="text-xs md:text-base text-gray-400">Wählen Sie eine vordefinierte Vorlage und starten Sie die schnelle Berechnung</p>
              </div>

              <div className="grid grid-cols-1 gap-3 md:gap-4">
                {Object.entries(MOVE_TEMPLATES).map(([key, template]) => (
                  <button
                    key={key}
                    onClick={() => {
                      applyTemplate(key);
                      handleParse();
                    }}
                    className="bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-purple-500/30 hover:border-purple-400/60 p-4 md:p-6 rounded-2xl transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/20 text-left group"
                  >
                    <div className="flex items-start justify-between mb-3 md:mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg md:text-xl font-bold text-purple-200 group-hover:text-purple-100 mb-1">{template.name}</h3>
                        <p className="text-xs md:text-sm text-gray-400">{template.description}</p>
                      </div>
                      <div className="text-2xl md:text-4xl group-hover:scale-125 transition-transform ml-2">{template.emoji}</div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 mb-3 md:mb-4">
                      {[
                        { label: 'Anzahl Gegenstände', value: template.items.length },
                        { label: 'Kartons', value: template.boxes },
                        { label: 'Entfernung', value: `${template.distance} km` },
                        { label: 'Aufzug', value: template.elevator ? '✓ Ja' : '✗ Nein' }
                      ].map((stat, i) => (
                        <div key={i} className="bg-black/30 rounded-lg p-2 md:p-3">
                          <div className="text-xs text-gray-400">{stat.label}</div>
                          <div className="font-bold text-sm md:text-base text-purple-200">{stat.value}</div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1 md:gap-2 mb-2 md:mb-4">
                      {template.items.slice(0, 4).map((item, i) => (
                        <span key={i} className="text-xs bg-indigo-600/30 text-indigo-200 px-2 py-1 rounded border border-indigo-500/20">
                          {item.keyword}
                        </span>
                      ))}
                      {template.items.length > 4 && <span className="text-xs text-gray-400">+{template.items.length - 4}</span>}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-gray-400">Zum Verwenden klicken</span>
                      <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Inventory Page */}
          {currentPage === 'inventory' && (
            <div className="space-y-4 md:space-y-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Bestandsliste</h1>
                <p className="text-xs md:text-base text-gray-400">Gesamtvolumen: <span className="text-purple-300 font-bold">{totalVolume.toFixed(2)} m³</span></p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3">
                <div className="bg-white/5 border border-white/10 p-3 md:p-4 rounded-xl">
                  <label className="text-xs text-gray-400 block mb-2">Etage Abzug</label>
                  <input 
                    type="number" 
                    value={formData.floorOrigin} 
                    onChange={(e) => setFormData({...formData, floorOrigin: Number(e.target.value)})}
                    className="w-full bg-black/30 border border-white/10 rounded px-2 md:px-3 py-2 text-white text-sm"
                  />
                </div>
                <div className="bg-white/5 border border-white/10 p-3 md:p-4 rounded-xl">
                  <label className="text-xs text-gray-400 block mb-2">Etage Lieferung</label>
                  <input 
                    type="number" 
                    value={formData.floorDest} 
                    onChange={(e) => setFormData({...formData, floorDest: Number(e.target.value)})}
                    className="w-full bg-black/30 border border-white/10 rounded px-2 md:px-3 py-2 text-white text-sm"
                  />
                </div>
                <div className="bg-white/5 border border-white/10 p-3 md:p-4 rounded-xl">
                  <label className="text-xs text-gray-400 block mb-2">Entfernung (km)</label>
                  <input 
                    type="number" 
                    value={formData.distanceKm} 
                    onChange={(e) => setFormData({...formData, distanceKm: Number(e.target.value)})}
                    className="w-full bg-black/30 border border-white/10 rounded px-2 md:px-3 py-2 text-white text-sm"
                  />
                </div>
                <div className="bg-white/5 border border-white/10 p-3 md:p-4 rounded-xl">
                  <label className="text-xs text-gray-400 block mb-2">Fläche (m²)</label>
                  <input 
                    type="number" 
                    value={formData.m2} 
                    onChange={(e) => setFormData({...formData, m2: Number(e.target.value)})}
                    className="w-full bg-black/30 border border-white/10 rounded px-2 md:px-3 py-2 text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 md:gap-3">
                <button
                  onClick={() => setFormData({...formData, elevatorOrigin: !formData.elevatorOrigin})}
                  className={`p-3 md:p-4 rounded-xl border-2 transition-all font-bold text-sm md:text-base ${
                    formData.elevatorOrigin 
                      ? 'bg-green-500/20 border-green-500/50 text-green-200' 
                      : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  Aufzug am Startort: {formData.elevatorOrigin ? '✓ Ja' : '✗ Nein'}
                </button>
                <button
                  onClick={() => setFormData({...formData, elevatorDest: !formData.elevatorDest})}
                  className={`p-3 md:p-4 rounded-xl border-2 transition-all font-bold text-sm md:text-base ${
                    formData.elevatorDest 
                      ? 'bg-green-500/20 border-green-500/50 text-green-200' 
                      : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  Aufzug am Zielort: {formData.elevatorDest ? '✓ Ja' : '✗ Nein'}
                </button>
              </div>

              <div className="bg-gradient-to-br from-indigo-600/10 to-purple-600/10 border border-indigo-500/20 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setExpandedSections({...expandedSections, moveDetails: !expandedSections.moveDetails})}
                  className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-white/5 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-base md:text-lg text-indigo-200">Umzugsdetails & Preisfaktoren</h3>
                  </div>
                  <ChevronDown size={20} className={`text-indigo-400 transition-transform ${expandedSections.moveDetails ? 'rotate-180' : ''}`} />
                </button>
                
                {expandedSections.moveDetails && (
                  <div className="px-4 md:px-5 pb-4 md:pb-5 space-y-3 border-t border-indigo-500/20">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Abzug Etage</div>
                        <div className="font-bold text-lg">{formData.floorOrigin === 0 ? 'EG' : formData.floorOrigin}</div>
                      </div>
                      <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Ziel Etage</div>
                        <div className="font-bold text-lg">{formData.floorDest === 0 ? 'EG' : formData.floorDest}</div>
                      </div>
                      <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Entfernung</div>
                        <div className="font-bold text-lg">{formData.distanceKm} km</div>
                      </div>
                      <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Fläche</div>
                        <div className="font-bold text-lg">{formData.m2} m²</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Aufzug Startort</div>
                        <div className={`font-bold text-sm ${formData.elevatorOrigin ? 'text-green-400' : 'text-red-400'}`}>
                          {formData.elevatorOrigin ? '✓ Ja' : '✗ Nein'}
                        </div>
                      </div>
                      <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Aufzug Zielort</div>
                        <div className={`font-bold text-sm ${formData.elevatorDest ? 'text-green-400' : 'text-red-400'}`}>
                          {formData.elevatorDest ? '✓ Ja' : '✗ Nein'}
                        </div>
                      </div>
                      <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Gesamtvolumen</div>
                        <div className="font-bold text-lg">{totalVolume.toFixed(2)} m³</div>
                      </div>
                      <div className="bg-black/30 p-3 rounded-lg">
                        <div className="text-xs text-gray-400 mb-1">Anzahl Möbel</div>
                        <div className="font-bold text-lg">{Object.keys(inventory).length + customItems.length}</div>
                      </div>
                    </div>

                    <div className="border-t border-indigo-500/20 pt-3">
                      <h4 className="text-xs font-bold text-gray-300 mb-2">Preis-Faktoren:</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                        <div className="bg-black/30 p-2 rounded-lg">
                          <div className="text-gray-500">Basis €/km</div>
                          <div className="font-bold text-purple-300">{pricingConfig.kmRate}€</div>
                        </div>
                        <div className="bg-black/30 p-2 rounded-lg">
                          <div className="text-gray-500">EG Kosten</div>
                          <div className="font-bold text-purple-300">{pricingConfig.groundFloorCost}€</div>
                        </div>
                        <div className="bg-black/30 p-2 rounded-lg">
                          <div className="text-gray-500">+Etage</div>
                          <div className="font-bold text-purple-300">+{pricingConfig.perFloorIncrease}€</div>
                        </div>
                        <div className="bg-black/30 p-2 rounded-lg">
                          <div className="text-gray-500">Grundpreis</div>
                          <div className="font-bold text-purple-300">{pricingConfig.selectedBasePrice}€</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {showQuickInsights && totalVolume > 0 && (
                <div className="bg-gradient-to-r from-teal-600/20 to-cyan-600/20 border border-teal-500/30 p-4 md:p-5 rounded-2xl">
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-base md:text-lg text-teal-200 mb-2">Quick Insights</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
                        <div className="bg-black/30 p-2 rounded-lg">
                          <div className="text-xs text-gray-400">Gesamtvolumen</div>
                          <div className="font-bold text-teal-300">{totalVolume.toFixed(2)} m³</div>
                        </div>
                        <div className="bg-black/30 p-2 rounded-lg">
                          <div className="text-xs text-gray-400">Entfernung</div>
                          <div className="font-bold text-teal-300">{formData.distanceKm} km</div>
                        </div>
                        <div className="bg-black/30 p-2 rounded-lg">
                          <div className="text-xs text-gray-400">Etagen Differenz</div>
                          <div className="font-bold text-teal-300">{Math.abs(formData.floorDest - formData.floorOrigin)}</div>
                        </div>
                      </div>
                      {getSmartRecommendation() && (
                        <p className="text-xs md:text-sm text-teal-300 bg-black/30 p-2 rounded-lg">
                          💡 <span className="font-semibold">{getSmartRecommendation().suggestion}</span>
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => setShowQuickInsights(false)}
                      className="text-gray-400 hover:text-white transition-colors flex-shrink-0"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
              )}

              {Object.keys(inventory).length > 0 || filteredFurniture.length > 0 ? (
                <div className="space-y-4">
                  {Object.keys(inventory).length > 0 && (
                    <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-base md:text-lg">Extrahierte Möbel ({Object.keys(inventory).length})</h3>
                      </div>
                  <div className="space-y-3">
                    {FURNITURE_CATALOG.map(item => {
                      const hasItem = Object.keys(item.sizes).some(size => inventory[`${item.id}-${size}`]);
                      if (!hasItem) return null;
                      return (
                        <div key={item.id} className="bg-black/20 rounded-lg p-4 flex justify-between items-center">
                          <div>
                            <h4 className="font-bold">{item.name}</h4>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            {Object.entries(item.sizes).map(([size, vol]) => {
                              const count = inventory[`${item.id}-${size}`];
                              if (!count) return null;
                              return (
                                <span key={size} className="bg-purple-600/20 border border-purple-500/30 px-3 py-1 rounded text-sm">
                                  {item.labels[size]}: <b>{count}</b>x
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                    </div>
                  )}

                  <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl">
                    <div className="mb-4">
                      <h3 className="font-bold text-base md:text-lg mb-3">Schnelle Möbelauswahl</h3>
                      <input
                        type="text"
                        placeholder="Suchen: Bett, Schrank, Sofa..."
                        value={searchFurniture}
                        onChange={(e) => setSearchFurniture(e.target.value)}
                        className="w-full bg-black/30 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-white text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                      {filteredFurniture.slice(0, 8).map(item => (
                        <button
                          key={item.id}
                          onClick={() => {
                            const newInv = {...inventory};
                            const key = `${item.id}-m`;
                            newInv[key] = (newInv[key] || 0) + 1;
                            setInventory(newInv);
                            setSearchFurniture('');
                          }}
                          className="bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/30 p-2 md:p-3 rounded-lg transition-all text-xs md:text-sm font-semibold text-purple-200 hover:text-purple-100"
                        >
                          + {item.name}
                        </button>
                      ))}
                    </div>
                    {searchFurniture && filteredFurniture.length === 0 && (
                      <p className="text-xs text-gray-400 mt-3">Keine Möbel gefunden.</p>
                    )}
                  </div>
                </div>
              ) : null}

              {customItems.length > 0 && (
                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl">
                  <h3 className="font-bold text-base md:text-lg mb-3 md:mb-4">Benutzerdefinierte Möbel</h3>
                  <div className="space-y-3">
                    {customItems.map(item => {
                      const categoryNames = { bedroom: 'Schlafzimmer', livingroom: 'Wohnzimmer', kitchen: 'Küche', other: 'Sonstiges' };
                      const sizeLabels = { s: 'Klein', m: 'Mittel', l: 'Groß', xl: 'Riesig' };
                      return (
                        <div key={item.id} className="bg-indigo-600/10 border border-indigo-500/30 rounded-lg p-3 flex justify-between items-center">
                          <div>
                            <span className="font-semibold text-indigo-200">{item.name}</span>
                            <span className="text-gray-400 text-xs ml-2">
                              {categoryNames[item.category]} • {sizeLabels[item.size]} • {item.volume} m³
                            </span>
                          </div>
                          <button 
                            onClick={() => removeCustomItem(item.id)}
                            className="text-red-400 hover:text-red-300 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {Object.keys(inventory).length > 0 || customItems.length > 0 ? (
                <div className="flex flex-col md:flex-row gap-2 md:gap-3">
                  <button 
                    onClick={() => setShowAddItemModal(true)}
                    className="flex-1 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/30 py-2 md:py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all text-sm md:text-base"
                  >
                    <Plus size={18} className="md:w-5 md:h-5" />
                    Möbel hinzufügen
                  </button>
                  <button onClick={handleCalculate} className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 py-2 md:py-3 rounded-xl font-bold text-sm md:text-base hover:shadow-lg hover:shadow-purple-500/30 transition-all">
                    Preis berechnen
                  </button>
                </div>
              ) : (
                <div className="bg-white/5 border border-dashed border-white/20 p-6 md:p-12 rounded-2xl text-center">
                  <Package size={36} className="mx-auto text-gray-600 mb-3 md:mb-4" />
                  <p className="text-xs md:text-base text-gray-400">Keine Gegenstände vorhanden. Beginnen Sie mit einer Textanalyse oder wählen Sie eine Vorlage</p>
                </div>
              )}

              {showAddItemModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                  <div className="bg-gradient-to-br from-purple-900/50 to-indigo-900/50 border border-purple-500/30 rounded-2xl p-4 md:p-6 max-w-sm w-full">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg md:text-xl font-bold">Möbel hinzufügen</h3>
                      <button 
                        onClick={() => setShowAddItemModal(false)}
                        className="text-gray-400 hover:text-white"
                      >
                        <X size={24} />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-xs md:text-sm text-gray-300 block mb-2">Name des Möbels</label>
                        <input 
                          type="text" 
                          value={newItemName}
                          onChange={(e) => setNewItemName(e.target.value)}
                          placeholder="Beispiel: Bücherregal"
                          className="w-full bg-black/30 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-white text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-xs md:text-sm text-gray-300 block mb-2">Kategorie</label>
                        <select
                          value={newItemCategory}
                          onChange={(e) => setNewItemCategory(e.target.value)}
                          className="w-full bg-black/30 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-white text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                        >
                          <option value="bedroom">Schlafzimmer</option>
                          <option value="livingroom">Wohnzimmer</option>
                          <option value="kitchen">Küche</option>
                          <option value="other">Sonstiges/Lager</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs md:text-sm text-gray-300 block mb-2">Größe</label>
                        <select
                          value={newItemSize}
                          onChange={(e) => setNewItemSize(e.target.value)}
                          className="w-full bg-black/30 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-white text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                        >
                          <option value="s">Klein (S)</option>
                          <option value="m">Mittel (M)</option>
                          <option value="l">Groß (L)</option>
                          <option value="xl">Riesig (XL)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs md:text-sm text-gray-300 block mb-2">Volumen (m³)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          value={newItemVolume}
                          onChange={(e) => setNewItemVolume(e.target.value)}
                          placeholder="Beispiel: 1.5"
                          className="w-full bg-black/30 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-white text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                      </div>

                      <div className="flex flex-col md:flex-row gap-2 md:gap-3 mt-4 md:mt-6">
                        <button 
                          onClick={() => setShowAddItemModal(false)}
                          className="flex-1 bg-white/5 hover:bg-white/10 py-2 rounded-lg font-bold text-sm"
                        >
                          Abbrechen
                        </button>
                        <button 
                          onClick={addCustomItem}
                          className="flex-1 bg-purple-600 hover:bg-purple-500 py-2 rounded-lg font-bold text-sm"
                        >
                          Hinzufügen
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quote Page */}
          {currentPage === 'quote' && (
            <div className="space-y-4 md:space-y-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Preisangebot</h1>
              </div>

              {quote ? (
                <div className="space-y-6">
                  <div className="bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-purple-500/30 p-8 rounded-3xl text-center">
                    <h3 className="text-sm font-bold text-purple-300 mb-4">Gesamtpreis (ohne MwSt.)</h3>
                    <div className="flex items-center justify-center gap-4 mb-6">
                      <span className="text-5xl font-bold text-purple-200">{quote.min}€</span>
                      <span className="text-2xl text-gray-400">-</span>
                      <span className="text-5xl font-bold text-indigo-200">{quote.max}€</span>
                    </div>

                    <button
                      onClick={copyToClipboard}
                      className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-lg font-bold transition-all"
                    >
                      {copied ? <CheckCircle size={20} /> : <Copy size={20} />}
                      {copied ? 'Kopiert' : 'Preis kopieren'}
                    </button>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl">
                    <h3 className="font-bold text-base md:text-lg mb-4">Angebotsübersicht</h3>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4 mb-4">
                      {[
                        { label: 'Team', value: `${quote.details.team} Arbeiter` },
                        { label: 'Zeit', value: `${quote.details.hours} Stunden` },
                        { label: 'Volumen', value: `${quote.details.volume} m³` },
                        { label: 'Entfernung', value: `${formData.distanceKm} km` }
                      ].map((stat, i) => (
                        <div key={i} className="bg-black/30 p-3 rounded-lg">
                          <div className="text-xs text-gray-400 mb-1">{stat.label}</div>
                          <div className="font-bold text-base md:text-lg">{stat.value}</div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-black/30 p-2 rounded-lg">
                        <div className="text-gray-400">Arbeitskosten</div>
                        <div className="font-bold text-purple-300">{quote.details.labor}€</div>
                      </div>
                      <div className="bg-black/30 p-2 rounded-lg">
                        <div className="text-gray-400">Entfernungskosten</div>
                        <div className="font-bold text-purple-300">{quote.details.dist}€</div>
                      </div>
                      <div className="bg-black/30 p-2 rounded-lg">
                        <div className="text-gray-400">Etagen</div>
                        <div className="font-bold text-purple-300">{quote.details.floor}€</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row gap-2 md:gap-3">
                    <button onClick={resetForm} className="flex-1 bg-white/5 hover:bg-white/10 py-2 md:py-3 rounded-lg font-bold text-sm md:text-base">
                      Zurücksetzen
                    </button>
                    <button onClick={() => setCurrentPage('home')} className="flex-1 bg-purple-600 hover:bg-purple-500 py-2 md:py-3 rounded-lg font-bold text-sm md:text-base">
                      Startseite
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white/5 border border-dashed border-white/20 p-6 md:p-12 rounded-2xl text-center">
                  <DollarSign size={36} className="mx-auto text-gray-600 mb-3 md:mb-4" />
                  <p className="text-xs md:text-base text-gray-400">Keine Kalkulationsdaten vorhanden. Beginnen Sie zunächst mit einer Textanalyse</p>
                </div>
              )}
            </div>
          )}

          {/* Services & Pricing Page */}
          {currentPage === 'services' && (
            <div className="space-y-4 md:space-y-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Dienstleistungen & Preise</h1>
                <p className="text-xs md:text-base text-gray-400">Umfassende Preisliste für Hamburg 2025 (Mittelklasse - Premium)</p>
              </div>

              {SERVICES_CATALOG.map((category, idx) => (
                <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-600/20 to-indigo-600/20 border-b border-white/10 p-4 md:p-5">
                    <h2 className="font-bold text-lg md:text-xl text-purple-200 flex items-center gap-2">
                      <span className="text-2xl">{category.icon}</span>
                      {category.category}
                    </h2>
                  </div>
                  <div className="p-4 md:p-6 space-y-3">
                    {category.services.map((service, sidx) => (
                      <div key={sidx} className="bg-black/30 hover:bg-black/50 transition-all p-4 rounded-lg border border-white/5 hover:border-purple-500/30">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-bold text-sm md:text-base text-purple-200">{service.name}</h3>
                            <p className="text-xs text-gray-400 mt-1">{service.desc}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 justify-between">
                          <div className="flex gap-4 items-center">
                            <div className="bg-gradient-to-r from-purple-600/20 to-indigo-600/20 px-3 py-1 rounded-lg">
                              <div className="text-xs text-gray-400">MIN</div>
                              <div className="font-bold text-lg md:text-xl text-green-400">{service.min}€</div>
                            </div>
                            <div className="text-gray-500">-</div>
                            <div className="bg-gradient-to-r from-indigo-600/20 to-purple-600/20 px-3 py-1 rounded-lg">
                              <div className="text-xs text-gray-400">MAX</div>
                              <div className="font-bold text-lg md:text-xl text-blue-400">{service.max}€</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-gray-400">Durchschnitt</div>
                            <div className="font-bold text-lg text-yellow-400">{Math.round((service.min + service.max) / 2)}€</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="bg-gradient-to-br from-teal-600/20 to-cyan-600/20 border border-teal-500/30 p-4 md:p-6 rounded-2xl">
                <h3 className="font-bold text-base md:text-lg text-teal-200 mb-3">💡 Wichtige Hinweise</h3>
                <ul className="text-xs md:text-sm text-gray-300 space-y-2">
                  <li>✓ Alle Preise sind in Euro (EUR) und ohne MwSt. angegeben</li>
                  <li>✓ Preise basieren auf Hamburg Marktstandard 2025</li>
                  <li>✓ MIN-Preis: Standardservice mit Mittelklasse-Handwerk</li>
                  <li>✓ MAX-Preis: Premium-Service mit zusätzlichen Leistungen</li>
                  <li>✓ Zusätzliche Kosten fallen für Nachtarbeit, Wochenenden und Feiertage an (+25-50%)</li>
                  <li>✓ Viele Services können kombiniert und an Ihre Bedürfnisse angepasst werden</li>
                </ul>
              </div>
            </div>
          )}

          {/* Settings Page */}
          {currentPage === 'settings' && (
            <div className="space-y-4 md:space-y-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Einstellungen</h1>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Preisquelle</h3>
                  <div className="space-y-2">
                    {[
                      { value: 'local', label: 'Lokal' },
                      { value: 'market', label: 'Hamburg Markt 2025' }
                    ].map(opt => (
                      <label key={opt.value} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          value={opt.value}
                          checked={pricingSource === opt.value}
                          onChange={(e) => setPricingSource(e.target.value)}
                          className="w-4 h-4"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Arbeitsteam</h3>
                  <select
                    value={teamOverride}
                    onChange={(e) => setTeamOverride(e.target.value)}
                    className="w-full bg-black/30 border border-white/10 rounded-lg p-2 md:p-3 text-sm"
                  >
                    <option value="auto">Automatisch</option>
                    <option value="S">Kleines Team (2)</option>
                    <option value="M">Mittleres Team (3)</option>
                    <option value="L">Großes Team (4)</option>
                  </select>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Zusätzliche Optionen</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <label className="text-xs md:text-sm">Anzahl Arbeiter</label>
                      <input type="number" value={numWorkersInput} onChange={(e) => setNumWorkersInput(e.target.value)} className="ml-auto w-16 md:w-20 bg-black/30 border border-white/10 rounded px-2 py-1 text-sm" />
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="text-xs md:text-sm">Stundensatz (€)</label>
                      <input type="number" value={hourlyRateInput} onChange={(e) => setHourlyRateInput(e.target.value)} className="ml-auto w-16 md:w-20 bg-black/30 border border-white/10 rounded px-2 py-1 text-sm" />
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Marge und Steuern</h3>
                  <div className="flex items-center gap-3">
                    <label className="text-xs md:text-sm">Marge (%)</label>
                    <select value={markupPercent} onChange={(e) => setMarkupPercent(e.target.value)} className="ml-auto bg-black/30 border border-white/10 rounded px-2 md:px-3 py-1 text-sm">
                      {[10, 15, 20, 30, 40, 50].map(v => <option key={v} value={v}>{v}%</option>)}
                    </select>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Treppensituation</h3>
                  <select
                    value={stairsStatus}
                    onChange={(e) => setStairsStatus(e.target.value)}
                    className="w-full bg-black/30 border border-white/10 rounded-lg p-2 md:p-3 text-sm"
                  >
                    <option value="normal">Normal</option>
                    <option value="complex">Komplex</option>
                    <option value="veryComplex">Sehr komplex</option>
                  </select>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Gehentfernung</h3>
                  <select
                    value={walkingDistance}
                    onChange={(e) => setWalkingDistance(e.target.value)}
                    className="w-full bg-black/30 border border-white/10 rounded-lg p-2 md:p-3 text-sm"
                  >
                    <option value="door">Haustür zu Haustür</option>
                    <option value="50">50 Meter</option>
                    <option value="100">100 Meter</option>
                    <option value="200">200 Meter+</option>
                  </select>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Verpackungsservice</h3>
                  <select
                    value={packingProvider}
                    onChange={(e) => setPackingProvider(e.target.value)}
                    className="w-full bg-black/30 border border-white/10 rounded-lg p-2 md:p-3 text-sm"
                  >
                    <option value="self">Selbst verpacken</option>
                    <option value="partial">Teilweise von Umzugsunternehmen</option>
                    <option value="full">Vollständig von Umzugsunternehmen</option>
                  </select>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Kartonanzahl</h3>
                  <input
                    type="number"
                    value={numBoxesManual}
                    onChange={(e) => setNumBoxesManual(e.target.value)}
                    placeholder="Leer = automatisch"
                    className="w-full bg-black/30 border border-white/10 rounded-lg p-2 md:p-3 text-sm"
                  />
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Zusätzliche Services</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={demontage}
                        onChange={(e) => setDemontage(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Demontage</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={assembly}
                        onChange={(e) => setAssembly(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Montage</span>
                    </label>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Preisstufe</h3>
                  <select
                    value={priceTier}
                    onChange={(e) => setPriceTier(e.target.value)}
                    className="w-full bg-black/30 border border-white/10 rounded-lg p-2 md:p-3 text-sm"
                  >
                    <option value="günstig">Günstig</option>
                    <option value="mittel">Mittel</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Admin Panel */}
          {currentPage === 'admin' && (
            <div className="space-y-4 md:space-y-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Admin Panel</h1>
                <p className="text-xs md:text-base text-gray-400">Verwalten Sie die Preiseinstellungen</p>
              </div>

              <div className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 p-4 md:p-6 rounded-2xl">
                <div className="flex items-start gap-3">
                  <Lock size={24} className="text-yellow-400 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-bold text-base md:text-lg text-yellow-200 mb-2">Preiseinstellungen verwalten</h3>
                    <p className="text-xs md:text-sm text-gray-300">Passen Sie die Grundpreise, Kilometer- und Geschosskosten an. Diese Einstellungen werden gespeichert und für zukünftige Berechnungen verwendet.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Grundpreis (€)</h3>
                  <div className="space-y-3">
                    <p className="text-xs text-gray-400 mb-3">Wählen Sie einen Grundpreis oder geben Sie einen benutzerdefinierten Wert ein:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {pricingConfig.basePrices.map(price => (
                        <button
                          key={price}
                          onClick={() => setPricingConfig({...pricingConfig, selectedBasePrice: price})}
                          className={`p-3 rounded-lg border-2 transition-all font-bold text-sm ${
                            pricingConfig.selectedBasePrice === price
                              ? 'bg-purple-600/40 border-purple-500 text-purple-200'
                              : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                          }`}
                        >
                          {price}€
                        </button>
                      ))}
                    </div>
                    <div className="pt-2">
                      <label className="text-xs text-gray-400 block mb-2">Oder benutzerdefiniert:</label>
                      <input
                        type="number"
                        value={pricingConfig.selectedBasePrice}
                        onChange={(e) => setPricingConfig({...pricingConfig, selectedBasePrice: Number(e.target.value)})}
                        className="w-full bg-black/30 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-white text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Kilometer-Satz (€/km)</h3>
                  <input
                    type="number"
                    step="0.1"
                    value={pricingConfig.kmRate}
                    onChange={(e) => setPricingConfig({...pricingConfig, kmRate: Number(e.target.value)})}
                    className="w-full bg-black/30 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-white text-sm"
                  />
                  <p className="text-xs text-gray-400">Kosten pro Kilometer für den Transport</p>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Erdgeschoss-Kosten (€)</h3>
                  <input
                    type="number"
                    value={pricingConfig.groundFloorCost}
                    onChange={(e) => setPricingConfig({...pricingConfig, groundFloorCost: Number(e.target.value)})}
                    className="w-full bg-black/30 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-white text-sm"
                  />
                  <p className="text-xs text-gray-400">Kosten für das Erdgeschoss</p>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 md:p-6 rounded-2xl space-y-4">
                  <h3 className="font-bold text-base md:text-lg">Pro Geschoss Zuschlag (€)</h3>
                  <input
                    type="number"
                    value={pricingConfig.perFloorIncrease}
                    onChange={(e) => setPricingConfig({...pricingConfig, perFloorIncrease: Number(e.target.value)})}
                    className="w-full bg-black/30 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-white text-sm"
                  />
                  <p className="text-xs text-gray-400">Zusätzliche Kosten pro weiteres Geschoss</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 p-4 md:p-6 rounded-2xl">
                <h3 className="font-bold text-base md:text-lg mb-4">Aktuelle Konfiguration</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-black/30 p-3 rounded-lg">
                    <div className="text-xs text-gray-400">Grundpreis</div>
                    <div className="font-bold text-lg text-indigo-200">{pricingConfig.selectedBasePrice}€</div>
                  </div>
                  <div className="bg-black/30 p-3 rounded-lg">
                    <div className="text-xs text-gray-400">€/km</div>
                    <div className="font-bold text-lg text-indigo-200">{pricingConfig.kmRate}€</div>
                  </div>
                  <div className="bg-black/30 p-3 rounded-lg">
                    <div className="text-xs text-gray-400">EG Kosten</div>
                    <div className="font-bold text-lg text-indigo-200">{pricingConfig.groundFloorCost}€</div>
                  </div>
                  <div className="bg-black/30 p-3 rounded-lg">
                    <div className="text-xs text-gray-400">+Etage</div>
                    <div className="font-bold text-lg text-indigo-200">+{pricingConfig.perFloorIncrease}€</div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-2 md:gap-3">
                <button
                  onClick={savePricingConfig}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 py-2 md:py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-purple-500/30 transition-all text-sm md:text-base"
                >
                  <Save size={18} className="md:w-5 md:h-5" />
                  Einstellungen speichern
                </button>
                <button
                  onClick={() => setCurrentPage('home')}
                  className="flex-1 bg-white/5 hover:bg-white/10 py-2 md:py-3 rounded-xl font-bold text-sm md:text-base"
                >
                  Abbrechen
                </button>
              </div>

              {showSaveMsg && (
                <div className="bg-green-500/20 border border-green-500/50 p-4 rounded-xl flex items-center gap-2 text-green-200">
                  <CheckCircle size={20} />
                  <span className="text-sm">Preiseinstellungen erfolgreich gespeichert!</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #555; border-radius: 4px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out; }
      `}</style>
    </div>
  );
}
