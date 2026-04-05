import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { INSPECTION_LEVELS, INSPECTION_ITEMS_EXTINGUISHER, INSPECTION_ITEMS_LIGHTING, INSPECTION_ITEMS_HOSE, INSPECTION_ITEMS_FIRST_AID } from '../constants';
import { InspectionLevel, Extinguisher, EmergencyLighting, FireHose, FirstAidKit } from '../types';
import { getExtinguishers, getEmergencyLighting, getFireHoses, getFirstAidKits } from '../services/firebaseService';
import { useAuth } from './AuthContext';

interface InspectionFormProps {
  targetId?: string;
  targetType?: 'extinguisher' | 'lighting' | 'hose' | 'first_aid_kit';
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

import { CheckCircle2, AlertCircle, Info, ClipboardCheck, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

export const InspectionForm = ({ targetId: initialTargetId, targetType: initialTargetType, onSubmit, isLoading }: InspectionFormProps) => {
  const { profile } = useAuth();
  const [extinguishers, setExtinguishers] = useState<Extinguisher[]>([]);
  const [lights, setLights] = useState<EmergencyLighting[]>([]);
  const [hoses, setHoses] = useState<FireHose[]>([]);
  const [kits, setKits] = useState<FirstAidKit[]>([]);
  
  const [itemsChecked, setItemsChecked] = useState<Record<string, { status: boolean | null, reason?: string }>>({});

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      targetType: initialTargetType || 'extinguisher',
      targetId: initialTargetId || '',
      level: '',
      observations: '',
      status: ''
    }
  });

  const selectedType = watch('targetType');

  useEffect(() => {
    if (profile?.companyIds && profile.companyIds.length > 0) {
      const companyIds = profile.companyIds;
      if (selectedType === 'extinguisher') {
        const unsubscribe = getExtinguishers(companyIds, setExtinguishers);
        return () => unsubscribe();
      } else if (selectedType === 'lighting') {
        const unsubscribe = getEmergencyLighting(companyIds, setLights);
        return () => unsubscribe();
      } else if (selectedType === 'hose') {
        const unsubscribe = getFireHoses(companyIds, setHoses);
        return () => unsubscribe();
      } else if (selectedType === 'first_aid_kit') {
        const unsubscribe = getFirstAidKits(companyIds, setKits);
        return () => unsubscribe();
      }
    }
  }, [profile?.companyIds, selectedType]);

  useEffect(() => {
    let items: string[] = [];
    if (selectedType === 'extinguisher') items = INSPECTION_ITEMS_EXTINGUISHER;
    else if (selectedType === 'lighting') items = INSPECTION_ITEMS_LIGHTING;
    else if (selectedType === 'hose') items = INSPECTION_ITEMS_HOSE;
    else if (selectedType === 'first_aid_kit') items = INSPECTION_ITEMS_FIRST_AID;
    
    // Initialize all items as null (blank)
    setItemsChecked(items.reduce((acc, item) => ({ ...acc, [item]: { status: null } }), {}));
  }, [selectedType]);

  const handleItemToggle = (item: string, value: boolean) => {
    setItemsChecked(prev => ({ 
      ...prev, 
      [item]: { ...prev[item], status: value } 
    }));
  };

  const handleReasonChange = (item: string, reason: string) => {
    setItemsChecked(prev => ({
      ...prev,
      [item]: { ...prev[item], reason }
    }));
  };

  const onFormSubmit = (data: any) => {
    const items = Object.values(itemsChecked) as { status: boolean | null, reason?: string }[];
    // Check if all items are filled
    const allFilled = items.every(val => val.status !== null);
    if (!allFilled) {
      alert('Por favor, preencha todos os itens do checklist.');
      return;
    }

    // Check if all NC items have reasons
    const missingReasons = (Object.entries(itemsChecked) as [string, { status: boolean | null, reason?: string }][]).some(([_, val]) => val.status === false && !val.reason?.trim());
    if (missingReasons) {
      alert('Por favor, descreva o motivo para todos os itens marcados como NC (Não Conforme).');
      return;
    }

    let targetLabel = '';
    if (data.targetType === 'extinguisher') {
      targetLabel = extinguishers.find(e => e.id === data.targetId)?.serialNumber || '';
    } else if (data.targetType === 'lighting') {
      targetLabel = lights.find(l => l.id === data.targetId)?.location || '';
    } else if (data.targetType === 'hose') {
      targetLabel = hoses.find(h => h.id === data.targetId)?.sector || '';
    } else if (data.targetType === 'first_aid_kit') {
      targetLabel = kits.find(k => k.id === data.targetId)?.location || '';
    }

    onSubmit({
      ...data,
      targetLabel,
      itemsChecked,
      date: Date.now()
    });
  };

  const getTargetOptions = () => {
    if (selectedType === 'extinguisher') {
      return extinguishers.map(e => ({ value: e.id, label: `${e.serialNumber} - ${e.location}` }));
    } else if (selectedType === 'lighting') {
      return lights.map(l => ({ value: l.id, label: `${l.type} - ${l.location}` }));
    } else if (selectedType === 'hose') {
      return hoses.map(h => ({ value: h.id, label: `${h.sector} - ${h.location}` }));
    } else if (selectedType === 'first_aid_kit') {
      return kits.map(k => ({ value: k.id, label: `Kit - ${k.location}` }));
    }
    return [];
  };

  const currentItems = selectedType === 'extinguisher' 
    ? INSPECTION_ITEMS_EXTINGUISHER 
    : selectedType === 'lighting' 
      ? INSPECTION_ITEMS_LIGHTING 
      : selectedType === 'hose'
        ? INSPECTION_ITEMS_HOSE
        : INSPECTION_ITEMS_FIRST_AID;

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
      <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <ClipboardCheck className="text-primary" size={20} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Dados do Equipamento</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Select 
            label="Tipo de Equipamento" 
            options={[
              { value: 'extinguisher', label: 'Extintor' },
              { value: 'lighting', label: 'Luminária' },
              { value: 'hose', label: 'Hidrante/Mangueira' },
              { value: 'first_aid_kit', label: 'Kit 1º Socorros' }
            ]} 
            {...register('targetType', { required: 'O tipo é obrigatório' })}
            disabled={!!initialTargetType}
          />

          <Select 
            label="Selecionar Equipamento" 
            options={getTargetOptions()} 
            {...register('targetId', { required: 'O equipamento é obrigatório' })}
            error={errors.targetId?.message as string}
            disabled={!!initialTargetId}
          />
        </div>

        {selectedType === 'extinguisher' && (
          <div className="max-w-xs">
            <Select 
              label="Nível da Inspeção" 
              options={INSPECTION_LEVELS} 
              {...register('level', { required: 'O nível é obrigatório' })}
              error={errors.level?.message as string}
            />
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <CheckCircle2 className="text-emerald-600" size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Checklist de Verificação</h3>
          </div>
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Itens Obrigatórios</span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {currentItems.map((item) => (
            <div 
              key={item} 
              className={`flex flex-col p-4 rounded-xl border-2 transition-all ${
                itemsChecked[item]?.status === true 
                  ? 'border-emerald-100 bg-emerald-50/30' 
                  : itemsChecked[item]?.status === false
                    ? 'border-red-100 bg-red-50/30'
                    : 'border-gray-100 bg-white'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-md ${
                    itemsChecked[item]?.status === true ? 'bg-emerald-100 text-emerald-600' : 
                    itemsChecked[item]?.status === false ? 'bg-red-100 text-red-600' : 
                    'bg-gray-100 text-gray-400'
                  }`}>
                    {itemsChecked[item]?.status === true ? <CheckCircle2 size={16} /> : 
                     itemsChecked[item]?.status === false ? <ShieldAlert size={16} /> : 
                     <AlertCircle size={16} />}
                  </div>
                  <span className={`text-sm font-medium ${
                    itemsChecked[item]?.status !== null ? 'text-gray-900' : 'text-gray-600'
                  }`}>{item}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleItemToggle(item, true)}
                    className={`flex-1 sm:flex-none px-6 py-2 rounded-lg text-sm font-black transition-all border-2 ${
                      itemsChecked[item]?.status === true 
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-200' 
                        : 'bg-white border-gray-100 text-gray-400 hover:border-emerald-200 hover:text-emerald-500'
                    }`}
                  >
                    C
                  </button>
                  <button
                    type="button"
                    onClick={() => handleItemToggle(item, false)}
                    className={`flex-1 sm:flex-none px-6 py-2 rounded-lg text-sm font-black transition-all border-2 ${
                      itemsChecked[item]?.status === false 
                        ? 'bg-red-500 border-red-500 text-white shadow-md shadow-red-200' 
                        : 'bg-white border-gray-100 text-gray-400 hover:border-red-200 hover:text-red-500'
                    }`}
                  >
                    NC
                  </button>
                </div>
              </div>

              {itemsChecked[item]?.status === false && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4"
                >
                  <textarea
                    placeholder="Descreva o motivo da não conformidade..."
                    className="w-full p-3 bg-white/50 border border-red-200 rounded-xl text-sm text-gray-700 focus:ring-2 focus:ring-red-200 focus:border-red-400 outline-none transition-all resize-none"
                    rows={2}
                    value={itemsChecked[item]?.reason || ''}
                    onChange={(e) => handleReasonChange(item, e.target.value)}
                  />
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-amber-50 rounded-lg">
            <Info className="text-amber-600" size={20} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Observações e Resultado</h3>
        </div>

        <div className="space-y-1">
          <textarea 
            className="w-full min-h-[120px] p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-gray-700 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary/50 outline-none transition-all resize-none" 
            placeholder="Descreva qualquer irregularidade ou observação relevante encontrada durante a inspeção..."
            {...register('observations')}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
          <Select 
            label="Resultado Final" 
            options={[
              { value: '', label: 'Selecione o resultado...' },
              { value: 'approved', label: '✅ Aprovado' },
              { value: 'rejected', label: '❌ Reprovado' },
              { value: 'maintenance_required', label: '⚠️ Necessita Manutenção' }
            ]} 
            {...register('status', { required: 'O resultado é obrigatório' })}
            error={errors.status?.message as string}
          />
          
          <Button type="submit" className="h-12 text-lg font-bold shadow-lg shadow-primary/20" isLoading={isLoading}>
            Finalizar Inspeção
          </Button>
        </div>
      </div>
    </form>
  );
};
