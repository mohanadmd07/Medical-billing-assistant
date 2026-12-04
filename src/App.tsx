import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Activity, 
  Search, 
  Upload, 
  Download, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Edit, 
  Printer, 
  CheckCircle, 
  AlertCircle, 
  ChevronDown, 
  DollarSign, 
  FileText, 
  Database, 
  Sparkles, 
  Layers, 
  Languages,
  ArrowRight,
  User,
  Calendar,
  Building2,
  ListFilter,
  Info,
  Check,
  Save,
  CheckCircle2,
  MapPin,
  ClipboardCheck,
  ClipboardCopy
} from 'lucide-react';
import { 
  OperationClassification, 
  ContractDiscount, 
  PriceListFees, 
  AverageConsumables, 
  BillingQuery,
  ItemizedInvoice,
  AccommodationRates,
  FeeRates
} from './types/billing';
import { 
  defaultOperationClassifications, 
  defaultContractDiscounts, 
  defaultPriceListFees, 
  defaultAverageConsumables,
  defaultYearlyRateSheets
} from './data/defaultDatasets';
import {
  defaultOrthoConsumables,
  OrthoConsumable
} from './data/orthoConsumables';
import { 
  calculatePricing, 
  normalizeText, 
  parsePriceListConfig,
  WorkflowStepResult 
} from './utils/billingCalculator';
import { 
  arrayToCSV, 
  parseCSV, 
  downloadFile 
} from './utils/csvHelper';

// Translations Dictionary
const t = {
  ar: {
    appTitle: "مساعد الفواتير الطبية والعمليات والأسعار",
    appSubTitle: "حساب، ومطابقة، ومراجعة التكلفة المالية الدقيقة للعمليات الجراحية والجهات المتعاقدة خطوة بخطوة",
    estimatorTab: "تقدير تكلفة عملية",
    databaseTab: "لوحة التحكم والبيانات المرجعية",
    langToggle: "English",
    operationName: "اسم العملية الجراحية",
    operationDesc: "اختر العملية من القائمة أو ابحث عنها باللغة العربية أو الإنجليزية",
    contractorName: "الجهة / شركة التعاقد",
    contractorDesc: "تحديد الشركة أو فئة الدفع لتطبيق نسبة الخصم المعتمدة ولائحة الأسعار",
    roomGrade: "درجة الإقامة المطلوبة",
    roomGradeDesc: "تحديد فئة الغرفة المحددة للمريض بفترات الإقامة",
    accommodationDays: "مدة الإقامة (أيام)",
    totalAccommodationDays: "عدد أيام الإقامة المتوقعة",
    calculateBtn: "احسب التكلفة التقديرية",
    resetBtn: "إعادة تعيين",
    step1Title: "1. تصنيف العملية",
    step2Title: "2. التعاقد ونسب الخصم",
    step3Title: "3. أحوال الحسابات والأسعار",
    step4Title: "4. متوسط الأدوية والمستلزمات",
    invoiceEstimate: "تقدير تسعير العملية الجراحية",
    patientDetails: "بيانات المريض والطلب:",
    operation: "العملية:",
    contractor: "التعاقد:",
    priceListApplied: "قائمة الأسعار المطبقة:",
    roomGradeLabel: "درجة الإقامة:",
    classification: "تصنيف العملية:",
    specialty: "التخصص الطبي:",
    itemizedCosts: "تكاليف مفصلة للخدمة الجراحية:",
    accommodation: "رسوم الإقامة والإشراف الطبي:",
    orFee: "رسوم فتح غرفة العمليات (OR):",
    medicalTeamFees: "أتعاب الفريق الطبي:",
    surgeon: "الجراح رئيسي:",
    anesthesia: "طبيب التخدير (20%):",
    assistant: "الطبيب المساعد (15%):",
    avgConsumables: "متوسط الأدوية والمستلزمات الطبية:",
    financialSummary: "الملخص والبيان المالي النهائي:",
    grossTotal: "إجمالي الحساب (قبل الخصم):",
    contractorDiscount: "خصم الجهة المتعاقدة:",
    taxesAndServiceFees: "الضرائب ورسوم الخدمة (15%):",
    netTotal: "صافي المبلغ المستحق:",
    copyMarkdown: "نسخ تقرير الفاتورة (Markdown)",
    markdownCopied: "تم نسخ كود الـ Markdown بنجاح!",
    printInvoice: "طباعة التقدير المالي",
    activePriceList: "لائحة الأسعار النشطة",
    importSuccess: "تم استيراد البيانات بنجاح!",
    importError: "فشل استيراد الملف. يرجى التحقق من الصيغة والعناوين.",
    resetDbWarning: "هل أنت متأكد من إعادة تعيين كافة البيانات إلى إعدادات المصنع الجاهزة؟ سيتم حذف جميع التعديلات الحالية.",
    resetDbBtn: "إعادة ضبط المصنع للبيانات",
    addRow: "إضافة سجل جديد",
    deleteRow: "حذف المحدد",
    searchPlaceholder: "ابحث في الجدول...",
    exportCsv: "تصدير CSV",
    exportJson: "تصدير JSON",
    uploadCsvOrJson: "اسحب وأفلت ملف CSV أو JSON هنا أو اضغط للاستيراد",
    viewActiveData: "عرض وتعديل والتحقق من الجداول الخمسة النشطة:",
    tableClassifications: "1. تصنيف العمليات",
    tableContracts: "2. التعاقدات والخصومات",
    tableFees: "3. لائحة الأسعار والحسابات",
    tableConsumables: "4. متوسط المستلزمات الطبية",
    tableOrthoConsumables: "5. مستلزمات خارجية (العظام)",
    externalConsumablesLabel: "مستلزمات خارجية",
    externalConsumablesPlaceholder: "ابحث أو اكتب اسم المستلزم الخارجي...",
    externalConsumablesCost: "سعر المستلزمات الخارجية (+20%)",
    noMatchFound: "لم يتم العثور على مطابقة تامة لمدخلاتك. يرجى التحقق من القائمة.",
    egp: "ج.م",
    workflowReport: "تقرير سير العمل والتحقق من الجداول الأربعة",
    workflowSucceeded: "سير عمل ناجح ومطابق 100%",
    workflowPending: "في انتظار إدخال البيانات لإجراء المعالجة",
    saveChange: "حفظ التعديل",
    cancelChange: "إلغاء",
    editCellHint: "اضغط مرتين على أي خلية للتعديل الفوري والدقيق",
    days: "أيام",
    systemReady: "جاهز ومطابق للوائح",
    placeholderOp: "مثال: استئصال المرارة بالمنظار...",
    placeholderContractor: "مثال: شركة بوبا للتأمين...",
    unspecified: "غير محدد",
    addRecordModalTitle: "إضافة سجل جديد للجدول",
    modalSaveBtn: "إضافة خلية",
    modalCloseBtn: "إغلاق",
    grossNotice: "* كافة الحسابات والرسوم مطابقة لكشف العمليات المحدد ولائحة الأسعار الصادرة.",
    invoiceStamp: "مكتب مراجعة الحسابات الطبية والأسعار"
  },
  en: {
    appTitle: "Elite OR Pricing Cycle",
    appSubTitle: "Cooked by : DR. MOHANAD EL MA'MOUN",
    estimatorTab: "Operation Estimator Tool",
    databaseTab: "Reference Datasets Dashboard",
    langToggle: "العربية",
    operationName: "Operation Name",
    operationDesc: "Search and select operation in Arabic or English",
    contractorName: "Company / Contractor Name",
    contractorDesc: "Select insurances or payment agreement to load prices and discounts",
    roomGrade: "Room Grade Required",
    roomGradeDesc: "Select room category for the recovery accommodation",
    accommodationDays: "Accommodation Stay (Days)",
    totalAccommodationDays: "Expected duration of hospital stay",
    calculateBtn: "Run Precise Pricing Estimate",
    resetBtn: "Clear Form",
    step1Title: "1. Operation Classification",
    step2Title: "2. Contractor Status & Discount",
    step3Title: "3. Financials & Fees",
    step4Title: "4. Consumables & Medications",
    invoiceEstimate: "Operation Pricing Estimate",
    patientDetails: "Patient & Request Details:",
    operation: "Operation:",
    contractor: "Contractor:",
    priceListApplied: "Price List Applied:",
    roomGradeLabel: "Room Grade:",
    classification: "Classification:",
    specialty: "Specialty:",
    itemizedCosts: "Itemized Costs:",
    accommodation: "Accommodation Fee:",
    orFee: "Operation Room Opening Fee:",
    medicalTeamFees: "Medical Team Fees:",
    surgeon: "Surgeon Fee:",
    anesthesia: "Anesthesiologist Fee (20%):",
    assistant: "Assistant Surgeon Fee (15%):",
    avgConsumables: "Avg. Consumables & Drugs:",
    financialSummary: "Financial Summary:",
    grossTotal: "Gross Total:",
    contractorDiscount: "Contractor Discount:",
    taxesAndServiceFees: "Taxes & Service Fees (15%):",
    netTotal: "Net Total Due:",
    copyMarkdown: "Copy Markdown Report",
    markdownCopied: "Structured Markdown copied to clipboard!",
    printInvoice: "Print Pricing Estimate",
    activePriceList: "Active Price List",
    importSuccess: "Dataset imported successfully!",
    importError: "Failed to parse import file. Check columns and format.",
    resetDbWarning: "Are you sure you want to reset all active datasets to their default system values? All changes will be lost.",
    resetDbBtn: "Restore Factory Datasets",
    addRow: "Add Directory Row",
    deleteRow: "Delete Highlighted",
    searchPlaceholder: "Search table content...",
    exportCsv: "Export CSV",
    exportJson: "Export JSON",
    uploadCsvOrJson: "Drag & drop CSV or JSON file here, or click to browse",
    viewActiveData: "Review, Search, and Edit the Five Master Datasets:",
    tableClassifications: "1. Operation Classifications",
    tableContracts: "2. Contracts & Discounts",
    tableFees: "3. Accounts Rate Sheets",
    tableConsumables: "4. Average Consumables",
    tableOrthoConsumables: "5. Ortho External Consumables",
    externalConsumablesLabel: "External Consumables",
    externalConsumablesPlaceholder: "Search or type external consumable name...",
    externalConsumablesCost: "External Consumable(S) Price (+20%)",
    noMatchFound: "No perfect record found matching inputs. Please select from the autocomplete options.",
    egp: "EGP",
    workflowReport: "Dataset Cross-Referencing & Audit Log",
    workflowSucceeded: "Audit check passed successfully",
    workflowPending: "Provide inputs to prompt calculations",
    saveChange: "Save Cell",
    cancelChange: "Cancel",
    editCellHint: "Double-click any cell to edit inline instantly",
    days: "Days",
    systemReady: "System Verified & Stable",
    placeholderOp: "e.g., Laparoscopic Cholecystectomy...",
    placeholderContractor: "e.g., Bupa Insurance Company...",
    unspecified: "Not specified",
    addRecordModalTitle: "Add New Record",
    modalSaveBtn: "Save Record",
    modalCloseBtn: "Cancel",
    grossNotice: "* All estimates are generated based on actual pricing matrices and active agreement files.",
    invoiceStamp: "Medical Audit & Billing Division"
  }
};

const SCHEMA_VERSION = 'v2_full_pricing_v2';

if (typeof window !== 'undefined') {
  try {
    const currentVer = localStorage.getItem('med_db_version');
    if (currentVer !== SCHEMA_VERSION) {
      localStorage.removeItem('med_classifications');
      localStorage.removeItem('med_contracts');
      localStorage.removeItem('med_price_lists');
      localStorage.removeItem('med_consumables');
      localStorage.setItem('med_db_version', SCHEMA_VERSION);
    }
  } catch (e) {
    console.error('Failed to parse database version upgrade', e);
  }
}

const specialtyTranslations: Record<string, { ar: string; en: string }> = {
  "General Surgery": { ar: "الجراحة العامة", en: "General Surgery" },
  "Specialized Surgery": { ar: "الجراحة التخصصية", en: "Specialized Surgery" },
  "Orthopedics": { ar: "جراحة العظام", en: "Orthopedics" },
  "Obstetrics & Gynecology": { ar: "النساء والتوليد", en: "Obstetrics & Gynecology" },
  "Gynecology & Obstetrics": { ar: "النساء والتوليد", en: "Gynecology & Obstetrics" },
  "Ophthalmology": { ar: "الرمد وجراحة العيون", en: "Ophthalmology" },
  "ENT": { ar: "الأنف والأذن والحنجرة", en: "ENT" },
  "Urology": { ar: "جراحة المسالك البولية", en: "Urology" },
  "Neurosurgery": { ar: "جراحة المخ والأعصاب", en: "Neurosurgery" },
  "Cardiothoracic Surgery": { ar: "جراحة القلب والصدر", en: "Cardiothoracic Surgery" },
  "Vascular Surgery": { ar: "جراحة الأوعية الدموية", en: "Vascular Surgery" },
  "Plastic Surgery": { ar: "جراحة التجميل والترميم", en: "Plastic Surgery" },
  "Pediatric Surgery": { ar: "جراحة الأطفال", en: "Pediatric Surgery" },
  "Oncology Surgery": { ar: "جراحة الأورام", en: "Oncology Surgery" },
  "Dental": { ar: "طب وجراحة الأسنان", en: "Dental" }
};

function normalizeTextSimple(text: string): string {
  if (!text) return "";
  return text
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F]/g, "") // Remove Arabic harakat
    .replace(/[أإآا]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[ئؤء]/g, "ء");
}

