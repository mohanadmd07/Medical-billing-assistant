import XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

const { readFile, utils } = XLSX;

function cleanString(val: any): string {
  if (val === undefined || val === null) return '';
  return String(val).trim();
}

function parseNumber(val: any, defaultVal = 0): number {
  if (val === undefined || val === null) return defaultVal;
  if (typeof val === 'number') return val;
  const num = parseFloat(String(val).replace(/,/g, ''));
  return isNaN(num) ? defaultVal : num;
}

// Map specialized classifications to our readable keys
function normalizeClassification(cls: string): string {
  const norm = cleanString(cls).toLowerCase().replace(/^s-/, '');
  if (norm.includes('simple') || norm.includes('بسيطه') || norm.includes('بسيطة')) return 'Simple';
  if (norm.includes('minor') || norm.includes('صغرى') || norm.includes('صغري')) return 'Minor';
  if (norm.includes('moderate') || norm.includes('intermediate') || norm.includes('متوسطه') || norm.includes('متوسطة')) return 'Moderate';
  if (norm.includes('major') || norm.includes('كبرى') || norm.includes('كبري')) return 'Major';
  if (norm.includes('specialskill') || norm.includes('special skill') || norm.includes('مهاره') || norm.includes('مهارة')) return 'SpecialSkill';
  if (norm.includes('specialnature') || norm.includes('special nature') || norm.includes('طابع خاص')) return 'SpecialNature';
  if (norm.includes('advanced') || norm.includes('متقدمه') || norm.includes('متقدمة')) return 'Advanced';
  return cls;
}

