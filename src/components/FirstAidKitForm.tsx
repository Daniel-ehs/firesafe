import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Company, Branch, Sector, Location, UserRole } from '../types';
import { getCompanies, getBranches, getSectors, getLocations } from '../services/firebaseService';
import { useAuth } from './AuthContext';

interface FirstAidKitFormProps {
  initialData?: any;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export const FirstAidKitForm = ({ initialData, onSubmit, isLoading }: FirstAidKitFormProps) => {
  const { profile } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: initialData ? {
      ...initialData,
      lastInspectionDate: initialData.lastInspectionDate ? new Date(initialData.lastInspectionDate).toISOString().split('T')[0] : '',
      nextInspectionDate: initialData.nextInspectionDate ? new Date(initialData.nextInspectionDate).toISOString().split('T')[0] : '',
      items: initialData.items?.map((item: any) => ({
        ...item,
        expirationDate: item.expirationDate ? new Date(item.expirationDate).toISOString().split('T')[0] : ''
      })) || []
    } : {
      companyId: '',
      branchId: '',
      sectorId: '',
      locationId: '',
      kitNumber: '',
      location: '',
      status: 'active',
      items: []
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items"
  });

  const handleFormSubmit = (data: any) => {
    const formattedData = {
      ...data,
      lastInspectionDate: data.lastInspectionDate ? new Date(data.lastInspectionDate).getTime() : null,
      nextInspectionDate: data.nextInspectionDate ? new Date(data.nextInspectionDate).getTime() : null,
      items: data.items.map((item: any) => ({
        ...item,
        expirationDate: item.hasExpiration && item.expirationDate ? new Date(item.expirationDate).getTime() : null
      }))
    };
    onSubmit(formattedData);
  };

  const selectedCompanyId = watch('companyId');
  const selectedBranchId = watch('branchId');
  const selectedSectorId = watch('sectorId');
  const selectedLocationId = watch('locationId');

  useEffect(() => {
    const unsubscribe = getCompanies((data) => {
      if (profile?.role === UserRole.MASTER) {
        setCompanies(data);
      } else {
        setCompanies(data.filter(c => profile?.companyIds.includes(c.id)));
      }
    });
    return () => unsubscribe();
  }, [profile]);

  useEffect(() => {
    if (selectedCompanyId) {
      getBranches(selectedCompanyId, setBranches);
    } else {
      setBranches([]);
    }
    if (!initialData || selectedCompanyId !== initialData.companyId) {
      setValue('branchId', '');
    }
  }, [selectedCompanyId, setValue, initialData]);

  useEffect(() => {
    if (selectedBranchId) {
      getSectors(selectedBranchId, setSectors);
    } else {
      setSectors([]);
    }
    if (!initialData || selectedBranchId !== initialData.branchId) {
      setValue('sectorId', '');
    }
  }, [selectedBranchId, setValue, initialData]);

  useEffect(() => {
    if (selectedSectorId) {
      getLocations(selectedSectorId, setLocations);
    } else {
      setLocations([]);
    }
    if (!initialData || selectedSectorId !== initialData.sectorId) {
      setValue('locationId', '');
    }
  }, [selectedSectorId, setValue, initialData]);

  // Auto-populate location name when locationId changes
  useEffect(() => {
    if (selectedLocationId && locations.length > 0) {
      const loc = locations.find(l => l.id === selectedLocationId);
      const sec = sectors.find(s => s.id === selectedSectorId);
      const bra = branches.find(b => b.id === selectedBranchId);
      
      if (loc && sec) {
        setValue('location', `${bra?.name || ''} > ${sec.name} > ${loc.name}`);
        setValue('locationName', loc.name);
        setValue('sectorName', sec.name);
        setValue('branchName', bra?.name || '');
      }
    }
  }, [selectedLocationId, locations, sectors, branches, selectedSectorId, selectedBranchId, setValue]);

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input 
          label="Número do Kit" 
          placeholder="Ex: 01, 02..." 
          {...register('kitNumber', { required: 'O número do kit é obrigatório' })}
          error={errors.kitNumber?.message as string}
        />
        <Select 
          label="Empresa" 
          options={companies.map(c => ({ value: c.id, label: c.name }))} 
          {...register('companyId', { required: 'A empresa é obrigatória' })}
          error={errors.companyId?.message as string}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Select 
          label="Filial" 
          options={branches.map(b => ({ value: b.id, label: b.name }))} 
          {...register('branchId', { required: 'A filial é obrigatória' })}
          error={errors.branchId?.message as string}
          disabled={!selectedCompanyId}
        />
        <Select 
          label="Setor" 
          options={sectors.map(s => ({ value: s.id, label: s.name }))} 
          {...register('sectorId', { required: 'O setor é obrigatório' })}
          error={errors.sectorId?.message as string}
          disabled={!selectedBranchId}
        />
        <Select 
          label="Local" 
          options={locations.map(l => ({ value: l.id, label: l.name }))} 
          {...register('locationId', { required: 'O local é obrigatório' })}
          error={errors.locationId?.message as string}
          disabled={!selectedSectorId}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input 
          label="Última Inspeção" 
          type="date"
          {...register('lastInspectionDate')}
        />
        <Input 
          label="Próxima Inspeção" 
          type="date"
          {...register('nextInspectionDate')}
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Itens do Kit</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => append({ id: Date.now().toString(), name: '', hasExpiration: false, expirationDate: '' })}>
            <Plus size={16} className="mr-1" /> Adicionar Item
          </Button>
        </div>
        
        {fields.map((field, index) => (
          <div key={field.id} className="p-4 border border-gray-100 rounded-lg bg-gray-50 space-y-3">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <Input 
                  label="Nome do Item" 
                  {...register(`items.${index}.name` as const, { required: 'Nome é obrigatório' })}
                />
              </div>
              <Button type="button" variant="ghost" className="text-red-500 mt-7" onClick={() => remove(index)}>
                <Trash2 size={18} />
              </Button>
            </div>
            
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  {...register(`items.${index}.hasExpiration` as const)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-gray-600">Possui Vencimento?</span>
              </label>
              
              {watch(`items.${index}.hasExpiration`) && (
                <div className="flex-1">
                  <Input 
                    label="Data de Vencimento" 
                    type="date"
                    {...register(`items.${index}.expirationDate` as const, { required: 'Data é obrigatória' })}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Input 
        label="Localização (Auto-preenchido)" 
        placeholder="Selecione Empresa, Filial, Setor e Local" 
        {...register('location', { required: 'A localização é obrigatória' })}
        error={errors.location?.message as string}
        readOnly
      />

      <Select 
        label="Status Inicial" 
        options={[
          { value: 'active', label: 'Completo' },
          { value: 'maintenance', label: 'Reposição Necessária' },
          { value: 'expired', label: 'Vencido/Incompleto' }
        ]} 
        {...register('status')}
      />

      <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
        <Button type="submit" className="w-full md:w-auto" isLoading={isLoading}>
          {initialData ? 'Salvar Alterações' : 'Cadastrar Kit'}
        </Button>
      </div>
    </form>
  );
};
