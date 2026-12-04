export interface OperationClassification {
  id: string;
  operationNameAr: string;
  operationNameEn: string;
  classificationGroup: string; // e.g., "Minor", "Intermediate", "Major", "Advanced"
  specialty: string; // e.g., "General Surgery", "Specialized Surgery"
}

export interface ContractDiscount {
  id: string;
  contractorNameAr: string;
  contractorNameEn: string;
  priceListYear: string; // e.g., "PriceList Insured 2025"
  discountPercentage: number; // percentage (0-100)
}

export interface FeeRates {
  classificationGroup: string;
  specialty: string;
  orBaseFee: number;
  surgeonFee: number;
}

export interface AccommodationRates {
  roomGradeAr: string;
  roomGradeEn: string;
  dailyRate: number;
}

export interface PriceListFees {
  priceListName: string;
  accommodation: AccommodationRates[];
  proceduralFees: FeeRates[];
}

export interface AverageConsumables {
  id: string;
  operationNameAr: string;
  operationNameEn: string;
  averageCost: number;
}

export interface BillingQuery {
  operationName: string;
  contractorName: string;
  roomGrade: string;
}

export interface ItemizedInvoice {
  operationName: string;
  contractorName: string;
  priceListYear: string;
  roomGrade: string;
  classificationGroup: string;
  specialty: string;
  
  accommodationFee: number;
  orFee: number;
  
  surgeonFee: number;
  anesthesiologistFee: number;
  assistantFee: number;
  medicalTeamFee: number;
  
  consumablesFee: number;
  externalConsumableFee?: number;
  
  grossTotal: number;
  discountPercentage: number;
  discountAmount: number;
  taxServiceFee: number;
  netTotal: number;
}