function compile() {
  console.log('Starting compilation of Excel data into App databases...');

  // 1. Process Operation Classifications
  let classificationsList: any[] = [];
  const classificationsFile = 'operation_classifications.xlsx';
  if (fs.existsSync(classificationsFile)) {
    const wb = readFile(classificationsFile);
    const sheet = wb.Sheets['Sheet1 (2)'];
    const rows: any[] = utils.sheet_to_json(sheet);
    
    classificationsList = rows.map((r, index) => {
      const arabicName = cleanString(r.arabic);
      const originalClass = cleanString(r.Classification);
      const group = cleanString(r.group);
      
      return {
        id: `op-${index + 1}`,
        operationNameAr: arabicName,
        operationNameEn: arabicName, // No explicit English clinical descriptions column, fallback to Arabic
        classificationGroup: normalizeClassification(originalClass),
        specialty: group
      };
    }).filter(item => item.operationNameAr !== '');
    console.log(`Processed ${classificationsList.length} operation classifications.`);
  } else {
    console.error('Operation classifications file not found!');
  }

  // 2. Process Contracts and Discounts
  let contractsList: any[] = [];
  const contractsFile = 'contracts_and_discounts.xlsx';
  if (fs.existsSync(contractsFile)) {
    const wb = readFile(contractsFile);
    const sheet = wb.Sheets['Sheet1'];
    const rows: any[] = utils.sheet_to_json(sheet);
    
    contractsList = rows.map((r, index) => {
      const contractorName = cleanString(r.ContractorName);
      const contractName = cleanString(r.ContractName);
      const discount = parseNumber(r['Sum of DiscountValue'], 0);
      const priceList = cleanString(r.FLPriceListName);
      
      return {
        id: `con-${index + 1}`,
        contractorNameAr: contractorName,
        contractorNameEn: contractName,
        priceListYear: priceList,
        discountPercentage: discount
      };
    }).filter(item => item.contractorNameAr !== '');
    console.log(`Processed ${contractsList.length} contractor discounts.`);
  } else {
    console.error('Contracts and discounts file not found!');
  }

  // 3. Process Average Consumables
  let consumablesList: any[] = [];
  const consumablesFile = 'average_consumables.xlsx';
  if (fs.existsSync(consumablesFile)) {
    const wb = readFile(consumablesFile);
    const sheet = wb.Sheets['Sheet1'];
    const rows: any[] = utils.sheet_to_json(sheet);
    
    consumablesList = rows.map((r, index) => {
      const opEn = cleanString(r.OperationName);
      const opArRaw = cleanString(r['Arabic Operations']);
      // Cleanup the Arabic name from trailing tags
      const opAr = opArRaw.split('//')[0].trim();
      const avg = parseNumber(r['AVG Per Patient'], 0);
      
      return {
        id: `cons-${index + 1}`,
        operationNameAr: opAr,
        operationNameEn: opEn,
        averageCost: Math.round(avg * 100) / 100
      };
    }).filter(item => item.operationNameAr !== '');
    console.log(`Processed ${consumablesList.length} average consumables.`);
  } else {
    console.error('Average consumables file not found!');
  }

  // 4. Process Price Lists (Accommodation, OR, Medical Team)
  const priceListsFile = 'price_lists_accommodation.xlsx';
  const yearlyRateSheets: Record<string, any> = {};

  if (fs.existsSync(priceListsFile)) {
    const wb = readFile(priceListsFile);
    const years = ['2023', '2024', '2025', '2026'];
    
    years.forEach(year => {
      yearlyRateSheets[year] = {
        accommodation: [],
        or: {},
        medicalTeam: {
          specialized: {},
          general: {}
        }
      };
      
      // Parse Accommodation
      const accSheetName = `اقامات ${year}`;
      const accSheet = wb.Sheets[accSheetName];
      if (accSheet) {
        const rows: any[][] = utils.sheet_to_json(accSheet, { header: 1 });
        // Header is at index 1 usually. We search for 'درجه الغرفه'
        let headerFound = false;
        rows.forEach((row: any[]) => {
          if (!row || row.length === 0) return;
          const firstCell = cleanString(row[0] || row[1]);
          if (firstCell.includes('درجه') || firstCell.includes('درجة')) {
            headerFound = true;
            return; // Skip header row
          }
          if (headerFound) {
            // Check if this is a valid row (usually has more than 2 elements and the first element is the room name)
            const roomName = cleanString(row[0] || row[1]);
            if (roomName && !roomName.includes('إجمالى') && !roomName.includes('اجمالي')) {
              // accommodation fees are listed as: Room base, medical supervision, nursing, total.
              // Different years might have shifted indices. Let's find columns:
              // Let's print out or handle dynamic column offsets
              const is2023Row = year === '2023';
              const nameIndex = is2023Row ? 1 : 0;
              const name = cleanString(row[nameIndex]);
              if (!name) return;
              
              const stay = parseNumber(row[nameIndex + 1], 0);
              const supervision = parseNumber(row[nameIndex + 2], 0);
              const nursing = parseNumber(row[nameIndex + 3], 0);
              const total = parseNumber(row[nameIndex + 4], stay + supervision + nursing);
              
              yearlyRateSheets[year].accommodation.push({
                roomGradeAr: name,
                roomGradeEn: name,
                stayFee: stay,
                supervisionFee: supervision,
                nursingFee: nursing,
                dailyRate: total
              });
            }
          }
        });
      }
      
      // Parse OR Rates
      // Sheet can have trailing space e.g., "Operation Room2024 "
      const orSheetNameCandidates = [
        `Operation Room ${year}`,
        `Operation Room${year}`,
        `Operation Room ${year} `,
        `Operation Room${year} `
      ];
      let orSheet = null;
      for (const candidate of orSheetNameCandidates) {
        if (wb.Sheets[candidate]) {
          orSheet = wb.Sheets[candidate];
          break;
        }
      }
      
      if (orSheet) {
        const rows: any[][] = utils.sheet_to_json(orSheet, { header: 1 });
        let isStarted = false;
        rows.forEach((rowValue: any[]) => {
          if (!rowValue || rowValue.length === 0) return;
          const label = cleanString(rowValue[0]);
          if (label.includes('تصنيف') || label.includes('العملية')) {
            isStarted = true;
            return;
          }
          if (isStarted && label) {
            const classKey = normalizeClassification(label);
            const firstHour = parseNumber(rowValue[1], 0);
            const extraHalfHour = parseNumber(rowValue[2], 0);
            yearlyRateSheets[year].or[classKey] = { firstHour, extraHalfHour };
          }
        });
      }
      
      // Parse Medical Team Fees
      const mtSheetNameCandidates = [
        `Medical team fees ${year}`,
        `Medical team fees${year}`,
        `Medical team fees ${year} `,
        `Medical team fees${year} `
      ];
      let mtSheet = null;
      for (const candidate of mtSheetNameCandidates) {
        if (wb.Sheets[candidate]) {
          mtSheet = wb.Sheets[candidate];
          break;
        }
      }
      
      if (mtSheet) {
        const rows: any[][] = utils.sheet_to_json(mtSheet, { header: 1 });
        let isSpecializedSection = true; // Specialized section comes first
        let isGeneralSection = false;
        
        rows.forEach((rowVal: any[]) => {
          if (!rowVal || rowVal.length === 0) return;
          const firstCell = cleanString(rowVal[0]);
          
          if (firstCell.includes('General surgery') || firstCell.includes('العامة والنسا')) {
            isSpecializedSection = false;
            isGeneralSection = true;
            return;
          }
          
          // Verify if it's a category row (skip titles, headers etc.)
          if (rowVal.length >= 2) {
            const isCategory = ['بسيطه', 'بسيطة', 'صغرى', 'صغري', 'متوسطه', 'متوسطة', 'كبرى', 'كبري', 'مهاره', 'مهارة', 'طابع', 'متقدمه', 'متقدمة']
              .some(kw => firstCell.includes(kw));
              
            if (isCategory) {
              const classKey = normalizeClassification(firstCell);
              const surgeon = parseNumber(rowVal[1], 0);
              const anesthesia = parseNumber(rowVal[2], 0);
              const assistant = parseNumber(rowVal[3], 0);
              const total = parseNumber(rowVal[4], surgeon + anesthesia + assistant);
              
              const targetSection = isGeneralSection ? yearlyRateSheets[year].medicalTeam.general : yearlyRateSheets[year].medicalTeam.specialized;
              targetSection[classKey] = {
                surgeon,
                anesthesia,
                assistant,
                total
              };
            }
          }
        });
      }
    });
    console.log('Processed Multi-Year Accommodation, OR, and Medical Team rates cards.');
  } else {
    console.error('Price lists file not found!');
  }

  // Calculate fallback statistical consumables costs for operations
  console.log('Calculating backup consumable pricing indexes by category...');
  const consumablesByClass: Record<string, number[]> = {
    'Simple': [450],
    'Minor': [1800],
    'Moderate': [2900],
    'Major': [4500, 3800, 5500, 6500],
    'SpecialSkill': [7200],
    'SpecialNature': [19500],
    'Advanced': [32000, 19500]
  };
  
  // Collect actual numbers from consumables sheets to establish reliable averages
  consumablesList.forEach(cons => {
    // Look for matching classification tag inside raw operations name or classify it
    const opAr = cons.operationNameAr;
    const matchClassificationInText = classificationsList.find(op => cleanString(op.operationNameAr) === cleanString(opAr));
    if (matchClassificationInText) {
      const cls = matchClassificationInText.classificationGroup;
      if (cls && consumablesByClass[cls]) {
        consumablesByClass[cls].push(cons.averageCost);
      }
    }
  });
  
  const consumableBaselines: Record<string, number> = {};
  Object.keys(consumablesByClass).forEach(cls => {
    const list = consumablesByClass[cls];
    const avg = list.reduce((a, b) => a + b, 0) / list.length;
    consumableBaselines[cls] = Math.round(avg * 100) / 100;
  });
  console.log('Consumable classification baselines calculated:', consumableBaselines);

  // Generate output TypeScript content
  const tsContent = `// THIS IS AN AUTOGENERATED FILE. DO NOT HAND-EDIT DIRECTLY.
// Produced by compile_data.ts from actual clinical pricing spreadsheets.

import { 
  OperationClassification, 
  ContractDiscount, 
  PriceListFees, 
  AverageConsumables 
} from '../types/billing';

export const defaultOperationClassifications: OperationClassification[] = ${JSON.stringify(classificationsList, null, 2)};

export const defaultContractDiscounts: ContractDiscount[] = ${JSON.stringify(contractsList, null, 2)};

export const defaultAverageConsumables: AverageConsumables[] = ${JSON.stringify(consumablesList, null, 2)};

export const defaultConsumableBaselines: Record<string, number> = ${JSON.stringify(consumableBaselines, null, 2)};

export interface YearlyRateCard {
  accommodation: {
    roomGradeAr: string;
    roomGradeEn: string;
    stayFee: number;
    supervisionFee: number;
    nursingFee: number;
    dailyRate: number;
  }[];
  or: Record<string, { firstHour: number; extraHalfHour: number }>;
  medicalTeam: {
    specialized: Record<string, { surgeon: number; anesthesia: number; assistant: number; total: number }>;
    general: Record<string, { surgeon: number; anesthesia: number; assistant: number; total: number }>;
  };
}

export const defaultYearlyRateSheets: Record<string, YearlyRateCard> = ${JSON.stringify(yearlyRateSheets, null, 2)};

// Mock default list for backwards compatibility
export const defaultPriceListFees: PriceListFees[] = [
  {
    priceListName: "PriceList Insured 2025",
    accommodation: [
      { roomGradeAr: "عادية / First Class", roomGradeEn: "First Class", dailyRate: 4850 },
      { roomGradeAr: "جناح جونيور / Junior Suite", roomGradeEn: "Junior Suite", dailyRate: 6150 },
      { roomGradeAr: "جناح رئيسي", roomGradeEn: "Suite", dailyRate: 8100 }
    ],
    proceduralFees: [
      { classificationGroup: "Minor", specialty: "General Surgery", orBaseFee: 1000, surgeonFee: 6600 },
      { classificationGroup: "Minor", specialty: "Specialized Surgery", orBaseFee: 1200, surgeonFee: 8050 },
      { classificationGroup: "Moderate", specialty: "General Surgery", orBaseFee: 2000, surgeonFee: 15400 },
      { classificationGroup: "Moderate", specialty: "Specialized Surgery", orBaseFee: 2500, surgeonFee: 18400 }
    ]
  }
];
`;

  fs.writeFileSync(path.join(process.cwd(), 'src', 'data', 'defaultDatasets.ts'), tsContent);
  console.log('Successfully wrote combined compiled directory registers into /src/data/defaultDatasets.ts!');
}

compile();
