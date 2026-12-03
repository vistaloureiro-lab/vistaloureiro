
export interface Project {
  id: string;
  name: string;
  category: 'Summer' | 'Winter' | 'Special Edition' | 'Basics';
  status: 'In Design' | 'Prototyping' | 'Production' | 'Shipped';
  lastUpdated: string;
}

export interface DriveFile {
  id: string;
  name: string;
  type: 'folder' | 'pdf' | 'image' | 'sheet';
  updatedAt: string;
  size?: string;
  url?: string; // Para imagens em base64
}

export interface InventoryItem {
  id: string;
  material: string;
  quantity: number;
  unit: string;
  status: 'Critical' | 'Sufficient' | 'Low';
}

export interface OSForm {
  id: string;
  cliente: string;
  colegioEmpresa: string;
  contato: string;
  produtos: string; 
  detalhesTecnicos: string;
  tiposProdutos: string[];
  status: string;
  prazo: string;
  vendedor: string;
  fichaTecnica: string | null;
  timestamp: number;
}

export type FabricOptionId = 'piquet_algodao' | 'dry_180';

export interface FabricCalculationRecord {
  id: string;
  fabricId: FabricOptionId;
  fabricLabel: string;
  camisetas: number;
  babylooks: number;
  camisetaMeters: number;
  babylookMeters: number;
  totalMeters: number;
  referenceNote?: string;
  timestamp: number;
}

