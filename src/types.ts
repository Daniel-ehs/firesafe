export enum UserRole {
  MASTER = 'master',
  ADMIN = 'admin',
  USER = 'user',
  VIEWER = 'viewer'
}

export enum ExtinguisherType {
  ABC = 'ABC',
  BC = 'BC',
  CO2 = 'CO2',
  FOAM = 'Espuma Mecânica',
  WATER = 'Água',
  CHEMICAL_POWDER = 'Pó Químico'
}

export enum LightingType {
  BLOCK = 'Bloco Autônomo',
  SPOTLIGHT = 'Farollete',
  LED_PANEL = 'Painel LED',
  EXIT_SIGN = 'Sinalização de Saída'
}

export enum HoseType {
  TYPE_1 = 'Tipo 1 (Residencial)',
  TYPE_2 = 'Tipo 2 (Comercial/Industrial)',
  TYPE_3 = 'Tipo 3 (Naval/Industrial)',
  TYPE_4 = 'Tipo 4 (Industrial Pesada)'
}

export enum HoseSize {
  SIZE_15 = '15 metros',
  SIZE_30 = '30 metros'
}

export enum HoseDiameter {
  D_1_5 = '1.5 polegadas',
  D_2_5 = '2.5 polegadas'
}

export enum InspectionLevel {
  LEVEL_1 = 1,
  LEVEL_2 = 2,
  LEVEL_3 = 3
}

export interface Company {
  id: string;
  name: string;
  cnpj?: string;
  address?: string;
  enabledModules?: string[]; // ['extinguishers', 'lighting', 'hoses', 'kits']
  createdAt: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  companyIds: string[]; // Supports multiple companies for Admins
  permissions?: {
    modules?: string[]; // For Viewers: ['extinguishers', 'lighting', etc]
    actions?: string[]; // ['read', 'write', 'inspect']
  };
  createdAt: number;
}

export interface Branch {
  id: string;
  companyId: string;
  name: string;
  address?: string;
  createdAt: number;
}

export interface Sector {
  id: string;
  branchId: string;
  name: string;
  createdAt: number;
}

export interface Location {
  id: string;
  sectorId: string;
  name: string;
  createdAt: number;
}

export interface Extinguisher {
  id: string;
  companyId: string;
  branchId?: string;
  sectorId?: string;
  locationId?: string;
  branchName?: string;
  sectorName?: string;
  locationName?: string;
  type: ExtinguisherType;
  capacity: string;
  serialNumber: string;
  manufacturingDate: string;
  location: string; // Keep for backward compatibility or as a full path
  qrCode: string;
  lastInspectionDate?: number;
  nextInspectionDate?: number;
  status: 'active' | 'maintenance' | 'expired';
  createdAt: number;
}

export interface EmergencyLighting {
  id: string;
  companyId: string;
  branchId?: string;
  sectorId?: string;
  locationId?: string;
  branchName?: string;
  sectorName?: string;
  locationName?: string;
  type: LightingType;
  location: string;
  model?: string;
  status: 'active' | 'maintenance' | 'failed';
  lastInspectionDate?: number;
  nextInspectionDate?: number;
  qrCode: string;
  createdAt: number;
}

export interface FireHose {
  id: string;
  companyId: string;
  branchId?: string;
  sectorId?: string;
  locationId?: string;
  branchName?: string;
  sectorName?: string;
  locationName?: string;
  shelterNumber: string; // Numero do abrigo (1, 2, 3...)
  sector: string; 
  location: string;
  hoseQuantity: number; // Quantidade de mangueiras
  type: HoseType;
  size: HoseSize;
  diameter: HoseDiameter;
  nozzleQuantity: number; // Quantidade de esguichos
  storzWrenchQuantity: number; // Quantidade de chaves storzs
  lastHydrostaticTestDate?: number;
  nextHydrostaticTestDate?: number;
  lastInspectionDate?: number;
  nextInspectionDate?: number;
  status: 'active' | 'maintenance' | 'expired';
  qrCode: string;
  createdAt: number;
}

export interface FirstAidKitItem {
  id: string;
  name: string;
  hasExpiration: boolean;
  expirationDate?: number;
}

export interface FirstAidKit {
  id: string;
  companyId: string;
  branchId?: string;
  sectorId?: string;
  locationId?: string;
  branchName?: string;
  sectorName?: string;
  locationName?: string;
  kitNumber: string;
  location: string;
  items: FirstAidKitItem[];
  status: 'active' | 'maintenance' | 'expired';
  lastInspectionDate?: number;
  nextInspectionDate?: number;
  qrCode: string;
  createdAt: number;
}

export interface Inspection {
  id: string;
  targetId: string; // Generic ID for Extinguisher, Lighting, Hose, or First Aid Kit
  targetType: 'extinguisher' | 'lighting' | 'hose' | 'first_aid_kit';
  companyId: string;
  inspectorId: string;
  date: number;
  level?: InspectionLevel;
  itemsChecked: Record<string, boolean>;
  observations?: string;
  status: 'approved' | 'rejected' | 'maintenance_required';
}