const CLINICAL_GLOSSARY: Record<string, string[]> = {
  "laparoscopic": ["منظار", "مناظير", "بالمنظار", "معدة"],
  "laparoscopy": ["منظار", "مناظير", "بالمنظار"],
  "laparo": ["منظار", "مناظير", "بالمنظار"],
  "lap": ["منظار", "مناظير", "بالمنظار"],
  "cholecystectomy": ["مرارة", "المرارة", "استئصال"],
  "chole": ["مرارة", "المرارة", "استئصال"],
  "gallbladder": ["مرارة", "المرارة"],
  "appendectomy": ["زائدة", "الزائدة", "دودية", "الدودية", "استئصال"],
  "appendix": ["زائدة", "الزائدة", "دودية", "الدودية"],
  "appendi": ["زائدة", "الزائدة"],
  "hernia": ["فتق", "مغبني", "سري", "إصلاح فتق"],
  "tonsillectomy": ["لوز", "اللوز", "لوزتين", "اللوزتين", "استئصال"],
  "tonsil": ["لوز", "اللوز", "لوزتين", "اللوزتين"],
  "tonsils": ["لوز", "اللوز", "لوزتين", "اللوزتين"],
  "adenoidectomy": ["لحمية", "اللحمية"],
  "adenoids": ["لحمية", "اللحمية"],
  "hysterectomy": ["رحم", "الرحم", "استئصال"],
  "uterus": ["رحم", "الرحم"],
  "myomectomy": ["أورام ليفية", "تليف", "ليفية", "استئصال أورام"],
  "cesarean": ["قيصرية", "ولادة"],
  "caesarean": ["قيصرية", "ولادة"],
  "delivery": ["ولادة", "طبيعية"],
  "cataract": ["مياه بيضاء", "المياه البيضاء", "فاكو", "عدسة", "زرع عدسة"],
  "glaucoma": ["مياه زرقاء", "المياه الزرقاء", "ضغط العين"],
  "arthroplasty": ["مفصل", "استبدال", "تغيير"],
  "joint": ["مفصل", "المفصل"],
  "knee": ["ركبة", "الركبة", "مفصل"],
  "hip": ["فخذ", "الفخذ", "الورك", "مفصل"],
  "shoulder": ["كتف", "الكتف", "مفصل"],
  "fracture": ["كسر", "تثبيت كسر", "رد كسر"],
  "fixation": ["تثبيت", "شرائح", "مسامير", "سلك"],
  "removal": ["إزالة", "رفع", "فاك", "استخراج"],
  "biopsy": ["عينة", "خزعة"],
  "thyroid": ["درقية", "الغدة الدرقية", "استئصال"],
  "thyroidectomy": ["درقية", "الغدة الدرقية", "استئصال"],
  "prostate": ["بروستاتا", "البروستاتا", "استئصال"],
  "prostatectomy": ["بروستاتا", "البروستاتا", "استئصال"],
  "cystoscopy": ["منظار مثانة", "مثانة"],
  "ureteroscopy": ["منظار حالب", "حالب"],
  "lithotripsy": ["تفتيت حصوات", "تفتيت", "حصوة", "حصوات"],
  "fistula": ["ناصور", "ناسور"],
  "fissure": ["شرخ", "شرجي"],
  "hemorrhoids": ["بواسير", "البواسير", "استئصال بواسير"],
  "hemorrhoidectomy": ["بواسير", "البواسير", "استئصال بواسير"],
  "circumcision": ["طهور", "ختان"],
  "hydrocele": ["قيلة مائية", "مياه على الخصية"],
  "varicocele": ["دوالي الخصية", "دوالي"],
  "bypass": ["مجازة", "توصيل الشرايين", "شرايين تاجية"],
  "cabg": ["مجازة", "توصيل الشرايين", "شرايين تاجية", "قلب مفتوح"],
  "sleeve": ["تكميم", "معدة"],
  "mastectomy": ["ثدي", "الثدي", "استئصال"],
  "amputation": ["بتر"],
  "debridement": ["تنضير", "تنظيف", "كشط"],
  "excision": ["استئصال", "إزالة"],
  "incision": ["شق", "فتح"],
  "drainage": ["تفريغ", "شق وتفريغ"],
  "abscess": ["خراج"],
  "lipoma": ["ورم دهني", "حسنة دهنية"],
  "graft": ["رقعة", "ترقيع"],
  "angiography": ["قسطرة", "تصوير الشرايين"],
  "pci": ["دعامة", "تركيب دعامة", "توسيع"],
  "stent": ["دعامة", "دعامات"],
  "valve": ["صمام", "صمامات"],
  "repair": ["إصلاح", "تصليح"],
  "injection": ["حقن"],
  "septoplasty": ["حاجز أنفي", "اعوجاج الحاجز"],
  "tympanoplasty": ["طبلة الأذن", "ترقيع طبلة"],
  "mastoidectomy": ["نتوء حلمي", "خلف الأذن"],
  "rhinoplasty": ["تجميل الأنف", "أنف"],
  "endoscopy": ["منظار", "مناظير", "جهاز هضمي"],
  "colonoscopy": ["منظار قولون", "القولون"],
  "ear": ["أذن", "الأذن"],
  "nose": ["أنف", "الأنف"],
  "throat": ["حنجرة", "حلق"],
  "cancer": ["سرطان", "أورام", "سرطانية"],
  "tumor": ["ورم", "أورام"],
  "cyst": ["كيس", "كياس"],
  "urology": ["مسالك", "بولية", "مثانة"],
  "orthopedic": ["عظام", "العظام", "كسر", "مفصل"],
  "cardio": ["قلب", "القلب"],
  "vascular": ["أوعية", "دموية", "شرايين"],
  "plastic": ["تجميل", "ترميم"],
  "pediatric": ["أطفال", "شرياني"],
  "eye": ["عين", "العيون", "رمد"],
  "brain": ["مخ", "الأعصاب", "أعصاب"],
  "spine": ["عمود فقري", "فقرات", "فقرة"]
};

function parseLocalStorageList<T>(key: string, defaultValue: T[]): T[] {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error(`Error loading state or parsing key: ${key}`, err);
  }
  return defaultValue;
}

