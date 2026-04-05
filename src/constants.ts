import { ExtinguisherType } from './types';

export const COLORS = {
  PRIMARY: '#E11D48', // Rose 600
  SECONDARY: '#F97316', // Orange 500
  DARK: '#1F2937', // Gray 800
  LIGHT: '#F3F4F6', // Gray 100
  WHITE: '#FFFFFF',
  SUCCESS: '#10B981', // Emerald 500
  WARNING: '#F59E0B', // Amber 500
  DANGER: '#EF4444', // Red 500
};

export const EXTINGUISHER_TYPES = [
  { value: ExtinguisherType.ABC, label: 'ABC (Pó Químico)' },
  { value: ExtinguisherType.BC, label: 'BC (Pó Químico)' },
  { value: ExtinguisherType.CO2, label: 'CO2 (Dióxido de Carbono)' },
  { value: ExtinguisherType.FOAM, label: 'Espuma Mecânica' },
  { value: ExtinguisherType.WATER, label: 'Água Pressurizada' },
  { value: ExtinguisherType.CHEMICAL_POWDER, label: 'Pó Químico Especial' },
];

export const INSPECTION_LEVELS = [
  { value: 1, label: 'Nível 1 (Mensal/Trimestral)' },
  { value: 2, label: 'Nível 2 (Anual/Recarga)' },
  { value: 3, label: 'Nível 3 (Quinquenal/Teste Hidrostático)' },
];

export const INSPECTION_ITEMS_EXTINGUISHER = [
  'Lacre íntegro',
  'Pino de segurança presente',
  'Manômetro na faixa verde',
  'Mangueira sem rachaduras',
  'Bico/Difusor desobstruído',
  'Quadro de instruções legível',
  'Pintura sem corrosão',
  'Suporte fixado corretamente',
  'Acesso desobstruído',
  'Sinalização visível',
];

export const INSPECTION_ITEMS_LIGHTING = [
  'Lâmpada/LED funcionando',
  'Bateria carregando',
  'Teste de autonomia (30 min)',
  'Lente sem trincas',
  'Fixação firme',
  'Sinalização de saída visível',
  'Cabo de força íntegro',
  'Acionamento automático ok',
];

export const INSPECTION_ITEMS_HOSE = [
  'Mangueira enrolada corretamente',
  'Esguicho presente e funcional',
  'Chave de hidrante presente',
  'Adaptador presente',
  'Abrigo sem corrosão',
  'Vidro do abrigo íntegro',
  'Sinalização do abrigo ok',
  'Acesso desobstruído',
  'Teste de estanqueidade ok',
  'Vedações das juntas ok',
];

export const INSPECTION_ITEMS_FIRST_AID = [
  'Maleta limpa e íntegra',
  'Itens dentro do prazo de validade',
  'Quantidade de itens conforme lista',
  'Acesso desobstruído',
  'Sinalização visível',
  'Itens lacrados/esterilizados',
];
