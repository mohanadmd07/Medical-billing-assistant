import { 
  OperationClassification, 
  ContractDiscount, 
  PriceListFees, 
  AverageConsumables, 
  ItemizedInvoice 
} from '../types/billing';
import {
  defaultYearlyRateSheets,
  defaultConsumableBaselines
} from '../data/defaultDatasets';

export interface WorkflowStepResult {
  step: number;
  titleAr: string;
  titleEn: string;
  success: boolean;
  messageAr: string;
  messageEn: string;
  details: Record<string, any>;
}

export interface CalculationResult {
  invoice: ItemizedInvoice | null;
  steps: WorkflowStepResult[];
  error?: string;
}

/**
 * Normalizes Arabic and English text to assist with high-fidelity matching across datasets
 */
export function normalizeText(text: string): string {
  if (!text) return "";
  return text
    .trim()
    .toLowerCase()
    // Remove Arabic tashkeel (diacritics)
    .replace(/[\u064B-\u065F]/g, "")
    // Normalize Arabic letters
    .replace(/[أإآا]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[/\-\s()//]/g, "") // remove spaces, slashes, dashes, parens
    .replace(/\s+/g, "");
}

/**
 * Parses contractor price list name to extract year and price scaling multipliers
 * E.g., "Pricelist Insured 2025 x 2" -> { year: "2025", multiplier: 2.0 }
 * E.g., "AlexPet 2025 85%" -> { year: "2025", multiplier: 0.85 }
 * E.g., "Insured Price List 2024 official X 220" -> { year: "2024", multiplier: 2.2 }
 */
export function parsePriceListConfig(priceListStr: string): { year: string; multiplier: number } {
  const normalized = priceListStr.toLowerCase();
  
  // Extract year
  let year = '2025'; // Default fallback
  if (normalized.includes('2026')) year = '2026';
  else if (normalized.includes('2025')) year = '2025';
  else if (normalized.includes('2024')) year = '2024';
  else if (normalized.includes('2023')) year = '2023';
  
  // Extract multiplier
  let multiplier = 1.0;
  
  // Check for percentage like "85%"
  const percentMatch = normalized.match(/(\d+)\s*%/);
  if (percentMatch) {
    multiplier = parseFloat(percentMatch[1]) / 100;
  } else {
    // Check for "x factor" or "X factor" (with digits and optional decimals)
    const xMatch = normalized.match(/x\s*([\d.]+)/);
    if (xMatch) {
      const val = parseFloat(xMatch[1]);
      // If it parsed "220" from "X 220", treat it as 220% or 2.2 factor
      if (val === 220) {
        multiplier = 2.20;
      } else if (val > 10) {
        // Safe check for other percentages without active "%" symbol (e.g., x 150 -> 1.5)
        multiplier = val / 100;
      } else {
        multiplier = val;
      }
    }
  }
  
  return { year, multiplier };
}

export function calculatePricing(
  operationQuery: string,
  contractorQuery: string,
  roomGradeQuery: string,
  accommodationDays: number,
  classifications: OperationClassification[],
  contracts: ContractDiscount[],
  priceLists: PriceListFees[], // Kept for interface compatibility
  consumablesList: AverageConsumables[]
): CalculationResult {
  const steps: WorkflowStepResult[] = [];
  
  // ==========================================
  // Step 1: Operation Classification
  // ==========================================
  const normOpQuery = normalizeText(operationQuery);
  const foundClassification = classifications.find(
    c => normalizeText(c.operationNameAr) === normOpQuery || 
         normalizeText(c.operationNameEn) === normOpQuery ||
         normalizeText(c.operationNameAr).includes(normOpQuery) ||
         normOpQuery.includes(normalizeText(c.operationNameAr))
  );

  if (!foundClassification) {
    const errorMsgAr = `لم يتم العثور على تصنيف للعملية "${operationQuery}". يرجى التحقق من القائمة.`;
    const errorMsgEn = `Could not find classification for operation "${operationQuery}". Please select from the dropdown options.`;
    steps.push({
      step: 1,
      titleAr: "تصنيف العملية",
      titleEn: "Operation Classification",
      success: false,
      messageAr: errorMsgAr,
      messageEn: errorMsgEn,
      details: {}
    });
    return { invoice: null, steps, error: errorMsgEn };
  }

  const { classificationGroup, specialty, operationNameAr, operationNameEn } = foundClassification;
  
  steps.push({
    step: 1,
    titleAr: "تصنيف العملية",
    titleEn: "Operation Classification",
    success: true,
    messageAr: `تم العثور على العملية: "${operationNameAr}". تصنيف المستند: ${classificationGroup}، التخصص الإكلينيكي: ${specialty}`,
    messageEn: `Found Operation: "${operationNameAr}". Classification Group: ${classificationGroup}, Clinical Specialty: ${specialty}`,
    details: {
      operationNameAr,
      operationNameEn,
      classificationGroup,
      specialty
    }
  });

  // ==========================================
  // Step 2: Contractor Status & Discount
  // ==========================================
  const normContractorQuery = normalizeText(contractorQuery);
  const foundContractor = contracts.find(
    c => normalizeText(c.contractorNameAr) === normContractorQuery || 
         normalizeText(c.contractorNameEn) === normContractorQuery ||
         normalizeText(c.contractorNameAr).includes(normContractorQuery) ||
         normContractorQuery.includes(normalizeText(c.contractorNameAr))
  );

  if (!foundContractor) {
    const errorMsgAr = `لم يتم العثور على بيانات اتفاق التعاقد "${contractorQuery}".`;
    const errorMsgEn = `Could not find contractor agreement for "${contractorQuery}".`;
    steps.push({
      step: 2,
      titleAr: "التعاقد الجاري وبطاقة الخصم",
      titleEn: "Contractor Status & Discount",
      success: false,
      messageAr: errorMsgAr,
      messageEn: errorMsgEn,
      details: {}
    });
    return { invoice: null, steps, error: errorMsgEn };
  }

  const { contractorNameAr, contractorNameEn, priceListYear, discountPercentage } = foundContractor;
  const { year, multiplier } = parsePriceListConfig(priceListYear);

  steps.push({
    step: 2,
    titleAr: "التعاقد ونسب الخصم",
    titleEn: "Contractor Status & Discount",
    success: true,
    messageAr: `التعاقد: "${contractorNameAr}". لائحة الأسعار: ${year} (مضاعف التسعير: x${multiplier}). الخصم المتفق عليه: ${discountPercentage}% (باستثناء الأدوية والمستلزمات)`,
    messageEn: `Contractor: "${contractorNameAr}". Active rate sheet: ${year} (Scale multiplier: x${multiplier}). Discount percent: ${discountPercentage}% (excluding medications & consumables)`,
    details: {
      contractorNameAr,
      contractorNameEn,
      priceListYear,
      year,
      multiplier,
      discountPercentage
    }
  });

  // ==========================================
  // Step 3: Financials & Fees
  // ==========================================
  const yearlyRates = defaultYearlyRateSheets[year];
  if (!yearlyRates) {
    const errorMsgAr = `لائحة الأسعار للعام لـ "${year}" غير مدعومة في النظام.`;
    const errorMsgEn = `Rate sheet configuration for year "${year}" is missing in the system database.`;
    steps.push({
      step: 3,
      titleAr: "أحوال الحسابات والأسعار",
      titleEn: "Financials & Fees",
      success: false,
      messageAr: errorMsgAr,
      messageEn: errorMsgEn,
      details: {}
    });
    return { invoice: null, steps, error: errorMsgEn };
  }

  // A. Accommodation Lookup
  const normRoomQuery = normalizeText(roomGradeQuery);
  const foundRoomRate = yearlyRates.accommodation.find(
    r => normalizeText(r.roomGradeAr).includes(normRoomQuery) || 
         normalizeText(r.roomGradeEn).includes(normRoomQuery) ||
         normRoomQuery.includes(normalizeText(r.roomGradeAr))
  );

  if (!foundRoomRate) {
    const errorMsgAr = `لم يتم العثور على تسعير للغرفة "${roomGradeQuery}" في لائحة ${year}`;
    const errorMsgEn = `Could not find active rates in rate sheet ${year} for room grade: "${roomGradeQuery}"`;
    steps.push({
      step: 3,
      titleAr: "أحوال الحسابات والأسعار",
      titleEn: "Financials & Fees",
      success: false,
      messageAr: errorMsgAr,
      messageEn: errorMsgEn,
      details: {
        priceListYear
      }
    });
    return { invoice: null, steps, error: errorMsgEn };
  }

  // Apply multiplier to Accommodation Rates
  const stayFee = Math.round(foundRoomRate.stayFee * multiplier * 100) / 100;
  const supervisionFee = Math.round(foundRoomRate.supervisionFee * multiplier * 100) / 100;
  const nursingFee = Math.round(foundRoomRate.nursingFee * multiplier * 100) / 100;
  const accommodationRate = Math.round(foundRoomRate.dailyRate * multiplier * 100) / 100;
  const totalAccommodationFee = accommodationRate * accommodationDays;

  // B. Procedural fees (OR + Medical Team) Lookup
  // Check if Specialized vs General & OB-GYN Surgery
  const specLower = specialty.toLowerCase();
  const isGeneralOrObGyn = specLower.includes('general') || 
                           specLower.includes('obstetrics') || 
                           specLower.includes('gynecology') ||
                           specLower.includes('nesa') ||
                           specLower.includes('نسا');

  const normalizedClass = classificationGroup; // Simple, Minor, Moderate, Major, SpecialSkill, SpecialNature, Advanced
  
  // Look up Medical Team rates
  const medicalTeamBranch = isGeneralOrObGyn ? yearlyRates.medicalTeam.general : yearlyRates.medicalTeam.specialized;
  const baseMedicalTeamFees = medicalTeamBranch[normalizedClass] || { surgeon: 0, anesthesia: 0, assistant: 0, total: 0 };
  
  // Calculate Medical Team component parts
  let rawSurgeon = baseMedicalTeamFees.surgeon;
  let rawAnesthesia = baseMedicalTeamFees.anesthesia;
  let rawAssistant = baseMedicalTeamFees.assistant;
  let rawTotal = baseMedicalTeamFees.total;

  // Handle combined sums if individual items was 0 (e.g. for Advanced category row)
  if (rawSurgeon === 0 && rawTotal > 0) {
    rawSurgeon = Math.round(rawTotal * 0.65);
    rawAnesthesia = Math.round(rawTotal * 0.20);
    rawAssistant = Math.round(rawTotal * 0.15);
  }

  const surgeonFee = Math.round(rawSurgeon * multiplier * 100) / 100;
  const anesthesiologistFee = Math.round(rawAnesthesia * multiplier * 100) / 100;
  const assistantFee = Math.round(rawAssistant * multiplier * 100) / 100;
  const totalMedicalTeamFee = Math.round(rawTotal * multiplier * 100) / 100;

  // Look up OR Fees
  const baseOrRates = yearlyRates.or[normalizedClass] || { firstHour: 0, extraHalfHour: 0 };
  const orFee = Math.round(baseOrRates.firstHour * multiplier * 100) / 100;

  steps.push({
    step: 3,
    titleAr: "أحوال الحسابات والأسعار",
    titleEn: "Financials & Fees",
    success: true,
    messageAr: `قائمة ومضاعف الأسعار: "${priceListYear}". الإقامة اليومية الموحدة: ${accommodationRate} ج.م [الإقامة: ${stayFee}، الإشراف الطاقي: ${supervisionFee}، التمريض: ${nursingFee}] لكامل الإقامة (${accommodationDays} أيام) = ${totalAccommodationFee} ج.م. رسوم فتح غرفة العمليات الرئيسية (OR): ${orFee} ج.م. أتعاب الفريق الجراحي: ${surgeonFee} ج.م، طاقم التخدير: ${anesthesiologistFee} ج.م، مساعد الجراحة: ${assistantFee} ج.م (الإجمالي للفريق ${totalMedicalTeamFee} ج.م)`,
    messageEn: `Price list configuration: "${priceListYear}". Daily accommodation rate: ${accommodationRate} EGP [Stay: ${stayFee}, Medical: ${supervisionFee}, Nursing: ${nursingFee}] index for (${accommodationDays} days) = ${totalAccommodationFee} EGP. OR opening fee: ${orFee} EGP. Surgeon: ${surgeonFee} EGP, Anesthesia: ${anesthesiologistFee} EGP, Assistant: ${assistantFee} EGP (Total team: ${totalMedicalTeamFee} EGP)`,
    details: {
      priceListYear,
      year,
      multiplier,
      dailyRoomRate: accommodationRate,
      stayFee,
      supervisionFee,
      nursingFee,
      accommodationDays,
      totalAccommodationFee,
      orFee,
      surgeonFee,
      anesthesiologistFee,
      assistantFee,
      totalMedicalTeamFee
    }
  });

  // ==========================================
  // Step 4: Consumables & Medications
  // ==========================================
  const foundConsumables = consumablesList.find(
    c => normalizeText(c.operationNameAr) === normOpQuery || 
         normalizeText(c.operationNameEn) === normOpQuery ||
         normalizeText(c.operationNameAr).includes(normOpQuery) ||
         normOpQuery.includes(normalizeText(c.operationNameAr))
  );

  let consumablesFee = 0;
  let consumablesMsgAr = "";
  let consumablesMsgEn = "";
  let consumablesMethod = "direct";
  
  if (foundConsumables) {
    consumablesFee = foundConsumables.averageCost;
    consumablesMsgAr = `تم العثور على متوسط الأدوية والمستلزمات المسجلة للعملية: ${consumablesFee} ج.م (مطابقة مباشرة للبيانات الإحصائية)`;
    consumablesMsgEn = `Average consumables & drugs found for operation: ${consumablesFee} EGP (Direct historical statistical match)`;
  } else {
    // Soft statistical classification baseline fallback
    const fallbackVal = defaultConsumableBaselines[normalizedClass] || 0;
    consumablesFee = fallbackVal;
    consumablesMethod = "baseline";
    consumablesMsgAr = `لم يتم العثور على مستهلكات خاصة بسجل هذه العملية. تم تطبيق متوسط المجموعة الإكلينيكية لـ "${normalizedClass}": ${consumablesFee} ج.م`;
    consumablesMsgEn = `No registered consumables for this exact action. Applied clinical average for group "${normalizedClass}": ${consumablesFee} EGP`;
  }

  steps.push({
    step: 4,
    titleAr: "المستلزمات والأدوية الطبية",
    titleEn: "Consumables & Medications",
    success: true,
    messageAr: consumablesMsgAr,
    messageEn: consumablesMsgEn,
    details: {
      consumablesFee,
      consumablesMethod,
      isDirectMatch: foundConsumables !== undefined
    }
  });

  // ==========================================
  // Calculations & Output Formulation
  // ==========================================
  // Exclude consumablesFee (medications and consumables) from any applied discounts, and apply 15% taxes and service fees
  const discountableBase = totalAccommodationFee + orFee + totalMedicalTeamFee;
  const discountAmount = Math.round(discountableBase * (discountPercentage / 100) * 100) / 100;
  
  // 15% taxes and service fees on all except medications and consumables (calculated post-discount)
  const taxServiceFee = Math.round((discountableBase - discountAmount) * 0.15 * 100) / 100;
  
  const grossTotal = discountableBase + consumablesFee;
  const netTotal = Math.round((grossTotal - discountAmount + taxServiceFee) * 100) / 100;

  // Add a step or details indicating the tax application
  steps.push({
    step: 5,
    titleAr: "الضرائب ورسوم الخدمة (15%)",
    titleEn: "Taxes & Service Fees (15%)",
    success: true,
    messageAr: `تم تطبيق 15% ضرائب ورسوم خدمة على جميع البنود (باستثناء الأدوية والمستلزمات): + ${taxServiceFee} ج.م`,
    messageEn: `Applied 15% taxes and service fees on all service items (excluding medications and consumables): + ${taxServiceFee} EGP`,
    details: {
      taxServiceFee,
      taxRate: 0.15,
      taxableBase: discountableBase - discountAmount
    }
  });

  const invoice: ItemizedInvoice = {
    operationName: operationNameAr, // Keep primary Arabic name
    contractorName: contractorNameAr,
    priceListYear,
    roomGrade: foundRoomRate.roomGradeAr,
    classificationGroup: normalizedClass,
    specialty,
    
    accommodationFee: totalAccommodationFee,
    orFee,
    
    surgeonFee,
    anesthesiologistFee,
    assistantFee,
    medicalTeamFee: totalMedicalTeamFee,
    
    consumablesFee,
    
    grossTotal,
    discountPercentage,
    discountAmount,
    taxServiceFee,
    netTotal
  };

  return {
    invoice,
    steps,
  };
}