export default function App() {
  // Locale State
  const [lang, setLang] = useState<'ar' | 'en'>('en');
  
  // Tab State
  const [activeTab, setActiveTab] = useState<'estimator' | 'datasets'>('estimator');
  
  // Datasets loaded from LocalStorage or default fallback files
  const [classifications, setClassifications] = useState<OperationClassification[]>(() => 
    parseLocalStorageList('med_classifications', defaultOperationClassifications)
  );

  const [contracts, setContracts] = useState<ContractDiscount[]>(() => {
    let list = parseLocalStorageList('med_contracts', defaultContractDiscounts);
    
    // Auto-heal AMOC contracts to correct 2024 price list
    list = list.map(c => {
      const nameLower = ((c.contractorNameEn || '') + ' ' + (c.contractorNameAr || '')).toLowerCase();
      if (nameLower.includes('amoc') || nameLower.includes('اموك')) {
        return {
          ...c,
          priceListYear: "Insured Price List 2024"
        };
      }
      return c;
    });

    const hasCash = list.some(c => c.id === "con-cash-direct" || c.contractorNameEn === "Cash");
    if (!hasCash) {
      const cashContract: ContractDiscount = {
        id: "con-cash-direct",
        contractorNameAr: "نقدي (Cash)",
        contractorNameEn: "Cash",
        priceListYear: "Price List Cash 2026",
        discountPercentage: 0
      };
      return [cashContract, ...list];
    }
    return list;
  });

  const [priceLists, setPriceLists] = useState<PriceListFees[]>(() => 
    parseLocalStorageList('med_price_lists', defaultPriceListFees)
  );

  const [consumables, setConsumables] = useState<AverageConsumables[]>(() => 
    parseLocalStorageList('med_consumables', defaultAverageConsumables)
  );

  const [orthoConsumables, setOrthoConsumables] = useState<OrthoConsumable[]>(() => {
    let list = parseLocalStorageList('med_ortho_consumables', defaultOrthoConsumables);
    // If the loaded list is stale because it lacks the added vendor attribute, fall back to default list
    const hasVendors = list.some(item => item.vendor);
    if (!hasVendors && defaultOrthoConsumables.length > 0) {
      list = defaultOrthoConsumables;
    } else if (list.length < 15 && defaultOrthoConsumables.length >= 286) {
      list = defaultOrthoConsumables;
    }
    
    // Ensure all items have strictly unique IDs to avoid duplicate key issues in React
    const seenIds = new Set<string>();
    return list.map((item, index) => {
      let baseId = item.id || `ortho-con-idx-${index}`;
      if (!seenIds.has(baseId)) {
        seenIds.add(baseId);
        return { ...item, id: baseId };
      } else {
        // Find a unique id
        let counter = 1;
        let newId = `${baseId}-${counter}`;
        while (seenIds.has(newId)) {
          counter++;
          newId = `${baseId}-${counter}`;
        }
        seenIds.add(newId);
        return { ...item, id: newId };
      }
    });
  });

  // Save to local storage on changes
  useEffect(() => {
    localStorage.setItem('med_classifications', JSON.stringify(classifications));
  }, [classifications]);

  useEffect(() => {
    localStorage.setItem('med_contracts', JSON.stringify(contracts));
  }, [contracts]);

  useEffect(() => {
    localStorage.setItem('med_price_lists', JSON.stringify(priceLists));
  }, [priceLists]);

  useEffect(() => {
    localStorage.setItem('med_consumables', JSON.stringify(consumables));
  }, [consumables]);

  useEffect(() => {
    localStorage.setItem('med_ortho_consumables', JSON.stringify(orthoConsumables));
  }, [orthoConsumables]);

  // Query State
  const [operationInput, setOperationInput] = useState<string>('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [selectedOperations, setSelectedOperations] = useState<OperationClassification[]>([]);
  const [contractorInput, setContractorInput] = useState<string>('');
  const [roomGradeInput, setRoomGradeInput] = useState<string>('');
  const [accommodationDays, setAccommodationDays] = useState<number>(1);
  
  // External Consumables selection states
  const [externalConsumablesSearch, setExternalConsumablesSearch] = useState<string>('');
  const [selectedExternalConsumables, setSelectedExternalConsumables] = useState<OrthoConsumable[]>([]);
  const [externalFocused, setExternalFocused] = useState<boolean>(false);
  const [selectedVendorFilter, setSelectedVendorFilter] = useState<string>('');
  
  // Search Autocomplete Suggestion Dropdowns
  const [opFocused, setOpFocused] = useState<boolean>(false);
  const [contractorFocused, setContractorFocused] = useState<boolean>(false);
  
  // Copy notification state
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);

  // Active dataset management view
  const [activeDatasetTab, setActiveDatasetTab] = useState<number>(0);
  const [adminSearch, setAdminSearch] = useState<string>('');

  // Inline Cell Editing State
  const [editingCell, setEditingCell] = useState<{
    tableId: number;
    rowId: string;
    columnName: string;
    value: string;
    nestedIndex?: number; // for nested arrays like priceList tables
    nestedSubIndex?: number;
  } | null>(null);

  // Add Row Modal State
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newRecordForm, setNewRecordForm] = useState<Record<string, string>>({});

  // Reset inputs Helper
  const handleClearInputs = () => {
    setOperationInput('');
    setSelectedSpecialty('');
    setSelectedOperations([]);
    setContractorInput('');
    setRoomGradeInput('');
    setAccommodationDays(1);
    setExternalConsumablesSearch('');
    setSelectedExternalConsumables([]);
  };

  // Factory reset warning & handler
  const handleFactoryReset = () => {
    if (window.confirm(t[lang].resetDbWarning)) {
      setClassifications(defaultOperationClassifications);
      setContracts(defaultContractDiscounts);
      setPriceLists(defaultPriceListFees);
      setConsumables(defaultAverageConsumables);
      setOrthoConsumables(defaultOrthoConsumables);
      localStorage.removeItem('med_classifications');
      localStorage.removeItem('med_contracts');
      localStorage.removeItem('med_price_lists');
      localStorage.removeItem('med_consumables');
      localStorage.removeItem('med_ortho_consumables');
    }
  };

  // Pre-build a runtime map of Arabic operation names to English operation names from defaultAverageConsumables
  const enrichedClassifications = useMemo(() => {
    const translationMap = new Map<string, string>();
    defaultAverageConsumables.forEach(c => {
      if (c.operationNameAr && c.operationNameEn && c.operationNameAr !== c.operationNameEn) {
        translationMap.set(normalizeTextSimple(c.operationNameAr), c.operationNameEn);
      }
    });

    return classifications.map(item => {
      let opEn = item.operationNameEn;
      if (!opEn || opEn === item.operationNameAr) {
        const key = normalizeTextSimple(item.operationNameAr);
        const mapped = translationMap.get(key);
        if (mapped) {
          opEn = mapped;
        } else {
          opEn = ''; // Safe empty string to prevent showing Arabic twice
        }
      }
      return {
        ...item,
        operationNameEn: opEn
      };
    });
  }, [classifications]);

  // Extract unique medical specialties available in DB
  const specialtiesList = useMemo(() => {
    const list = Array.from(new Set(enrichedClassifications.map(c => c.specialty).filter(Boolean))) as string[];
    return list.sort((a, b) => a.localeCompare(b));
  }, [enrichedClassifications]);

  // Filters arrays for Combobox suggestions with multi-word Arabic & English mapping
  const filteredOperationsList = useMemo(() => {
    let baseList = enrichedClassifications;
    if (selectedSpecialty) {
      baseList = enrichedClassifications.filter(c => c.specialty === selectedSpecialty);
    }
    
    if (!operationInput) return baseList;
    const queryWords = operationInput.toLowerCase().split(/\s+/).filter(Boolean);
    if (queryWords.length === 0) return baseList;
    
    return baseList.filter(item => {
      const termAr = normalizeTextSimple(item.operationNameAr);
      const termEn = (item.operationNameEn || '').toLowerCase();
      
      return queryWords.every(word => {
        const normWord = normalizeTextSimple(word);
        
        // 1. Direct Arabic match
        if (termAr.includes(normWord)) return true;
        
        // 2. Direct English match
        if (termEn && termEn.includes(word)) return true;
        
        // 3. Synonym matching - check CLINICAL_GLOSSARY
        if (/[a-zA-Z]/.test(word)) {
          const mappedAr = CLINICAL_GLOSSARY[word];
          if (mappedAr) {
            const hasMatch = mappedAr.some(arWord => {
              const normArWord = normalizeTextSimple(arWord);
              return termAr.includes(normArWord);
            });
            if (hasMatch) return true;
          }
        }
        
        return false;
      });
    });
  }, [enrichedClassifications, operationInput, selectedSpecialty]);

  const filteredContractorsList = useMemo(() => {
    if (!contractorInput) return contracts;
    const queryWords = contractorInput.toLowerCase().split(/\s+/).filter(Boolean);
    if (queryWords.length === 0) return contracts;
    
    return contracts.filter(item => {
      const termAr = normalizeTextSimple(item.contractorNameAr);
      const termEn = (item.contractorNameEn || '').toLowerCase();
      
      return queryWords.every(word => {
        const normWord = normalizeTextSimple(word);
        return termAr.includes(normWord) || termEn.includes(word);
      });
    });
  }, [contracts, contractorInput]);

  // Dynamically extract possible Room Grades based on selected Contractor or pricing standards
  const roomGradesList = useMemo(() => {
    // If contractor is selected, determine their specified price list and its room categories
    const normContractorQuery = normalizeText(contractorInput);
    const selectedContract = contracts.find(
      c => normalizeText(c.contractorNameAr) === normContractorQuery || 
           normalizeText(c.contractorNameEn) === normContractorQuery
    );

    if (selectedContract) {
      const { year } = parsePriceListConfig(selectedContract.priceListYear);
      const rateSheet = defaultYearlyRateSheets[year];
      if (rateSheet && rateSheet.accommodation) {
        return rateSheet.accommodation.map(a => ({
          ar: a.roomGradeAr,
          en: a.roomGradeEn
        }));
      }
    }

    // Default room grades list if nothing is selected yet
    return [
      { ar: "جناح رئيسي", en: "Suite" },
      { ar: "درجة أولى ممتاز", en: "First Class Premium" },
      { ar: "درجة أولى", en: "First Class" },
      { ar: "درجة ثانية", en: "Second Class" }
    ];
  }, [contracts, contractorInput]);

  // Generate list of unique vendors/companies for the dropdown filter
  const uniqueVendors = useMemo(() => {
    const vendors = orthoConsumables
      .map(item => item.vendor?.trim())
      .filter((v): v is string => !!v);
    return Array.from(new Set(vendors)).sort();
  }, [orthoConsumables]);

  // Filter Ortho / External Consumables for search suggestions dropdown
  const filteredExternalConsumables = useMemo(() => {
    let result = orthoConsumables;
    if (selectedVendorFilter) {
      result = result.filter(item => item.vendor?.trim() === selectedVendorFilter.trim());
    }
    if (!externalConsumablesSearch) return result;
    const query = normalizeTextSimple(externalConsumablesSearch);
    return result.filter(item => {
      const termAr = normalizeTextSimple(item.nameAr);
      const termEn = (item.nameEn || '').toLowerCase();
      return termAr.includes(query) || termEn.includes(externalConsumablesSearch.toLowerCase());
    });
  }, [orthoConsumables, externalConsumablesSearch, selectedVendorFilter]);

  // Set first room grade matching on contractor select as helper
  useEffect(() => {
    if (roomGradesList.length > 0) {
      // If roomGradeInput is currently empty or no longer valid, default it
      const currentExists = roomGradesList.some(
        r => r.ar === roomGradeInput || r.en === roomGradeInput
      );
      if (!currentExists) {
        setRoomGradeInput(lang === 'ar' ? roomGradesList[0].ar : roomGradesList[0].en);
      }
    }
  }, [roomGradesList, lang]);

  // Compute final pricing result
  const calculationResult = useMemo(() => {
    if (selectedOperations.length === 0 || !contractorInput || !roomGradeInput) {
      return { invoice: null, steps: [], error: undefined };
    }

    // Run calculatePricing for each selected operation to get individual invoice outcomes and audit steps
    const mappedResults = selectedOperations.map(op => {
      // Use direct operationNameAr or operationNameEn for high-fidelity exact match in calculatePricing
      const priceRes = calculatePricing(
        op.operationNameAr,
        contractorInput,
        roomGradeInput,
        accommodationDays,
        enrichedClassifications,
        contracts,
        priceLists,
        consumables
      );
      return { op, priceRes };
    });

    // Check if any has error
    const failedStep = mappedResults.find(r => r.priceRes.error);
    if (failedStep) {
      return { invoice: null, steps: failedStep.priceRes.steps, error: failedStep.priceRes.error };
    }

    // Now, let's sort descending by the baseline procedural cost (orFee + medicalTeamFee)
    // so we can apply 100% to the most expensive surgery and 50% to all smaller added ones
    const sortedMapped = [...mappedResults].sort((a, b) => {
      const costA = (a.priceRes.invoice?.orFee || 0) + (a.priceRes.invoice?.medicalTeamFee || 0);
      const costB = (b.priceRes.invoice?.orFee || 0) + (b.priceRes.invoice?.medicalTeamFee || 0);
      return costB - costA;
    });

    // Aggregate the invoices based on the multiple surgery rule
    const primaryInvoice = sortedMapped[0].priceRes.invoice!;
    const discountPercentage = primaryInvoice.discountPercentage;
    const accommodationFee = primaryInvoice.accommodationFee;

    let combinedOrFee = 0;
    let combinedSurgeonFee = 0;
    let combinedAnesthesiologistFee = 0;
    let combinedAssistantFee = 0;
    let combinedMedicalTeamFee = 0;
    let combinedConsumablesFee = 0;

    const multiSurgeryBreakdown: any[] = [];

    sortedMapped.forEach(({ op, priceRes }, idx) => {
      const inv = priceRes.invoice!;
      const multiplierFactor = idx === 0 ? 1.0 : 0.5;

      const opOr = Math.round(inv.orFee * multiplierFactor * 100) / 100;
      const opSurgeon = Math.round(inv.surgeonFee * multiplierFactor * 100) / 100;
      const opAnesthesia = Math.round(inv.anesthesiologistFee * multiplierFactor * 100) / 100;
      const opAssistant = Math.round(inv.assistantFee * multiplierFactor * 100) / 100;
      const opMedicalTeam = Math.round(inv.medicalTeamFee * multiplierFactor * 100) / 100;
      
      // Consumables are not part of the OR & medical team co-surgery discount
      const opConsumables = inv.consumablesFee;

      combinedOrFee += opOr;
      combinedSurgeonFee += opSurgeon;
      combinedAnesthesiologistFee += opAnesthesia;
      combinedAssistantFee += opAssistant;
      combinedMedicalTeamFee += opMedicalTeam;
      combinedConsumablesFee += opConsumables;

      multiSurgeryBreakdown.push({
        operationNameAr: op.operationNameAr,
        operationNameEn: op.operationNameEn || op.operationNameAr,
        rank: idx + 1,
        multiplier: multiplierFactor,
        originalOrFee: inv.orFee,
        appliedOrFee: opOr,
        originalMedicalTeamFee: inv.medicalTeamFee,
        appliedMedicalTeamFee: opMedicalTeam,
        originalSurgeonFee: inv.surgeonFee,
        appliedSurgeonFee: opSurgeon,
        originalAnesthesiaFee: inv.anesthesiologistFee,
        appliedAnesthesiaFee: opAnesthesia,
        originalAssistantFee: inv.assistantFee,
        appliedAssistantFee: opAssistant,
        consumablesFee: opConsumables
      });
    });

    // Recalculate combined gross, discount amount, taxes, and net totals
    // Exclude consumablesFee (medications and medical consumables) from any applied contractor discount percentage and 15% taxes/service fees
    const totalExternalConsumablesFee = selectedExternalConsumables.reduce((acc, curr) => {
      const qty = curr.quantity || 1;
      return acc + (Math.round(curr.price * 1.20) * qty);
    }, 0);

    const discountableBase = accommodationFee + combinedOrFee + combinedMedicalTeamFee;
    const discountAmount = Math.round(discountableBase * (discountPercentage / 100) * 100) / 100;
    
    // 15% taxes and service fees on all except medications and consumables (calculated post-discount)
    const taxServiceFee = Math.round((discountableBase - discountAmount) * 0.15 * 100) / 100;
    
    const grossTotal = discountableBase + combinedConsumablesFee + totalExternalConsumablesFee;
    const netTotal = Math.round((discountableBase - discountAmount + taxServiceFee + combinedConsumablesFee + totalExternalConsumablesFee) * 100) / 100;

    // Join classification groups & specialties using the sorted order
    const sortedOps = sortedMapped.map(m => m.op);
    const uniqueGroups = Array.from(new Set(sortedOps.map(op => op.classificationGroup)));
    const uniqueSpecialties = Array.from(new Set(sortedOps.map(op => op.specialty)));

    const classificationGroup = uniqueGroups.join(" + ");
    const specialty = uniqueSpecialties.join(" + ");

    // Combined operation names in order of descending cost
    const operationNameAr = sortedOps.map(op => op.operationNameAr).join(" + ");
    const operationNameEn = sortedOps.map(op => op.operationNameEn || op.operationNameAr).join(" + ");

    const invoice: ItemizedInvoice = {
      operationName: operationNameAr, // Arabic
      contractorName: primaryInvoice.contractorName,
      priceListYear: primaryInvoice.priceListYear,
      roomGrade: primaryInvoice.roomGrade,
      classificationGroup,
      specialty,
      
      accommodationFee,
      orFee: combinedOrFee,
      
      surgeonFee: combinedSurgeonFee,
      anesthesiologistFee: combinedAnesthesiologistFee,
      assistantFee: combinedAssistantFee,
      medicalTeamFee: combinedMedicalTeamFee,
      
      consumablesFee: combinedConsumablesFee,
      externalConsumableFee: totalExternalConsumablesFee,
      
      grossTotal,
      discountPercentage,
      discountAmount,
      taxServiceFee,
      netTotal
    };

    // Combine steps: To keep visual logs, we can merge or stack steps.
    const combinedSteps: WorkflowStepResult[] = [];
    
    sortedMapped.forEach(({ op, priceRes }, idx) => {
      const opName = op.operationNameAr;
      const opNameEn = op.operationNameEn || opName;
      priceRes.steps.forEach(step => {
        if (step.step === 1 || step.step === 4) {
          // Label with operation name to distinguish
          combinedSteps.push({
            ...step,
            titleAr: `${step.titleAr} (${opName})`,
            titleEn: `${step.titleEn} (${opNameEn})`,
          });
        } else if (idx === 0 && step.step !== 5) {
          // Add global contractor rate sheet steps only once from the primary surgery
          combinedSteps.push(step);
        }
      });
    });

    // Add step 3.5 if multiple surgeries are selected
    if (sortedMapped.length > 1) {
      combinedSteps.push({
        step: 3.5,
        titleAr: "احتساب خصومات العمليات المشتركة (100% / 50%)",
        titleEn: "Multiple Operations Scaled Discount (100% / 50%)",
        success: true,
        messageAr: `تم تفعيل قانون العمليات المتعددة: العملية الأعلى تكلفة "${sortedOps[0].operationNameAr}" تحتسب بالكامل بنسبة 100%. أما العمليات الإضافية فتحتسب أتعاب جراحيها وتخديرها ومساعديها ورسم فتح العمليات الخاص بها بنسبة 50%. الأدوية والمستلزمات تحتسب بنسبة 100% بالكامل لدقتها المادية.`,
        messageEn: `Applied multiple surgical operations rule: The most expensive surgery "${sortedOps[0].operationNameEn || sortedOps[0].operationNameAr}" is valued at 100%. Any additional surgeries are discounted to 50% for OR opening fees, surgeon fees, anesthesia fees, and surgical assistant fees. Medications & clinical consumables remain at 100%.`,
        details: {
          breakdown: multiSurgeryBreakdown
        }
      });
    }

    // Add Ortho/External Consumables step if chosen
    if (selectedExternalConsumables.length > 0) {
      const totalQty = selectedExternalConsumables.reduce((acc, c) => acc + (c.quantity || 1), 0);
      combinedSteps.push({
        step: 4.5,
        titleAr: "احتساب وتطبيق تسعير المستلزمات الخارجية (+20%)",
        titleEn: "External Ortho Consumables Pricing (+20% markup)",
        success: true,
        messageAr: `تم اختيار عدد ${totalQty} مستلزم عظام خارجي من اللائحة وتطبيق هامش ربح 20% عليها. إجمالي سعر المستلزمات الخارجية: ${totalExternalConsumablesFee.toLocaleString()} ج.م`,
        messageEn: `Calculated and aggregated ${totalQty} external consumables with a 20% profit margin as requested. Total External Consumable(S) price: ${totalExternalConsumablesFee.toLocaleString()} EGP`,
        details: {
          items: selectedExternalConsumables.map(c => ({
            nameAr: c.nameAr,
            nameEn: c.nameEn,
            basePrice: c.price,
            appliedPrice: Math.round(c.price * 1.20),
            quantity: c.quantity || 1,
            totalPrice: Math.round(c.price * 1.20) * (c.quantity || 1)
          })),
          totalExternalConsumablesFee
        }
      });
    }

    // Push the aggregated Step 5 at the end
    combinedSteps.push({
      step: 5,
      titleAr: "الضرائب ورسوم الخدمة المشتركة (15%)",
      titleEn: "Combined Taxes & Service Fees (15%)",
      success: true,
      messageAr: `تم تطبيق 15% ضرائب ورسوم خدمة على جميع البنود المشتركة (باستثناء الأدوية والمستلزمات والمستلزمات الخارجية): + ${taxServiceFee} ج.م`,
      messageEn: `Applied 15% taxes and service fees on all combined service items (excluding medications, clinical consumables, and external consumables): + ${taxServiceFee} EGP`,
      details: {
        taxServiceFee,
        taxRate: 0.15,
        taxableBase: discountableBase - discountAmount
      }
    });

    // Ensure steps are sorted nicely by step code
    combinedSteps.sort((a, b) => a.step - b.step);

    return {
      invoice,
      steps: combinedSteps,
      error: undefined
    };
  }, [
    selectedOperations, 
    contractorInput, 
    roomGradeInput, 
    accommodationDays, 
    enrichedClassifications, 
    contracts, 
    priceLists, 
    consumables,
    selectedExternalConsumables
  ]);

  // Markdown output formulation based STRICTLY on required template
  const formattedMarkdownInvoice = useMemo(() => {
    if (!calculationResult.invoice) return '';
    const inv = calculationResult.invoice;
    
    // To respect both bilingual outputs, map actual names
    const opDisplay = selectedOperations.map(op => `${op.operationNameAr} / ${op.operationNameEn || op.operationNameAr}`).join(" + ");

    const contItem = contracts.find(c => c.contractorNameEn === inv.contractorName || c.contractorNameAr === inv.contractorName);
    const contDisplay = contItem 
      ? `${contItem.contractorNameAr} / ${contItem.contractorNameEn}` 
      : inv.contractorName;

    // Accommodation label
    const roomGradeDisplay = inv.roomGrade;

    let externalConsLine = '';
    if (inv.externalConsumableFee && inv.externalConsumableFee > 0) {
      externalConsLine = `\n* **External Consumable(S) Price:** ${inv.externalConsumableFee.toLocaleString()} EGP *(Including +20% markup / شامل زيادة 20% المستلزمات الخارجية)*`;
      if (selectedExternalConsumables.length > 0) {
        selectedExternalConsumables.forEach(item => {
          const itemPrice = Math.round(item.price * 1.20);
          const vendorStr = item.vendor ? ` [${item.vendor}]` : '';
          externalConsLine += `\n  * ${item.nameAr} / ${item.nameEn}${vendorStr}: ${itemPrice.toLocaleString()} EGP`;
        });
      }
    }

    return `### Operation Pricing Estimate

**Patient & Request Details:**
* **Operation:** ${opDisplay}
* **Contractor:** ${contDisplay}
* **Price List Applied:** ${inv.priceListYear}
* **Room Grade:** ${roomGradeDisplay} (Stay: ${accommodationDays} Day(s))

**1. Operation Details:**
* **Classification:** ${inv.classificationGroup}
* **Specialty:** ${inv.specialty}

**2. Itemized Costs:**
* **Accommodation:** ${inv.accommodationFee.toLocaleString()} EGP
* **Operation Room:** ${inv.orFee.toLocaleString()} EGP
* **Medical Team Fees:** ${inv.medicalTeamFee.toLocaleString()} EGP (Surgeon: ${inv.surgeonFee.toLocaleString()}, Anesthesia: ${inv.anesthesiologistFee.toLocaleString()}, Assistant: ${inv.assistantFee.toLocaleString()})
* **Avg. Consumables & Drugs:** ${inv.consumablesFee.toLocaleString()} EGP${externalConsLine}

**3. Financial Summary:**
* **Gross Total:** ${inv.grossTotal.toLocaleString()} EGP
* **Contractor Discount:** ${inv.discountPercentage}% (- ${inv.discountAmount.toLocaleString()} EGP) *(Excluding Medications & Consumables / غير شامل الأدوية والمستلزمات)*
* **Taxes & Service Fees:** 15% (+ ${inv.taxServiceFee.toLocaleString()} EGP) *(Excluding Medications & Consumables / غير شامل الأدوية والمستلزمات)*
* **Net Total Due:** **${inv.netTotal.toLocaleString()} EGP**`;
  }, [calculationResult, accommodationDays, selectedOperations, contracts]);

  const copyMarkdownToClipboard = () => {
    navigator.clipboard.writeText(formattedMarkdownInvoice);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 3000);
  };

  const triggerPrint = () => {
    window.print();
  };

  // Click outside to close dropdown suggestions
  const opDropRef = useRef<HTMLDivElement>(null);
  const contractorDropRef = useRef<HTMLDivElement>(null);
  const externalDropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (opDropRef.current && !opDropRef.current.contains(event.target as Node)) {
        setOpFocused(false);
      }
      if (contractorDropRef.current && !contractorDropRef.current.contains(event.target as Node)) {
        setContractorFocused(false);
      }
      if (externalDropRef.current && !externalDropRef.current.contains(event.target as Node)) {
        setExternalFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Admin File Drop/Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, targetDatasetId: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        let parsedData: any[] = [];

        if (file.name.endsWith('.json')) {
          const rawJson = JSON.parse(text);
          if (targetDatasetId === 4) {
            parsedData = rawJson.map((item: any, i: number) => ({
              id: item.id || `ortho-uploaded-${i}`,
              nameAr: item.nameAr || item["اسم المستلزم"] || item["Name Ar"] || "",
              nameEn: item.nameEn || item["Consumable Name"] || item["Name En"] || "",
              price: Number(item.price || item["السعر"] || item["Price"] || 0)
            }));
          } else {
            parsedData = rawJson;
          }
        } else if (file.name.endsWith('.csv')) {
          const rawParsed = parseCSV(text);
          // Convert string values to appropriate schema types
          if (targetDatasetId === 0) {
            parsedData = rawParsed.map((item, i) => ({
              id: item.id || `op-uploaded-${i}`,
              operationNameAr: item.operationNameAr || item["اسم العملية"] || "",
              operationNameEn: item.operationNameEn || item["English Name"] || "",
              classificationGroup: item.classificationGroup || item["التصنيف"] || "Major",
              specialty: item.specialty || item["التخصص"] || "General Surgery"
            }));
          } else if (targetDatasetId === 1) {
            parsedData = rawParsed.map((item, i) => ({
              id: item.id || `contract-uploaded-${i}`,
              contractorNameAr: item.contractorNameAr || item["اسم الشركة"] || "",
              contractorNameEn: item.contractorNameEn || item["Contractor Name"] || "",
              priceListYear: item.priceListYear || item["قائمة الأسعار"] || "",
              discountPercentage: Number(item.discountPercentage || item["نسبة الخصم"] || 0)
            }));
          } else if (targetDatasetId === 2) {
            // PriceList complex structure parsing from json is preferred over CSV.
            // But if it's CSV we can handle a flat tabular rate sheet:
            parsedData = JSON.parse(text); // Force JSON for nested financials
          } else if (targetDatasetId === 3) {
            parsedData = rawParsed.map((item, i) => ({
              id: item.id || `con-uploaded-${i}`,
              operationNameAr: item.operationNameAr || item["اسم العملية"] || "",
              operationNameEn: item.operationNameEn || item["Operation Name"] || "",
              averageCost: Number(item.averageCost || item["متوسط التكلفة"] || 0)
            }));
          } else if (targetDatasetId === 4) {
            parsedData = rawParsed.map((item, i) => ({
              id: item.id || `ortho-uploaded-${i}`,
              nameAr: item.nameAr || item["اسم المستلزم"] || item["اسم المستلزم الخارجي"] || item["Name Ar"] || item["arabic"] || "",
              nameEn: item.nameEn || item["Consumable Name"] || item["External Consumable"] || item["Name En"] || item["english"] || "",
              price: Number(item.price || item["السعر"] || item["Price"] || item["cost"] || item["السعر الخارجي"] || 0)
            }));
          }
        }

        // Apply state updates based on table index
        if (targetDatasetId === 0) setClassifications(parsedData);
        if (targetDatasetId === 1) setContracts(parsedData);
        if (targetDatasetId === 2) setPriceLists(parsedData);
        if (targetDatasetId === 3) setConsumables(parsedData);
        if (targetDatasetId === 4) setOrthoConsumables(parsedData);

        alert(t[lang].importSuccess);
      } catch (err) {
        console.error(err);
        alert(t[lang].importError);
      }
    };
    reader.readAsText(file);
  };

  // Export dataset handler
  const handleDatasetExport = (datasetId: number, format: 'csv' | 'json') => {
    let content = '';
    let fileName = '';
    const mime = format === 'json' ? 'application/json' : 'text/csv;charset=utf-8;';

    if (datasetId === 0) {
      content = format === 'json' ? JSON.stringify(classifications, null, 2) : arrayToCSV(classifications);
      fileName = `operation_classifications.${format}`;
    } else if (datasetId === 1) {
      content = format === 'json' ? JSON.stringify(contracts, null, 2) : arrayToCSV(contracts);
      fileName = `contracts_and_discounts.${format}`;
    } else if (datasetId === 2) {
      if (format === 'csv') {
        // Flatten price list fees to download as tabular CSV list
        const flatList: any[] = [];
        priceLists.forEach(pl => {
          pl.proceduralFees.forEach(pf => {
            flatList.push({
              priceListName: pl.priceListName,
              classificationGroup: pf.classificationGroup,
              specialty: pf.specialty,
              orBaseFee: pf.orBaseFee,
              surgeonFee: pf.surgeonFee
            });
          });
        });
        content = arrayToCSV(flatList);
        fileName = `accounts_procedural_fees.csv`;
      } else {
        content = JSON.stringify(priceLists, null, 2);
        fileName = `financials_accounts_schema.json`;
      }
    } else if (datasetId === 3) {
      content = format === 'json' ? JSON.stringify(consumables, null, 2) : arrayToCSV(consumables);
      fileName = `average_consumables.${format}`;
    } else if (datasetId === 4) {
      content = format === 'json' ? JSON.stringify(orthoConsumables, null, 2) : arrayToCSV(orthoConsumables);
      fileName = `ortho_consumables.${format}`;
    }

    downloadFile(content, fileName, mime);
  };

  // Double click cell editing handler
  const handleStartEdit = (tableId: number, rowId: string, columnName: string, currentValue: any, nestedIdx?: number, nestedSubIdx?: number) => {
    setEditingCell({
      tableId,
      rowId,
      columnName,
      value: String(currentValue),
      nestedIndex: nestedIdx,
      nestedSubIndex: nestedSubIdx
    });
  };

  // Save inline cell changes
  const saveCellEdit = () => {
    if (!editingCell) return;
    const { tableId, rowId, columnName, value, nestedIndex, nestedSubIndex } = editingCell;

    if (tableId === 0) {
      setClassifications(prev => prev.map(item => {
        if (item.id === rowId) {
          return { ...item, [columnName]: value };
        }
        return item;
      }));
    } else if (tableId === 1) {
      setContracts(prev => prev.map(item => {
        if (item.id === rowId) {
          return { 
            ...item, 
            [columnName]: columnName === 'discountPercentage' ? Number(value) : value 
          };
        }
        return item;
      }));
    } else if (tableId === 2) {
      setPriceLists(prev => prev.map((pl, plIdx) => {
        if (plIdx === nestedIndex) {
          if (columnName === 'priceListName') {
            return { ...pl, priceListName: value };
          }
          if (columnName.startsWith('room_')) {
            const index = nestedSubIndex!;
            const key = columnName.replace('room_', '') as keyof AccommodationRates;
            const updatedAccommodation = [...pl.accommodation];
            updatedAccommodation[index] = {
              ...updatedAccommodation[index],
              [key]: key === 'dailyRate' ? Number(value) : value
            };
            return { ...pl, accommodation: updatedAccommodation };
          }
          if (columnName.startsWith('proc_')) {
            const index = nestedSubIndex!;
            const key = columnName.replace('proc_', '') as keyof FeeRates;
            const updatedProcedural = [...pl.proceduralFees];
            updatedProcedural[index] = {
              ...updatedProcedural[index],
              [key]: (key === 'orBaseFee' || key === 'surgeonFee') ? Number(value) : value
            };
            return { ...pl, proceduralFees: updatedProcedural };
          }
        }
        return pl;
      }));
    } else if (tableId === 3) {
      setConsumables(prev => prev.map(item => {
        if (item.id === rowId) {
          return { 
            ...item, 
            [columnName]: columnName === 'averageCost' ? Number(value) : value 
          };
        }
        return item;
      }));
    } else if (tableId === 4) {
      setOrthoConsumables(prev => prev.map(item => {
        if (item.id === rowId) {
          return { 
            ...item, 
            [columnName]: columnName === 'price' ? Number(value) : value 
          };
        }
        return item;
      }));
    }

    setEditingCell(null);
  };

  // Delete Row Handler
  const handleDeleteRow = (tableId: number, rowId: string, listIndex?: number, subIndex?: number) => {
    if (!window.confirm(lang === 'ar' ? "هل تريد التثبت وحذف هذا السجل؟" : "Are you sure you want to delete this row?")) return;
    
    if (tableId === 0) {
      setClassifications(prev => prev.filter(item => item.id !== rowId));
    } else if (tableId === 1) {
      setContracts(prev => prev.filter(item => item.id !== rowId));
    } else if (tableId === 2) {
      setPriceLists(prev => prev.map((pl, idx) => {
        if (idx === listIndex) {
          if (subIndex !== undefined) {
            const updated = [...pl.proceduralFees];
            updated.splice(subIndex, 1);
            return { ...pl, proceduralFees: updated };
          }
        }
        return pl;
      }).filter(pl => pl.proceduralFees.length > 0 || pl.accommodation.length > 0));
    } else if (tableId === 3) {
      setConsumables(prev => prev.filter(item => item.id !== rowId));
    } else if (tableId === 4) {
      setOrthoConsumables(prev => prev.filter(item => item.id !== rowId));
    }
  };

  // Open Modal to Add Record
  const openNewRecordModal = () => {
    // Scaffold state attributes depending on current active database table
    let blueprint: Record<string, string> = {};
    if (activeDatasetTab === 0) {
      blueprint = { operationNameAr: '', operationNameEn: '', classificationGroup: 'Major', specialty: 'General Surgery' };
    } else if (activeDatasetTab === 1) {
      blueprint = { contractorNameAr: '', contractorNameEn: '', priceListYear: 'PriceList Insured 2025', discountPercentage: '10' };
    } else if (activeDatasetTab === 2) {
      blueprint = { priceListName: 'PriceList Insured 2025', classificationGroup: 'Major', specialty: 'General Surgery', orBaseFee: '5000', surgeonFee: '10000' };
    } else if (activeDatasetTab === 3) {
      blueprint = { operationNameAr: '', operationNameEn: '', averageCost: '3000' };
    } else if (activeDatasetTab === 4) {
      blueprint = { nameAr: '', nameEn: '', price: '2000' };
    }
    setNewRecordForm(blueprint);
    setShowAddModal(true);
  };

  // Save new record
  const saveNewRecord = () => {
    const randomId = `rec-${Date.now()}`;
    if (activeDatasetTab === 0) {
      const newEntry: OperationClassification = {
        id: randomId,
        operationNameAr: newRecordForm.operationNameAr,
        operationNameEn: newRecordForm.operationNameEn,
        classificationGroup: newRecordForm.classificationGroup,
        specialty: newRecordForm.specialty
      };
      setClassifications(prev => [...prev, newEntry]);
    } else if (activeDatasetTab === 1) {
      const newEntry: ContractDiscount = {
        id: randomId,
        contractorNameAr: newRecordForm.contractorNameAr,
        contractorNameEn: newRecordForm.contractorNameEn,
        priceListYear: newRecordForm.priceListYear,
        discountPercentage: Number(newRecordForm.discountPercentage || 0)
      };
      setContracts(prev => [...prev, newEntry]);
    } else if (activeDatasetTab === 2) {
      // Find or create correct priceList
      const plName = newRecordForm.priceListName;
      const existingPl = priceLists.find(pl => pl.priceListName === plName);

      const feeEntry: FeeRates = {
        classificationGroup: newRecordForm.classificationGroup,
        specialty: newRecordForm.specialty,
        orBaseFee: Number(newRecordForm.orBaseFee || 0),
        surgeonFee: Number(newRecordForm.surgeonFee || 0)
      };

      if (existingPl) {
        setPriceLists(prev => prev.map(pl => {
          if (pl.priceListName === plName) {
            return {
              ...pl,
              proceduralFees: [...pl.proceduralFees, feeEntry]
            };
          }
          return pl;
        }));
      } else {
        const newPl: PriceListFees = {
          priceListName: plName,
          accommodation: [
            { roomGradeAr: "جناح رئيسي", roomGradeEn: "Suite", dailyRate: 4000 },
            { roomGradeAr: "درجة أولى ممتاز", roomGradeEn: "First Class Premium", dailyRate: 2500 },
            { roomGradeAr: "درجة أولى", roomGradeEn: "First Class", dailyRate: 1800 },
            { roomGradeAr: "درجة ثانية", roomGradeEn: "Second Class", dailyRate: 1100 }
          ],
          proceduralFees: [feeEntry]
        };
        setPriceLists(prev => [...prev, newPl]);
      }
    } else if (activeDatasetTab === 3) {
      const newEntry: AverageConsumables = {
        id: randomId,
        operationNameAr: newRecordForm.operationNameAr,
        operationNameEn: newRecordForm.operationNameEn,
        averageCost: Number(newRecordForm.averageCost || 0)
      };
      setConsumables(prev => [...prev, newEntry]);
    } else if (activeDatasetTab === 4) {
      const newEntry: OrthoConsumable = {
        id: randomId,
        nameAr: newRecordForm.nameAr,
        nameEn: newRecordForm.nameEn,
        price: Number(newRecordForm.price || 0),
        vendor: newRecordForm.vendor
      };
      setOrthoConsumables(prev => [...prev, newEntry]);
    }

    setShowAddModal(false);
  };

  return (
    <div 
      className="min-h-screen bg-slate-50 text-slate-900 selection:bg-teal-500/20"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Upper Navigation and Header Banner */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 print:hidden shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-teal-600 rounded-xl text-white shadow-md shadow-teal-600/10 flex items-center justify-center">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                {t[lang].appTitle}
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">v1.2</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 font-light">
                {t[lang].appSubTitle}
              </p>
            </div>
          </div>

          {/* Action Flags & Switches */}
          <div className="flex items-center gap-2">
            
            {/* Factory Reset */}
            <button
              onClick={handleFactoryReset}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title={t[lang].resetDbBtn}
              id="btn-factory-reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Active System Verified Status */}
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-100">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
              <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full absolute"></span>
              <span className="font-mono">{t[lang].systemReady}</span>
            </div>
          </div>

        </div>
      </header>

      {/* Primary Sub-Navigation Tabs */}
      <div className="bg-slate-100 border-b border-slate-200 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-4 space-x-reverse py-3">
            <button
              onClick={() => setActiveTab('estimator')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                activeTab === 'estimator' 
                  ? 'bg-white text-teal-700 shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
              id="tab-btn-estimator"
            >
              <DollarSign className="w-4.5 h-4.5" />
              <span>{t[lang].estimatorTab}</span>
            </button>
            <button
              onClick={() => setActiveTab('datasets')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                activeTab === 'datasets' 
                  ? 'bg-white text-teal-700 shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
              id="tab-btn-datasets"
            >
              <Database className="w-4.5 h-4.5" />
              <span>{t[lang].databaseTab}</span>
              <span className="text-xs bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded-full border border-teal-100">4</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* 1. ESTIMATOR VIEW */}
        {activeTab === 'estimator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Input Inquiry Parameters Card (Left Side) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6 print:hidden">
              
              <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 bg-teal-600 rounded-full"></div>
                  <h2 className="text-base font-bold text-slate-800">
                    {lang === 'ar' ? 'معاملات الحساب المدخلة' : 'Calculation Parameters'}
                  </h2>
                </div>
                <button 
                  onClick={handleClearInputs}
                  className="text-xs text-slate-400 hover:text-slate-600 hover:underline transition-colors focus:outline-none"
                  id="btn-clear-form"
                >
                  {t[lang].resetBtn}
                </button>
              </div>

              {/* Specialty choosing Dropdown (Takhassos) */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
                  <span>{lang === 'ar' ? 'التخصص الطبي' : 'Medical Specialty'}</span>
                  {selectedSpecialty && (
                    <button
                      type="button"
                      onClick={() => setSelectedSpecialty('')}
                      className="text-xs text-teal-600 hover:text-teal-800 font-semibold focus:outline-none"
                    >
                      {lang === 'ar' ? 'عرض الكل' : 'Clear Filter'}
                    </button>
                  )}
                </label>
                <div className="relative font-medium">
                  <select
                    value={selectedSpecialty}
                    onChange={(e) => {
                      setSelectedSpecialty(e.target.value);
                      setOperationInput('');
                      setOpFocused(true);
                    }}
                    className={`w-full ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'} py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white focus:ring-1 focus:ring-teal-500 rounded-xl text-sm transition-all duration-200 focus:outline-none font-semibold text-slate-700 cursor-pointer appearance-none`}
                  >
                    <option value="">
                      {lang === 'ar' ? '🏥 جميع التخصصات الطبية' : '🏥 All Specialties'}
                    </option>
                    {specialtiesList.map(spec => {
                      const localized = specialtyTranslations[spec] || { ar: spec, en: spec };
                      const displayName = lang === 'ar' 
                        ? `${localized.ar} (${localized.en})` 
                        : `${localized.en} (${localized.ar})`;
                      return (
                        <option key={spec} value={spec}>
                          {displayName}
                        </option>
                      );
                    })}
                  </select>
                  <div className={`absolute inset-y-0 ${lang === 'ar' ? 'right-3' : 'left-3'} flex items-center pointer-events-none text-slate-400`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* A. Search Operation Parameter */}
              <div className="relative space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
                  <span>{t[lang].operationName}</span>
                  <span className="text-xs text-slate-400 font-light font-mono">Step 1 & 4 Matrix</span>
                </label>
                
                {/* Visual List of Selected Operations with instant deletion badge buttons */}
                {selectedOperations.length > 0 && (
                  <div className="space-y-1.5 p-3.5 bg-slate-50 border border-slate-250/50 rounded-xl">
                    <div className="flex justify-between items-center text-xs text-slate-500 font-bold mb-1">
                      <span>{lang === 'ar' ? '📖 العمليات المختارة:' : '📖 Selected Operations:'}</span>
                      <button 
                        type="button" 
                        onClick={() => setSelectedOperations([])}
                        className="text-[10px] text-red-500 hover:text-red-700 font-semibold focus:outline-none cursor-pointer"
                      >
                        {lang === 'ar' ? 'إزالة الكل' : 'Clear All'}
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {selectedOperations.map(op => (
                        <div key={op.id} className="flex items-center justify-between text-xs p-2.5 bg-white border border-slate-200 rounded-xl shadow-sm transition-all hover:border-slate-300">
                          <div className={`flex flex-col gap-0.5 ${lang === 'ar' ? 'text-right' : 'text-left'} overflow-hidden pr-2 pl-2`}>
                            <span className="font-semibold text-slate-800 truncate">
                              {op.operationNameAr}
                            </span>
                            <span className="text-[10px] text-slate-400 font-sans truncate">
                              {op.operationNameEn || op.specialty}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedOperations(prev => prev.filter(p => p.id !== op.id))}
                            className="p-1 px-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0 focus:outline-none cursor-pointer"
                            title={lang === 'ar' ? 'حذف من الفاتورة' : 'Remove from Estimate'}
                          >
                            <Trash2 className="w-4 h-4 text-rose-500 hover:text-rose-700" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="relative" ref={opDropRef}>
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={operationInput}
                    onChange={(e) => {
                      setOperationInput(e.target.value);
                      setOpFocused(true);
                    }}
                    onFocus={() => setOpFocused(true)}
                    placeholder={t[lang].placeholderOp}
                    className="w-full pr-10 pl-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white focus:ring-1 focus:ring-teal-500 rounded-xl text-sm transition-all text-right duration-200 focus:outline-none"
                    id="input-operation"
                  />
                  {/* Interactive Chevron Down to trigger dropdown menu display */}
                  <button
                    type="button"
                    onClick={() => setOpFocused(prev => !prev)}
                    className="absolute inset-y-0 left-3 flex items-center px-2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    id="btn-toggle-op-dropdown"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${opFocused ? 'rotate-180' : ''}`} />
                  </button>

                  {opFocused && filteredOperationsList.length > 0 && (
                    <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100">
                      {filteredOperationsList.slice(0, 50).map(op => (
                        <button
                          key={op.id}
                          type="button"
                          onClick={() => {
                            setSelectedOperations(prev => {
                              if (prev.some(p => p.id === op.id)) return prev;
                              return [...prev, op];
                            });
                            setOperationInput('');
                            setOpFocused(false);
                          }}
                          className={`w-full px-4 py-2.5 ${lang === 'ar' ? 'text-right' : 'text-left'} hover:bg-slate-50 transition-colors flex flex-col gap-0.5 focus:outline-none cursor-pointer`}
                        >
                          <span className="text-sm font-semibold text-slate-800">
                            {op.operationNameAr}
                          </span>
                          <span className="text-xs text-slate-400 font-sans">
                            {op.operationNameEn || op.specialty}
                          </span>
                        </button>
                      ))}
                      {filteredOperationsList.length > 50 && (
                        <div className="p-2 text-center text-[11px] text-slate-400 bg-slate-50 border-t sticky bottom-0">
                          {lang === 'ar'
                            ? `يتم عرض أول 50 سجلاً من أصل ${filteredOperationsList.length}. اكتب للبحث بدقة...`
                            : `Showing first 50 of ${filteredOperationsList.length} results. Type to filter...`}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-400">{t[lang].operationDesc}</p>
              </div>

              {/* B. Search Contractor Parameter */}
              <div className="relative space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
                  <span>{t[lang].contractorName}</span>
                  <span className="text-xs text-slate-400 font-light font-mono">Step 2 Discount</span>
                </label>

                <div className="relative" ref={contractorDropRef}>
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={contractorInput}
                    onChange={(e) => {
                      setContractorInput(e.target.value);
                      setContractorFocused(true);
                    }}
                    onFocus={() => setContractorFocused(true)}
                    placeholder={t[lang].placeholderContractor}
                    className="w-full pr-10 pl-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white focus:ring-1 focus:ring-teal-500 rounded-xl text-sm transition-all text-right duration-200 focus:outline-none"
                    id="input-contractor"
                  />
                  {/* Interactive Chevron Down to trigger dropdown menu display */}
                  <button
                    type="button"
                    onClick={() => setContractorFocused(prev => !prev)}
                    className="absolute inset-y-0 left-3 flex items-center px-2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    id="btn-toggle-contractor-dropdown"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${contractorFocused ? 'rotate-180' : ''}`} />
                  </button>

                  {contractorFocused && filteredContractorsList.length > 0 && (
                    <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100">
                      {filteredContractorsList.slice(0, 50).map(c => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setContractorInput(lang === 'ar' ? c.contractorNameAr : c.contractorNameEn);
                            setContractorFocused(false);
                          }}
                          className="w-full px-4 py-2.5 text-right hover:bg-slate-50 transition-colors flex flex-col gap-0.5 focus:outline-none cursor-pointer"
                        >
                          <span className="text-sm font-semibold text-slate-800">
                            {c.contractorNameAr}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">
                            {c.contractorNameEn} (List: {c.priceListYear})
                          </span>
                        </button>
                      ))}
                      {filteredContractorsList.length > 50 && (
                        <div className="p-2 text-center text-[11px] text-slate-400 bg-slate-50 border-t sticky bottom-0">
                          {lang === 'ar'
                            ? `يتم عرض أول 50 جهة من أصل ${filteredContractorsList.length}. اكتب لتصفية القائمة...`
                            : `Showing first 50 of ${filteredContractorsList.length} contractors. Type to filter...`}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-400">{t[lang].contractorDesc}</p>
              </div>

              {/* C. Room Grade Parameter */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
                  <span>{t[lang].roomGrade}</span>
                  <span className="text-xs text-slate-400 font-light font-mono">Step 3 Room Cost</span>
                </label>
                <div className="relative">
                  <select
                    value={roomGradeInput}
                    onChange={(e) => setRoomGradeInput(e.target.value)}
                    className="w-full pr-3 pl-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white focus:ring-1 focus:ring-teal-500 rounded-xl text-sm transition-all text-right focus:outline-none appearance-none cursor-pointer font-medium text-slate-800"
                    id="select-room-grade"
                  >
                    <option value="">-- {lang === 'ar' ? 'حدد درجة الإقامة من اللائحة' : 'Select Room Grade'} --</option>
                    {roomGradesList.map((grade, index) => (
                      <option key={index} value={lang === 'ar' ? grade.ar : grade.en}>
                        {lang === 'ar' ? grade.ar : grade.en}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-xs text-slate-400">{t[lang].roomGradeDesc}</p>
              </div>

              {/* D. Accommodation Duration staying (Days) */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
                  <span>{t[lang].accommodationDays}</span>
                  <span className="text-xs text-slate-400 font-light font-mono">Multiply Rate</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="1"
                    max="14"
                    value={accommodationDays}
                    onChange={(e) => setAccommodationDays(Number(e.target.value))}
                    className="flex-grow accent-teal-600 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                    id="slider-room-days"
                  />
                  <div className="w-16 px-2.5 py-1.5 bg-slate-100 text-slate-800 text-sm font-bold rounded-lg text-center border border-slate-200">
                    {accommodationDays} {lang === 'ar' ? 'أيام' : 'Days'}
                  </div>
                </div>
                <p className="text-xs text-slate-400">{t[lang].totalAccommodationDays}</p>
              </div>

              {/* E. External Consumables (مستلزمات خارجية) */}
              <div className="md:col-span-2 border-t pt-4 mt-2 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                    <span>{t[lang].externalConsumablesLabel} (مستلزمات خارجية)</span>
                  </label>
                  <span className="text-xs text-slate-400 font-light font-mono">Markup +20% Applied</span>
                </div>

                <div className="relative" ref={externalDropRef}>
                  <div className="flex flex-col sm:flex-row gap-2.5 mb-2">
                    {/* Active filter display & dropdown */}
                    <div className="relative w-full sm:w-2/5">
                      <select
                        value={selectedVendorFilter}
                        onChange={(e) => {
                          setSelectedVendorFilter(e.target.value);
                          setExternalFocused(true);
                        }}
                        className="w-full pl-8 pr-3 py-2.5 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 focus:border-rose-500 focus:bg-white focus:ring-1 focus:ring-rose-500 rounded-xl text-xs font-semibold text-slate-700 transition-all text-right focus:outline-none appearance-none cursor-pointer"
                      >
                        <option value="">{lang === 'ar' ? '🔍 جميع الشركات' : '🔍 All Companies'}</option>
                        {uniqueVendors.map((vendor, idx) => (
                          <option key={idx} value={vendor}>
                            {vendor}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 left-2.5 flex items-center pointer-events-none text-slate-400">
                        <ChevronDown className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Consumable text search input */}
                    <div className="relative w-full sm:w-3/5">
                      <input
                        type="text"
                        value={externalConsumablesSearch}
                        onChange={(e) => {
                          setExternalConsumablesSearch(e.target.value);
                          setExternalFocused(true);
                        }}
                        onFocus={() => setExternalFocused(true)}
                        placeholder={t[lang].externalConsumablesPlaceholder}
                        className="w-full pr-4 pl-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-rose-500 focus:bg-white focus:ring-1 focus:ring-rose-500 rounded-xl text-sm transition-all text-right focus:outline-none placeholder:text-slate-400 text-slate-800"
                      />
                      {externalConsumablesSearch && (
                        <button
                          type="button"
                          onClick={() => setExternalConsumablesSearch('')}
                          className="absolute inset-y-0 left-10 flex items-center px-1 text-slate-400 hover:text-slate-600 font-bold"
                        >
                          ×
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExternalFocused(prev => !prev)}
                        className="absolute inset-y-0 left-3 flex items-center px-2 text-slate-400 hover:text-rose-600 focus:outline-none"
                      >
                        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${externalFocused ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {externalFocused && filteredExternalConsumables.length > 0 && (
                    <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100">
                      {filteredExternalConsumables.slice(0, 50).map(c => {
                        const priceWithMarkup = Math.round(c.price * 1.20);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              // Avoid double adding OR increment if clicked again
                              if (!selectedExternalConsumables.some(item => item.id === c.id)) {
                                setSelectedExternalConsumables(prev => [...prev, { ...c, quantity: 1 }]);
                              } else {
                                setSelectedExternalConsumables(prev =>
                                  prev.map(item => item.id === c.id ? { ...item, quantity: (item.quantity || 1) + 1 } : item)
                                );
                              }
                              setExternalConsumablesSearch('');
                              setExternalFocused(false);
                            }}
                            className="w-full px-4 py-2.5 hover:bg-slate-50 transition-colors flex items-center justify-between focus:outline-none cursor-pointer text-right"
                          >
                            <div className="flex flex-col text-right">
                              <span className="text-sm font-semibold text-slate-800">
                                {c.nameAr}
                              </span>
                              <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400 font-mono">
                                <span>{c.nameEn}</span>
                                {c.vendor && (
                                  <span className="px-1.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded text-[10px] font-sans font-medium">
                                    {c.vendor}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-left font-mono font-bold flex flex-col items-end">
                              <span className="text-rose-600 text-[11px]">{lang === 'ar' ? 'سعر البيع (+20٪)' : 'Sale (+20%)'}</span>
                              <span className="text-teal-600 text-xs">{priceWithMarkup.toLocaleString()} EGP</span>
                              <span className="text-[10px] text-slate-400">Base: {c.price.toLocaleString()}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tags / List of selected external consumables with incremental / decremental buttons */}
                {selectedExternalConsumables.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {lang === 'ar' ? 'المستلزمات الخارجية المحددة بفاتورة العقد والكميات:' : 'Selected External Consumables in Invoice & Quantities:'}
                    </p>
                    <div className="grid grid-cols-1 gap-2.5">
                      {selectedExternalConsumables.map((c, index) => {
                        const qty = c.quantity || 1;
                        const singlePrice = Math.round(c.price * 1.20);
                        const totalPrice = singlePrice * qty;
                        return (
                          <div
                            key={c.id || index}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-rose-50/60 border border-rose-100 rounded-2xl text-xs text-rose-900 shadow-sm"
                          >
                            <div className="flex flex-col text-right min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-800 text-sm">{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                                {c.vendor && (
                                  <span className="px-2 py-0.5 bg-white text-rose-700 border border-rose-200/50 rounded-md text-[9.5px] font-extrabold shrink-0 shadow-xs">
                                    {c.vendor}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-500 text-[10.5px] mt-1 font-mono flex-wrap">
                                <span className="font-sans font-medium">{lang === 'ar' ? 'سعر المفرد:' : 'Unit Price (+20%):'}</span>
                                <span className="font-bold text-rose-600">{singlePrice.toLocaleString()} EGP</span>
                                <span className="text-slate-300">|</span>
                                <span>Base: {c.price.toLocaleString()} EGP</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3.5 shrink-0 justify-between sm:justify-end border-t sm:border-t-0 pt-2.5 sm:pt-0 border-rose-100">
                              {/* Quantity Adjustment Controls */}
                              <div className="flex items-center gap-1 bg-white border border-rose-200/50 rounded-xl p-1 shadow-xs">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedExternalConsumables(prev =>
                                      prev.map(item =>
                                        item.id === c.id
                                          ? { ...item, quantity: Math.max(1, (item.quantity || 1) - 1) }
                                          : item
                                      )
                                    );
                                  }}
                                  className="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-base focus:outline-none transition-all active:scale-90 cursor-pointer"
                                  title={lang === 'ar' ? 'تقليل الكمية' : 'Decrease Quantity'}
                                >
                                  −
                                </button>
                                <span className="w-8 text-center font-extrabold text-slate-800 font-mono text-sm">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedExternalConsumables(prev =>
                                      prev.map(item =>
                                        item.id === c.id
                                          ? { ...item, quantity: (item.quantity || 1) + 1 }
                                          : item
                                      )
                                    );
                                  }}
                                  className="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-base focus:outline-none transition-all active:scale-90 cursor-pointer"
                                  title={lang === 'ar' ? 'زيادة الكمية' : 'Increase Quantity'}
                                >
                                  +
                                </button>
                              </div>

                              {/* Sum item price & delete option */}
                              <div className="flex items-center gap-3">
                                <div className="text-left font-mono">
                                  <div className="text-[9px] text-slate-400 font-sans font-medium">{lang === 'ar' ? 'الإجمالي الفرعي' : 'Subtotal'}</div>
                                  <div className="font-extrabold text-rose-800 text-[13px]">
                                    {totalPrice.toLocaleString()} EGP
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setSelectedExternalConsumables(prev => prev.filter(item => item.id !== c.id))}
                                  className="w-7 h-7 bg-rose-100/50 hover:bg-rose-500 hover:text-white text-rose-700 rounded-full flex items-center justify-center font-bold text-xs focus:outline-none transition-all active:scale-90 cursor-pointer"
                                  title={lang === 'ar' ? 'مسح البند' : 'Remove item'}
                                >
                                  ×
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Sample Queries Help Panel (Just in case user needs quickly to test) */}
              <div className="bg-teal-50/50 rounded-xl p-3 border border-teal-100/50">
                <div className="flex gap-2 text-xs">
                  <Sparkles className="w-4 h-4 text-teal-600 flex-shrink-0" />
                  <div className="space-y-1">
                    <p className="font-semibold text-teal-800">{lang === 'ar' ? 'انقر لتجربة سريعة:' : 'Click for quick test:'}</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      <button
                        onClick={() => {
                          const found = classifications.find(c => c.operationNameAr === "استئصال المرارة بالمنظار" || c.operationNameEn === "Laparoscopic Cholecystectomy");
                          if (found) setSelectedOperations([found]);
                          setContractorInput(lang === 'ar' ? "شركة بوبا للتأمين" : "Bupa Insurance Company");
                          setRoomGradeInput(lang === 'ar' ? "درجة أولى ممتاز" : "First Class Premium");
                          setAccommodationDays(2);
                          setOperationInput('');
                        }}
                        className="px-2 py-1 bg-white hover:bg-teal-50 border border-teal-200 rounded text-[10px] text-teal-800 font-medium transition-colors cursor-pointer text-right"
                      >
                        {lang === 'ar' ? 'مرارة تلو بوبا' : 'Cholecystectomy + Bupa'}
                      </button>
                      <button
                        onClick={() => {
                          const found = classifications.find(c => c.operationNameAr === "ولادة قيصرية متكررة" || c.operationNameEn === "Caesarean Section (Repeat)");
                          if (found) setSelectedOperations([found]);
                          setContractorInput(lang === 'ar' ? "شركة أكســا للتأمين" : "AXA Insurance Company");
                          setRoomGradeInput(lang === 'ar' ? "جناح رئيسي" : "Suite");
                          setAccommodationDays(3);
                          setOperationInput('');
                        }}
                        className="px-2 py-1 bg-white hover:bg-teal-50 border border-teal-200 rounded text-[10px] text-teal-800 font-medium transition-colors cursor-pointer text-right"
                      >
                        {lang === 'ar' ? 'قيصرية تلو أكسـا' : 'C-Section + AXA'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Calculations and Output Formulation Pane (Right Side / Wide Section) */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Output Case 1 - Parameters missing, pending submission state */}
              {!calculationResult.invoice ? (
                <div className="bg-white border rounded-2xl p-12 text-center border-dashed border-slate-300 flex flex-col items-center justify-center space-y-4">
                  <div className="w-16 h-16 bg-slate-100 p-4 rounded-full text-slate-400">
                    <Activity className="w-full h-full" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-700">{lang === 'ar' ? 'بانتظار المدخلات الحسابية' : 'Awaiting Invoice Parameters'}</h3>
                  <p className="text-slate-400 max-w-sm text-xs font-light leading-relaxed">
                    {lang === 'ar' 
                      ? 'يرجى إدخال اسم العملية الجراحية والجهة المتعاقدة ودرجة الإقامة لتشغيل المراجعة الفورية والتدقيق للأرقام وفق الأربعة جداول.'
                      : 'Please complete the surgical parameters on the left to fire the 4-step medical auditing process and calculations.'}
                  </p>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-100 text-[11.5px] font-semibold rounded-full">
                    <span>{t[lang].workflowPending}</span>
                  </div>
                </div>
              ) : (
                <>
                  {/* Results: Structured Graphical Custom Medical Invoice */}
                  <div 
                    className="bg-white border border-slate-200 shadow-md rounded-2xl overflow-hidden relative print:border-0 print:shadow-none"
                    id="billing-invoice-estimate"
                  >
                    {/* Invoice Top Ribbon Decorative bar */}
                    <div className="h-2 bg-gradient-to-r from-teal-500 to-indigo-600 print:hidden"></div>

                    <div className="p-8 space-y-6">
                      
                      {/* Business Entity details & stamp logo */}
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 pb-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-teal-100 flex items-center justify-center rounded-xl text-teal-700">
                            <Activity className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-base text-slate-800 font-mono">
                              {t[lang].invoiceEstimate}
                            </h3>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
                              <span className="font-semibold underline leading-none uppercase">{calculationResult.invoice.priceListYear}</span>
                              <span>•</span>
                              <span className="font-mono text-[10px]">{new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')}</span>
                            </div>
                          </div>
                        </div>
                        {/* Status Stamp display */}
                        <div className="px-3.5 py-1 bg-teal-50 text-teal-700 text-xs font-black rounded-lg border border-teal-100 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 animate-bounce" />
                          <span>{t[lang].invoiceStamp}</span>
                        </div>
                      </div>

                      {/* Section 1: Detailed Patient Inquiries metadata */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100 text-xs">
                        <div className="space-y-1.5">
                          <p className="text-slate-400 font-medium">{t[lang].patientDetails}</p>
                          <p className="font-bold text-slate-800 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                            {t[lang].operation} <span className="text-teal-700 font-sans">{operationInput}</span>
                          </p>
                          <p className="font-bold text-slate-800 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                            {t[lang].contractor} <span className="text-indigo-600 font-sans">{contractorInput}</span>
                          </p>
                        </div>
                        <div className="space-y-1.5 sm:border-r border-slate-200 pr-0 sm:pr-4">
                          <p className="text-slate-400 font-medium">&nbsp;</p>
                          <p className="font-bold text-slate-800 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                            {t[lang].priceListApplied} <span className="underline uppercase font-mono">{calculationResult.invoice.priceListYear}</span>
                          </p>
                          <p className="font-bold text-slate-800 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
                            {t[lang].roomGradeLabel} <span className="font-mono">{roomGradeInput}</span>
                          </p>
                        </div>
                      </div>

                      {/* Section 1.5: Detailed Classifications */}
                      <div className="grid grid-cols-2 gap-4 border-b border-rose-100 pb-2 text-[11px]">
                        <div>
                          <span className="text-slate-400 font-semibold">{t[lang].classification}</span>
                          <span className="text-slate-800 font-bold block mt-0.5 bg-slate-100 px-2.5 py-1 rounded w-max text-xs">
                            {calculationResult.invoice.classificationGroup}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold">{t[lang].specialty}</span>
                          <span className="text-slate-800 font-bold block mt-0.5 bg-slate-100 px-2.5 py-1 rounded w-max text-xs">
                            {calculationResult.invoice.specialty}
                          </span>
                        </div>
                      </div>

                      {/* Section 2: Detailed Itemized Pricing Breakdown Table */}
                      <div className="space-y-3">
                        <p className="text-sm font-bold text-slate-700 flex items-center gap-1">
                          <ListFilter className="w-4 h-4 text-slate-400" />
                          <span>{t[lang].itemizedCosts}</span>
                        </p>
                        
                        <div className="border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100">
                          
                          {/* Item 1: Accommodation stay */}
                          <div className="p-3.5 flex justify-between items-center bg-white text-xs">
                            <div>
                              <p className="font-bold text-slate-800">{t[lang].accommodation}</p>
                              <p className="text-slate-400 mt-0.5">
                                {roomGradeInput} ({accommodationDays} {lang === 'ar' ? 'أيام الإقامة' : 'day stay'})
                              </p>
                            </div>
                            <div className="text-sm font-bold text-slate-800">
                              {calculationResult.invoice.accommodationFee.toLocaleString()} {t[lang].egp}
                            </div>
                          </div>

                          {/* Item 2: OR opening base fee */}
                          <div className="p-3.5 flex justify-between items-center bg-white text-xs">
                            <div>
                              <p className="font-bold text-slate-800">{t[lang].orFee}</p>
                              <p className="text-slate-400 mt-0.5">
                                {calculationResult.invoice.classificationGroup} - {calculationResult.invoice.specialty}
                              </p>
                            </div>
                            <div className="text-sm font-bold text-slate-800">
                              {calculationResult.invoice.orFee.toLocaleString()} {t[lang].egp}
                            </div>
                          </div>

                          {/* Item 3: Medical team fees with structured breakdown popup */}
                          <div className="p-3.5 flex justify-between items-start bg-white text-xs">
                            <div className="space-y-1">
                              <p className="font-bold text-slate-800">{t[lang].medicalTeamFees}</p>
                              
                              {/* Subteam rates values detail inline */}
                              <div className="grid grid-cols-3 gap-x-3 gap-y-1 pt-1 text-[10.5px]">
                                <div className="text-slate-500">
                                  {t[lang].surgeon} <span className="font-bold text-slate-700">{calculationResult.invoice.surgeonFee.toLocaleString()}</span>
                                </div>
                                <div className="text-slate-500">
                                  {t[lang].anesthesia} <span className="font-bold text-slate-700">{calculationResult.invoice.anesthesiologistFee.toLocaleString()}</span>
                                </div>
                                <div className="text-slate-500">
                                  {t[lang].assistant} <span className="font-bold text-slate-700">{calculationResult.invoice.assistantFee.toLocaleString()}</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-sm font-bold text-slate-800 text-right">
                              {calculationResult.invoice.medicalTeamFee.toLocaleString()} {t[lang].egp}
                            </div>
                          </div>

                          {/* Item 4: Drugs and supplies consumables average */}
                          <div className="p-3.5 flex justify-between items-center bg-white text-xs">
                            <div>
                              <p className="font-bold text-slate-800">{t[lang].avgConsumables}</p>
                              <p className="text-slate-400 mt-0.5">
                                {operationInput}
                              </p>
                            </div>
                            <div className="text-sm font-bold text-slate-800">
                              {calculationResult.invoice.consumablesFee.toLocaleString()} {t[lang].egp}
                            </div>
                          </div>

                          {/* Item 5: External Consumables (ortho consumables) */}
                          {calculationResult.invoice.externalConsumableFee !== undefined && calculationResult.invoice.externalConsumableFee > 0 && (
                            <div className="p-3.5 bg-rose-50/50 text-xs border-t border-rose-100 flex flex-col gap-2">
                              <div className="flex justify-between items-center w-full">
                                <div>
                                  <p className="font-bold text-rose-800">
                                    {lang === 'ar' ? 'مستلزمات خارجية' : 'External Consumable(S) Price'}
                                  </p>
                                  <p className="text-rose-500 mt-0.5 text-[10px]">
                                    {lang === 'ar' ? 'مستلزمات العظام (+20٪ مكسب)' : 'Includes +20% markup on ortho consumables'}
                                  </p>
                                </div>
                                <div className="text-sm font-bold text-rose-800 font-mono">
                                  {calculationResult.invoice.externalConsumableFee.toLocaleString()} {t[lang].egp}
                                </div>
                              </div>
                              {/* Itemized list display of each chosen consumable and vendor */}
                              {selectedExternalConsumables.length > 0 && (
                                <div className="p-2.5 bg-white border border-rose-100/50 rounded-lg space-y-2 text-[11px] text-slate-700">
                                  {selectedExternalConsumables.map((item, idx) => {
                                    const withMarkup = Math.round(item.price * 1.20);
                                    const qty = item.quantity || 1;
                                    const subtotal = withMarkup * qty;
                                    return (
                                      <div key={item.id || idx} className="flex justify-between items-center gap-4">
                                        <div className="flex flex-col text-right">
                                          <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="font-semibold text-slate-800">{lang === 'ar' ? item.nameAr : item.nameEn}</span>
                                            {qty > 1 && (
                                              <span className="px-1.5 py-0.5 bg-rose-100 text-rose-800 border border-rose-200 rounded text-[9.5px] font-mono font-bold">
                                                ×{qty}
                                              </span>
                                            )}
                                          </div>
                                          {item.vendor && (
                                            <span className="text-[9px] text-rose-700 bg-rose-50 border border-rose-100 px-1 py-0.5 rounded w-max mt-0.5 font-sans font-bold">
                                              {item.vendor}
                                            </span>
                                          )}
                                        </div>
                                        <div className="text-left font-mono text-xs shrink-0">
                                          <span className="font-extrabold text-slate-700">
                                            {subtotal.toLocaleString()} EGP
                                          </span>
                                          {qty > 1 && (
                                            <div className="text-[9px] text-slate-400 font-sans">
                                              {withMarkup.toLocaleString()} / unit
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}

                        </div>
                      </div>

                      {/* Section 3: Totals, Discounts, Net due values */}
                      <div className="border-t border-slate-200 pt-5 space-y-3 p-4 bg-slate-50 rounded-xl">
                        
                        {/* Item A - Gross Total */}
                        <div className="flex justify-between items-center text-xs text-slate-500">
                          <span>{t[lang].grossTotal}</span>
                          <span className="font-bold font-mono text-slate-700">
                            {calculationResult.invoice.grossTotal.toLocaleString()} {t[lang].egp}
                          </span>
                        </div>

                        {/* Item B - Contractor Discount */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-xs text-emerald-600">
                            <span className="font-semibold">{t[lang].contractorDiscount} ({calculationResult.invoice.discountPercentage}%)</span>
                            <span className="font-bold font-mono">
                              - {calculationResult.invoice.discountAmount.toLocaleString()} {t[lang].egp}
                            </span>
                          </div>
                          <span className={`block text-[10px] text-slate-400 font-medium ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                            {lang === 'ar' ? '* لا يشمل الخصم الأدوية والمستلزمات الطبية والخارجية' : '* Discount excludes medications, clinical consumables, & external consumables'}
                          </span>
                        </div>

                        {/* Item B.5 - Taxes & Service Fees (15%) */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-xs text-amber-700">
                            <span className="font-semibold">{t[lang].taxesAndServiceFees}</span>
                            <span className="font-bold font-mono">
                              + {calculationResult.invoice.taxServiceFee.toLocaleString()} {t[lang].egp}
                            </span>
                          </div>
                          <span className={`block text-[10px] text-slate-400 font-medium ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                            {lang === 'ar' ? '* لا تشمل الضرائب والرسوم الأدوية والمستلزمات الطبية والخارجية' : '* Taxes/fees exclude medications, clinical consumables, & external consumables'}
                          </span>
                        </div>

                        {/* Item C - Net Total Due */}
                        <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                          <span className="text-sm font-semibold text-slate-800">{t[lang].netTotal}</span>
                          <div className="text-right">
                            <span className="text-xl font-black text-emerald-700 font-sans block leading-none">
                              {calculationResult.invoice.netTotal.toLocaleString()} <span className="text-xs font-bold">{t[lang].egp}</span>
                            </span>
                          </div>
                        </div>

                      </div>

                      <p className="text-[10px] text-slate-400 text-center leading-normal italic font-light print:block hidden">
                        {t[lang].grossNotice}
                      </p>

                    </div>

                    {/* Footer buttons Panel */}
                    <div className="bg-slate-50 px-6 py-4 flex flex-col sm:flex-row gap-3 items-center justify-between border-t border-slate-100 print:hidden">
                      <p className="text-[11px] text-slate-400 text-center sm:text-right leading-relaxed max-w-xs font-medium">
                        {t[lang].grossNotice}
                      </p>
                      
                      <div className="flex gap-2 w-full sm:w-auto">
                        <button
                          onClick={copyMarkdownToClipboard}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 font-semibold text-xs transition duration-200 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
                          id="btn-copy-markdown"
                        >
                          {copiedNotification ? <ClipboardCheck className="w-4 h-4 text-emerald-400" /> : <ClipboardCopy className="w-4 h-4" />}
                          <span>{copiedNotification ? t[lang].markdownCopied : t[lang].copyMarkdown}</span>
                        </button>
                        <button
                          onClick={triggerPrint}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-lg transition duration-200 focus:outline-none focus:ring-1 focus:ring-teal-600 cursor-pointer"
                          id="btn-print-estimate"
                        >
                          <Printer className="w-4 h-4" />
                          <span>{t[lang].printInvoice}</span>
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Step-by-Step Dataset Audit and Workflow Log */}
                  <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 print:hidden">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                      <div className="flex items-center gap-2">
                        <Layers className="w-5 h-5 text-indigo-600" />
                        <h4 className="text-sm font-bold text-slate-800">
                          {t[lang].workflowReport}
                        </h4>
                      </div>
                      <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 uppercase">
                        {t[lang].workflowSucceeded}
                      </span>
                    </div>

                    {/* Step log timeline loop */}
                    <div className="relative border-r border-slate-100 pr-3 sm:pr-4 py-2 space-y-6">
                      {calculationResult.steps.map((stepItem, index) => (
                        <div key={index} className="relative text-xs">
                          {/* Checked index indicator dot */}
                          <div className={`absolute top-0 flex items-center justify-center -right-6.5 w-6 h-6 rounded-full border border-white text-xs ${
                            stepItem.success ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {stepItem.success ? <Check className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                          </div>

                          <div className="space-y-1">
                            <h5 className="font-bold text-slate-800">
                              {lang === 'ar' ? stepItem.titleAr : stepItem.titleEn}
                            </h5>
                            <p className="text-slate-500 leading-relaxed font-light">
                              {lang === 'ar' ? stepItem.messageAr : stepItem.messageEn}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                </>
              )}

            </div>

          </div>
        )}

        {/* 2. ADMIN & DATASETS MANAGER VIEW */}
        {activeTab === 'datasets' && (
          <div className="space-y-6">
            
            {/* Upper control board with searching and file exports */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
              
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-800">
                  {t[lang].viewActiveData}
                </h3>
                <p className="text-[11px] text-slate-400 font-light flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{t[lang].editCellHint}</span>
                </p>
              </div>

              {/* Filtering and Actions */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <div className="relative flex-grow sm:flex-none">
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder={t[lang].searchPlaceholder}
                    className="w-full sm:w-60 pr-8 pl-3 py-1.5 bg-slate-50 border border-slate-200 focus:border-teal-500 focus:bg-white rounded-lg text-xs focus:outline-none"
                    id="input-admin-search"
                  />
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                  <button
                    onClick={() => handleDatasetExport(activeDatasetTab, 'csv')}
                    className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold rounded shadow-sm border border-slate-200 cursor-pointer"
                    id="btn-export-csv"
                  >
                    <Download className="w-3 h-3" />
                    <span>{t[lang].exportCsv}</span>
                  </button>
                  <button
                    onClick={() => handleDatasetExport(activeDatasetTab, 'json')}
                    className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold rounded shadow-sm border border-slate-200 cursor-pointer"
                    id="btn-export-json"
                  >
                    <Download className="w-3 h-3" />
                    <span>{t[lang].exportJson}</span>
                  </button>
                </div>

                <button
                  onClick={openNewRecordModal}
                  className="flex items-center gap-1 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  id="btn-add-record"
                >
                  <Plus className="w-4.5 h-4.5" />
                  <span>{t[lang].addRow}</span>
                </button>
              </div>

            </div>

            {/* Selection Hub for all five active sheets */}
            <div className="flex space-x-2 space-x-reverse border-b border-slate-200 overflow-x-auto pb-px">
              {[
                { label: t[lang].tableClassifications, color: 'border-teal-600 text-teal-700' },
                { label: t[lang].tableContracts, color: 'border-indigo-600 text-indigo-700' },
                { label: t[lang].tableFees, color: 'border-amber-600 text-amber-700' },
                { label: t[lang].tableConsumables, color: 'border-cyan-600 text-cyan-700' },
                { label: t[lang].tableOrthoConsumables, color: 'border-rose-600 text-rose-700' }
              ].map((tabInfo, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveDatasetTab(idx);
                    setAdminSearch('');
                    setEditingCell(null);
                  }}
                  className={`px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
                    activeDatasetTab === idx 
                      ? `${tabInfo.color} font-black` 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                  id={`btn-dataset-tab-${idx}`}
                >
                  {tabInfo.label}
                </button>
              ))}
            </div>

            {/* TAB CONTENT GRID TABLES CELL DISPLAY */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              
              {/* Table 1: Operation Classifications */}
              {activeDatasetTab === 0 && (
                <div className="overflow-x-auto max-h-[500px]">
                  <table className="w-full text-xs text-right divide-y divide-slate-100">
                    <thead className="bg-slate-50 text-slate-600 sticky top-0">
                      <tr>
                        <th className="px-5 py-3.5 font-bold">اسم العملية (Ar)</th>
                        <th className="px-5 py-3.5 font-bold">Operation Name (En)</th>
                        <th className="px-5 py-3.5 font-bold">تأمين تصنيف المجموعة / Class</th>
                        <th className="px-5 py-3.5 font-bold">التخصص الطبي / Specialty</th>
                        <th className="px-5 py-3.5 font-bold w-12 text-center">أدوات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {classifications
                        .filter(c => !adminSearch || 
                          normalizeText(c.operationNameAr).includes(normalizeText(adminSearch)) || 
                          normalizeText(c.operationNameEn).includes(normalizeText(adminSearch)) ||
                          normalizeText(c.classificationGroup).includes(normalizeText(adminSearch)) ||
                          normalizeText(c.specialty).includes(normalizeText(adminSearch))
                        )
                        .map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50/50 group">
                            
                            {/* operationNameAr cell */}
                            <td 
                              className="px-5 py-3 font-semibold text-slate-800 cursor-pointer"
                              onDoubleClick={() => handleStartEdit(0, c.id, 'operationNameAr', c.operationNameAr)}
                            >
                              {editingCell?.tableId === 0 && editingCell.rowId === c.id && editingCell.columnName === 'operationNameAr' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="text" 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800 focus:outline-none" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.operationNameAr}
                            </td>

                            {/* operationNameEn cell */}
                            <td 
                              className="px-5 py-3 text-slate-500 cursor-pointer text-left"
                              style={{ direction: 'ltr' }}
                              onDoubleClick={() => handleStartEdit(0, c.id, 'operationNameEn', c.operationNameEn)}
                            >
                              {editingCell?.tableId === 0 && editingCell.rowId === c.id && editingCell.columnName === 'operationNameEn' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="text" 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800 focus:outline-none text-left" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.operationNameEn}
                            </td>

                            {/* Group cell */}
                            <td 
                              className="px-5 py-3 text-slate-800 cursor-pointer"
                              onDoubleClick={() => handleStartEdit(0, c.id, 'classificationGroup', c.classificationGroup)}
                            >
                              {editingCell?.tableId === 0 && editingCell.rowId === c.id && editingCell.columnName === 'classificationGroup' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <select 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800 focus:outline-none" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  >
                                    <option value="Minor">Minor / صغرى</option>
                                    <option value="Intermediate">Intermediate / متوسطة</option>
                                    <option value="Major">Major / كبرى</option>
                                    <option value="Advanced">Advanced / متقدمة</option>
                                  </select>
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : (
                                <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold">{c.classificationGroup}</span>
                              )}
                            </td>

                            {/* Specialty cell */}
                            <td 
                              className="px-5 py-3 text-slate-600 cursor-pointer"
                              onDoubleClick={() => handleStartEdit(0, c.id, 'specialty', c.specialty)}
                            >
                              {editingCell?.tableId === 0 && editingCell.rowId === c.id && editingCell.columnName === 'specialty' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <select 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800 focus:outline-none" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  >
                                    <option value="General Surgery">General Surgery</option>
                                    <option value="Specialized Surgery">Specialized Surgery</option>
                                  </select>
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.specialty}
                            </td>

                            {/* Delete Cell btn */}
                            <td className="px-5 py-3 text-center">
                              <button
                                onClick={() => handleDeleteRow(0, c.id)}
                                className="text-slate-400 hover:text-red-500 p-1 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>

                          </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Table 2: Contracts and Discounts */}
              {activeDatasetTab === 1 && (
                <div className="overflow-x-auto max-h-[500px]">
                  <table className="w-full text-xs text-right divide-y divide-slate-100">
                    <thead className="bg-slate-50 text-slate-600 sticky top-0 font-bold">
                      <tr>
                        <th className="px-5 py-3.5">اسم التعاقد (Ar)</th>
                        <th className="px-5 py-3.5">Contractor Name (En)</th>
                        <th className="px-5 py-3.5">قائمة الأسعار المعتمدة</th>
                        <th className="px-5 py-3.5">الخصم المطبق %</th>
                        <th className="px-5 py-3.5 w-12 text-center">أدوات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {contracts
                        .filter(c => !adminSearch || 
                          normalizeText(c.contractorNameAr).includes(normalizeText(adminSearch)) || 
                          normalizeText(c.contractorNameEn).includes(normalizeText(adminSearch)) ||
                          normalizeText(c.priceListYear).includes(normalizeText(adminSearch))
                        )
                        .map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50/50 group">
                            
                            {/* contractorNameAr */}
                            <td 
                              className="px-5 py-3 font-semibold text-slate-800 cursor-pointer"
                              onDoubleClick={() => handleStartEdit(1, c.id, 'contractorNameAr', c.contractorNameAr)}
                            >
                              {editingCell?.tableId === 1 && editingCell.rowId === c.id && editingCell.columnName === 'contractorNameAr' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="text" 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.contractorNameAr}
                            </td>

                            {/* contractorNameEn */}
                            <td 
                              className="px-5 py-3 text-slate-500 cursor-pointer text-left"
                              style={{ direction: 'ltr' }}
                              onDoubleClick={() => handleStartEdit(1, c.id, 'contractorNameEn', c.contractorNameEn)}
                            >
                              {editingCell?.tableId === 1 && editingCell.rowId === c.id && editingCell.columnName === 'contractorNameEn' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="text" 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800 text-left" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.contractorNameEn}
                            </td>

                            {/* Price List */}
                            <td 
                              className="px-5 py-3 text-indigo-600 font-mono font-bold cursor-pointer"
                              onDoubleClick={() => handleStartEdit(1, c.id, 'priceListYear', c.priceListYear)}
                            >
                              {editingCell?.tableId === 1 && editingCell.rowId === c.id && editingCell.columnName === 'priceListYear' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <select 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800"
                                    value={editingCell.value}
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })}
                                  >
                                    {priceLists.map(pl => (
                                      <option key={pl.priceListName} value={pl.priceListName}>{pl.priceListName}</option>
                                    ))}
                                  </select>
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.priceListYear}
                            </td>

                            {/* Discount */}
                            <td 
                              className="px-5 py-3 text-emerald-600 font-bold font-mono cursor-pointer"
                              onDoubleClick={() => handleStartEdit(1, c.id, 'discountPercentage', c.discountPercentage)}
                            >
                              {editingCell?.tableId === 1 && editingCell.rowId === c.id && editingCell.columnName === 'discountPercentage' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="number" 
                                    className="w-16 p-1 border border-teal-500 rounded text-xs text-slate-800" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : `${c.discountPercentage}%`}
                            </td>

                            {/* Actions */}
                            <td className="px-5 py-3 text-center">
                              <button
                                onClick={() => handleDeleteRow(1, c.id)}
                                className="text-slate-400 hover:text-red-500 p-1 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>

                          </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Table 3: Financial Price Lists & Accommodation rate sheets */}
              {activeDatasetTab === 2 && (
                <div className="p-6 space-y-8 max-h-[500px] overflow-y-auto">
                  {priceLists.map((priceList, plIdx) => (
                    <div key={plIdx} className="space-y-4 border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                      
                      {/* Price List Title */}
                      <div className="flex items-center justify-between border-b pb-2 border-slate-200">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-4 h-4 text-amber-600" />
                          <span 
                            className="font-black text-sm text-slate-800 font-mono cursor-pointer"
                            onDoubleClick={() => handleStartEdit(2, `pl-${plIdx}`, 'priceListName', priceList.priceListName, plIdx)}
                          >
                            {editingCell?.tableId === 2 && editingCell.rowId === `pl-${plIdx}` && editingCell.columnName === 'priceListName' ? (
                              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <input 
                                  type="text" 
                                  className="p-1 border border-teal-500 rounded text-xs font-mono text-slate-800" 
                                  value={editingCell.value} 
                                  onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                />
                                <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                              </div>
                            ) : priceList.priceListName}
                          </span>
                        </div>
                      </div>

                      {/* Accommodation rate configuration */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        <div className="space-y-2">
                          <p className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">{t[lang].accommodation}</p>
                          <div className="bg-white border text-[11px] rounded-lg overflow-hidden divide-y">
                            {priceList.accommodation.map((roomRate, roomIdx) => (
                              <div key={roomIdx} className="p-2 flex justify-between items-center">
                                <span className="font-semibold text-slate-700">{lang === 'ar' ? roomRate.roomGradeAr : roomRate.roomGradeEn}</span>
                                <span 
                                  className="font-mono font-bold text-teal-600 cursor-pointer"
                                  onDoubleClick={() => handleStartEdit(2, `pl-${plIdx}`, `room_dailyRate`, roomRate.dailyRate, plIdx, roomIdx)}
                                >
                                  {editingCell?.tableId === 2 && editingCell.rowId === `pl-${plIdx}` && editingCell.columnName === 'room_dailyRate' && editingCell.nestedSubIndex === roomIdx ? (
                                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                      <input 
                                        type="number" 
                                        className="w-16 p-0.5 border border-teal-500 rounded text-center text-xs text-slate-800" 
                                        value={editingCell.value} 
                                        onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                      />
                                      <button onClick={saveCellEdit} className="p-0.5 bg-teal-600 text-white rounded text-[10px]"><Check className="w-3 h-3" /></button>
                                    </div>
                                  ) : `${roomRate.dailyRate} EGP`}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Procedural Group & Specialty Base tariffs configuration */}
                        <div className="space-y-2">
                          <p className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">{lang === 'ar' ? 'التسعير المسجل لمجموعات العمليات' : 'Surgical Tariffs Matrix'}</p>
                          <div className="bg-white border text-[10.5px] rounded-lg overflow-hidden divide-y">
                            {priceList.proceduralFees.map((feeRate, feeIdx) => (
                              <div key={feeIdx} className="p-2 flex justify-between items-center group/fee">
                                <div>
                                  <span className="font-semibold text-amber-800">{feeRate.classificationGroup}</span>
                                  <span className="text-slate-400 font-light mx-1">•</span>
                                  <span className="text-slate-500 font-mono">{feeRate.specialty}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="text-right">
                                    <span className="text-slate-400 block text-[9px] uppercase font-light">OR fee</span>
                                    <span 
                                      className="font-mono font-extrabold text-slate-800 cursor-pointer"
                                      onDoubleClick={() => handleStartEdit(2, `pl-${plIdx}`, 'proc_orBaseFee', feeRate.orBaseFee, plIdx, feeIdx)}
                                    >
                                      {editingCell?.tableId === 2 && editingCell.rowId === `pl-${plIdx}` && editingCell.columnName === 'proc_orBaseFee' && editingCell.nestedSubIndex === feeIdx ? (
                                        <input 
                                          type="number" 
                                          className="w-16 p-0.5 border border-teal-500 rounded text-center text-xs" 
                                          value={editingCell.value} 
                                          onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })}
                                          onBlur={saveCellEdit}
                                          autoFocus
                                        />
                                      ) : `${feeRate.orBaseFee.toLocaleString()}`}
                                    </span>
                                  </div>
                                  <div className="text-right border-r pr-3">
                                    <span className="text-slate-400 block text-[9px] uppercase font-light">Surgeon</span>
                                    <span 
                                      className="font-mono font-extrabold text-slate-800 cursor-pointer"
                                      onDoubleClick={() => handleStartEdit(2, `pl-${plIdx}`, 'proc_surgeonFee', feeRate.surgeonFee, plIdx, feeIdx)}
                                    >
                                      {editingCell?.tableId === 2 && editingCell.rowId === `pl-${plIdx}` && editingCell.columnName === 'proc_surgeonFee' && editingCell.nestedSubIndex === feeIdx ? (
                                        <input 
                                          type="number" 
                                          className="w-16 p-0.5 border border-teal-500 rounded text-center text-xs" 
                                          value={editingCell.value} 
                                          onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })}
                                          onBlur={saveCellEdit}
                                          autoFocus
                                        />
                                      ) : `${feeRate.surgeonFee.toLocaleString()}`}
                                    </span>
                                  </div>

                                  <button
                                    onClick={() => handleDeleteRow(2, `pl-${plIdx}`, plIdx, feeIdx)}
                                    className="text-slate-400 hover:text-red-500 opacity-0 group-hover/fee:opacity-100 p-0.5 transition-opacity"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>

                    </div>
                  ))}
                </div>
              )}

              {/* Table 4: Average Consumables Matrix */}
              {activeDatasetTab === 3 && (
                <div className="overflow-x-auto max-h-[500px]">
                  <table className="w-full text-xs text-right divide-y divide-slate-100">
                    <thead className="bg-slate-50 text-slate-600 sticky top-0 font-bold">
                      <tr>
                        <th className="px-5 py-3.5">اسم العملية (Ar)</th>
                        <th className="px-5 py-3.5">Operation Name (En)</th>
                        <th className="px-5 py-3.5">متوسط تكلفة المستلزمات والأدوية</th>
                        <th className="px-5 py-3.5 w-12 text-center">أدوات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {consumables
                        .filter(c => !adminSearch || 
                          normalizeText(c.operationNameAr).includes(normalizeText(adminSearch)) || 
                          normalizeText(c.operationNameEn).includes(normalizeText(adminSearch))
                        )
                        .map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50/50 group">
                            
                            {/* nameAr */}
                            <td 
                              className="px-5 py-3 font-semibold text-slate-800 cursor-pointer"
                              onDoubleClick={() => handleStartEdit(3, c.id, 'operationNameAr', c.operationNameAr)}
                            >
                              {editingCell?.tableId === 3 && editingCell.rowId === c.id && editingCell.columnName === 'operationNameAr' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="text" 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.operationNameAr}
                            </td>

                            {/* nameEn */}
                            <td 
                              className="px-5 py-3 text-slate-500 cursor-pointer text-left"
                              style={{ direction: 'ltr' }}
                              onDoubleClick={() => handleStartEdit(3, c.id, 'operationNameEn', c.operationNameEn)}
                            >
                              {editingCell?.tableId === 3 && editingCell.rowId === c.id && editingCell.columnName === 'operationNameEn' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="text" 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800 text-left" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.operationNameEn}
                            </td>

                            {/* cost value */}
                            <td 
                              className="px-5 py-3 text-cyan-600 font-bold font-mono cursor-pointer"
                              onDoubleClick={() => handleStartEdit(3, c.id, 'averageCost', c.averageCost)}
                            >
                              {editingCell?.tableId === 3 && editingCell.rowId === c.id && editingCell.columnName === 'averageCost' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="number" 
                                    className="w-20 p-1 border border-teal-500 rounded text-xs" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : `${c.averageCost.toLocaleString()} EGP`}
                            </td>

                            {/* delete */}
                            <td className="px-5 py-3 text-center">
                              <button
                                onClick={() => handleDeleteRow(3, c.id)}
                                className="text-slate-400 hover:text-red-500 p-1 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>

                          </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Table 5: Ortho External Consumables Matrix */}
              {activeDatasetTab === 4 && (
                <div className="overflow-x-auto max-h-[500px]">
                  <table className="w-full text-xs text-right divide-y divide-slate-100">
                    <thead className="bg-slate-50 text-slate-600 sticky top-0 font-bold">
                      <tr>
                        <th className="px-5 py-3.5">اسم المستلزم (Ar)</th>
                        <th className="px-5 py-3.5">Consumable Name (En)</th>
                        <th className="px-5 py-3.5">الشركة الموردة</th>
                        <th className="px-5 py-3.5">السعر الأساسي</th>
                        <th className="px-5 py-3.5">السعر الخارجي بمكسب (+20٪)</th>
                        <th className="px-5 py-3.5 w-12 text-center">أدوات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {orthoConsumables
                        .filter(c => !adminSearch || 
                          normalizeText(c.nameAr).includes(normalizeText(adminSearch)) || 
                          normalizeText(c.nameEn).includes(normalizeText(adminSearch)) ||
                          (c.vendor && normalizeText(c.vendor).includes(normalizeText(adminSearch)))
                        )
                        .map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50/50 group">
                            
                            {/* nameAr */}
                            <td 
                              className="px-5 py-3 font-semibold text-slate-800 cursor-pointer"
                              onDoubleClick={() => handleStartEdit(4, c.id, 'nameAr', c.nameAr)}
                            >
                              {editingCell?.tableId === 4 && editingCell.rowId === c.id && editingCell.columnName === 'nameAr' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="text" 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.nameAr}
                            </td>

                            {/* nameEn */}
                            <td 
                              className="px-5 py-3 text-slate-500 cursor-pointer text-left"
                              style={{ direction: 'ltr' }}
                              onDoubleClick={() => handleStartEdit(4, c.id, 'nameEn', c.nameEn)}
                            >
                              {editingCell?.tableId === 4 && editingCell.rowId === c.id && editingCell.columnName === 'nameEn' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="text" 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800 text-left" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.nameEn}
                            </td>

                            {/* vendor */}
                            <td 
                              className="px-5 py-3 text-slate-600 font-medium cursor-pointer"
                              onDoubleClick={() => handleStartEdit(4, c.id, 'vendor', c.vendor || '')}
                            >
                              {editingCell?.tableId === 4 && editingCell.rowId === c.id && editingCell.columnName === 'vendor' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="text" 
                                    className="p-1 border border-teal-500 rounded text-xs text-slate-800" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : c.vendor || '-'}
                            </td>

                            {/* base price */}
                            <td 
                              className="px-5 py-3 text-emerald-600 font-bold font-mono cursor-pointer"
                              onDoubleClick={() => handleStartEdit(4, c.id, 'price', c.price)}
                            >
                              {editingCell?.tableId === 4 && editingCell.rowId === c.id && editingCell.columnName === 'price' ? (
                                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  <input 
                                    type="number" 
                                    className="w-20 p-1 border border-teal-500 rounded text-xs" 
                                    value={editingCell.value} 
                                    onChange={(e) => setEditingCell({ ...editingCell, value: e.target.value })} 
                                  />
                                  <button onClick={saveCellEdit} className="p-1 bg-teal-600 text-white rounded"><Save className="w-3.5 h-3.5" /></button>
                                </div>
                              ) : `${c.price.toLocaleString()} EGP`}
                            </td>

                            {/* calculated external price (+20%) */}
                            <td className="px-5 py-3 text-cyan-600 font-bold font-mono">
                              {`${Math.round(c.price * 1.2).toLocaleString()} EGP`}
                            </td>

                            {/* delete */}
                            <td className="px-5 py-3 text-center">
                              <button
                                onClick={() => handleDeleteRow(4, c.id)}
                                className="text-slate-400 hover:text-red-500 p-1 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>

                          </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>

            {/* Bottom upload section for quick bulk replacements */}
            <div className="bg-white border rounded-2xl p-6 shadow-sm">
              <h4 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">
                {lang === 'ar' ? 'استيراد السجلات وتحديث قواعد الاختيار' : 'CSV / JSON Importer Panel'}
              </h4>
              
              <div className="border-2 border-dashed border-slate-200 hover:border-teal-500 rounded-xl p-8 relative transition-colors bg-slate-50/50">
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, activeDatasetTab)}
                  accept=".csv,.json"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  id="input-dataset-upload"
                />
                
                <div className="flex flex-col items-center justify-center space-y-2 text-center text-xs">
                  <div className="p-3 bg-white text-slate-400 rounded-full shadow-sm border border-slate-100">
                    <Upload className="w-5 h-5 text-teal-600" />
                  </div>
                  <p className="font-bold text-slate-700">{t[lang].uploadCsvOrJson}</p>
                  <p className="text-slate-400 font-light text-[10.5px]">
                    {lang === 'ar' 
                      ? 'اختر ملفاً ذو صيغة متوافقة تماماً من حزمة القالب النشط للتحديث المباشر للمراجعات' 
                      : 'Accepts standardized tabular CSV or JSON columns mapping the billing rules schema.'}
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* RENDER DYNAMIC NEW RECORD DIALOG MODAL ON SHOW */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 border border-slate-100 shadow-xl" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                {t[lang].addRecordModalTitle}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">×</button>
            </div>

            {/* Modal Input Forms dynamically generated with Chooseable Droplists for Structured Fields */}
            <div className="space-y-4 text-xs">
              {activeDatasetTab === 3 ? (
                // For Tab 3 (Average Consumables), let them select the target operation from our pre-populated listings!
                <>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block">
                      {lang === 'ar' ? "العملية الجراحية المراد ربطها" : "Link Surgical Operation"}
                    </label>
                    <select
                      className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none font-medium bg-white"
                      value={classifications.find(c => c.operationNameAr === newRecordForm.operationNameAr)?.id || ""}
                      onChange={(e) => {
                        const selectedOp = classifications.find(c => c.id === e.target.value);
                        if (selectedOp) {
                          setNewRecordForm({
                            ...newRecordForm,
                            operationNameAr: selectedOp.operationNameAr,
                            operationNameEn: selectedOp.operationNameEn
                          });
                        }
                      }}
                    >
                      <option value="">-- {lang === 'ar' ? 'اختر العملية الجراحية من القائمة الموحدة' : 'Select Operation'} --</option>
                      {classifications.map(op => (
                        <option key={op.id} value={op.id}>
                          {op.operationNameAr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block">
                      {lang === 'ar' ? "متوسط التكلفة للأدوية والمستلزمات الطبية (ج.م)" : "Average Consumables & Drugs Cost (EGP)"}
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 3500"
                      className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none font-mono"
                      value={newRecordForm.averageCost}
                      onChange={(e) => setNewRecordForm({ ...newRecordForm, averageCost: e.target.value })}
                    />
                  </div>
                </>
              ) : activeDatasetTab === 4 ? (
                <>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block">
                      {lang === 'ar' ? "اسم المستلزم باللغة العربية" : "Consumable Name in Arabic"}
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: مسمار نخاعي تيتانيوم للفخذ"
                      className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none font-medium"
                      value={newRecordForm.nameAr || ''}
                      onChange={(e) => setNewRecordForm({ ...newRecordForm, nameAr: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block">
                      {lang === 'ar' ? "اسم المستلزم باللغة الإنجليزية" : "Consumable Name in English"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Titanium Femur Intramedullary Nail"
                      className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none text-left font-medium-ltr"
                      style={{ direction: 'ltr' }}
                      value={newRecordForm.nameEn || ''}
                      onChange={(e) => setNewRecordForm({ ...newRecordForm, nameEn: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block">
                      {lang === 'ar' ? "السعر الأساسي (ج.م)" : "Base Price (EGP)"}
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 18000"
                      className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none font-mono font-bold text-emerald-600"
                      value={newRecordForm.price || ''}
                      onChange={(e) => setNewRecordForm({ ...newRecordForm, price: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 block">
                      {lang === 'ar' ? "الشركة الموردة / المصنعة" : "Supplier Company / Vendor"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ايجيبت / سباين كير / توب ميديكال"
                      className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none font-medium text-right"
                      value={newRecordForm.vendor || ''}
                      onChange={(e) => setNewRecordForm({ ...newRecordForm, vendor: e.target.value })}
                    />
                  </div>
                </>
              ) : (
                // For other tables, map keys with specific droplists where applicable
                Object.keys(newRecordForm).map((key) => {
                  const label = key.replace(/([A-Z])/g, ' $1');
                  
                  if (key === 'classificationGroup') {
                    return (
                      <div key={key} className="space-y-1">
                        <label className="font-bold text-slate-700 capitalize">{label}</label>
                        <select
                          className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none bg-white font-medium"
                          value={newRecordForm[key]}
                          onChange={(e) => setNewRecordForm({ ...newRecordForm, [key]: e.target.value })}
                        >
                          <option value="Minor">Minor / صغرى</option>
                          <option value="Intermediate">Intermediate / متوسطة</option>
                          <option value="Moderate">Moderate / متوسطة</option>
                          <option value="Major">Major / كبرى</option>
                          <option value="Advanced">Advanced / متقدمة</option>
                          <option value="SpecialSkill">SpecialSkill / مهارة خاصة</option>
                          <option value="SpecialNature">SpecialNature / ذات طبيعة خاصة</option>
                          <option value="Simple">Simple / بسيطة</option>
                        </select>
                      </div>
                    );
                  }

                  if (key === 'specialty') {
                    // Unique specialties list
                    const uniqueSpecs = Array.from(new Set(classifications.map(c => c.specialty))).filter(Boolean);
                    if (!uniqueSpecs.includes("General Surgery")) uniqueSpecs.push("General Surgery");
                    return (
                      <div key={key} className="space-y-1">
                        <label className="font-bold text-slate-700 capitalize">{label}</label>
                        <select
                          className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none font-medium bg-white"
                          value={newRecordForm[key]}
                          onChange={(e) => setNewRecordForm({ ...newRecordForm, [key]: e.target.value })}
                        >
                          {uniqueSpecs.map(spec => (
                            <option key={spec} value={spec}>{spec}</option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  if (key === 'priceListYear') {
                    // Extract unique Price List Target configurations
                    const uniquePriceLists = Array.from(new Set(priceLists.map(pl => pl.priceListName))).filter(Boolean);
                    if (uniquePriceLists.length === 0) {
                      uniquePriceLists.push("PriceList Insured 2025");
                    }
                    return (
                      <div key={key} className="space-y-1">
                        <label className="font-bold text-slate-700 capitalize">{label}</label>
                        <select
                          className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none font-mono bg-white"
                          value={newRecordForm[key]}
                          onChange={(e) => setNewRecordForm({ ...newRecordForm, [key]: e.target.value })}
                        >
                          {uniquePriceLists.map(plName => (
                            <option key={plName} value={plName}>{plName}</option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  return (
                    <div key={key} className="space-y-1">
                      <label className="font-bold text-slate-700 capitalize">{label}</label>
                      <input
                        type={key === 'discountPercentage' || key === 'orBaseFee' || key === 'surgeonFee' ? 'number' : 'text'}
                        className="w-full p-2 border border-slate-200 focus:border-teal-500 rounded-lg focus:outline-none"
                        value={newRecordForm[key]}
                        onChange={(e) => setNewRecordForm({ ...newRecordForm, [key]: e.target.value })}
                      />
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs"
              >
                {t[lang].modalCloseBtn}
              </button>
              <button
                onClick={saveNewRecord}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg text-xs"
              >
                {t[lang].modalSaveBtn}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Styled print footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-center text-xs mt-12 print:hidden">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-semibold text-slate-300">
            {t[lang].invoiceStamp} • Hospital Administration Software
          </p>
          <p className="text-[10px] text-slate-500 font-light leading-relaxed max-w-md mx-auto">
            Estimates computed by this software are derived from active contracts, actual pricing guidelines, and master files. Final billing may fluctuate subject to complications.
          </p>
        </div>
      </footer>
    </div>
  );
}
