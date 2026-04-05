import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { HoseType, HoseSize, HoseDiameter, Company, Branch, Sector, Location, UserRole } from '../types';
import { getCompanies, getBranches, getSectors, getLocations } from '../services/firebaseService';
import { useAuth } from './AuthContext';

interface FireHoseFormProps {
  initialData?: any;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export const FireHoseForm = ({ initialData, onSubmit, isLoading }: FireHoseFormProps) => {
  const { profile } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: initialData ? {
      ...initialData,
      lastHydrostaticTestDate: initialData.lastHydrostaticTestDate ? new Date(initialData.lastHydrostaticTestDate).toISOString().split('T')[0] : '',
      nextHydrostaticTestDate: initialData.nextHydrostaticTestDate ? new Date(initialData.nextHydrostaticTestDate).toISOString().split('T')[0] : '',
      lastInspectionDate: initialData.lastInspectionDate ? new Date(initialData.lastInspectionDate).toISOString().split('T')[0] : '',
      nextInspectionDate: initialData.nextInspectionDate ? new Date(initialData.nextInspectionDate).toISOString().split('T')[0] : '',
    } : {
      companyId: '',
      branchId: '',
      sectorId: '',
      locationId: '',
      shelterNumber: '',
      hoseQuantity: 1,
      nozzleQuantity: 1,
      storzWrenchQuantity: 2,
      type: '',
      size: '',
      diameter: '',
      location: '',
      status: 'active'
    }
  });

  const handleFormSubmit = (data: any) => {
    const formattedData = {
      ...data,
      hoseQuantity: Number(data.hoseQuantity),
      nozzleQuantity: Number(data.nozzleQuantity),
      storzWrenchQuantity: Number(data.storzWrenchQuantity),
      lastHydrostaticTestDate: data.lastHydrostaticTestDate ? new Date(data.lastHydrostaticTestDate).getTime() : null,
      nextHydrostaticTestDate: data.nextHydrostaticTestDate ? new Date(data.nextHydrostaticTestDate).getTime() : null,
      lastInspectionDate: data.lastInspectionDate ? new Date(data.lastInspectionDate).getTime() : null,
      nextInspectionDate: data.nextInspectionDate ? new Date(data.nextInspectionDate).getTime() : null,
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
          label="Número do Abrigo" 
          placeholder="Ex: 01, 02..." 
          {...register('shelterNumber', { required: 'O número do abrigo é obrigatório' })}
          error={errors.shelterNumber?.message as string}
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input 
          label="Qtd. Mangueiras" 
          type="number"
          {...register('hoseQuantity', { required: 'Obrigatório' })}
          error={errors.hoseQuantity?.message as string}
        />
        <Input 
          label="Qtd. Esguichos" 
          type="number"
          {...register('nozzleQuantity', { required: 'Obrigatório' })}
          error={errors.nozzleQuantity?.message as string}
        />
        <Input 
          label="Qtd. Chaves Storz" 
          type="number"
          {...register('storzWrenchQuantity', { required: 'Obrigatório' })}
          error={errors.storzWrenchQuantity?.message as string}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Select 
          label="Tipo de Mangueira" 
          options={Object.values(HoseType).map(t => ({ value: t, label: t }))} 
          {...register('type', { required: 'O tipo é obrigatório' })}
          error={errors.type?.message as string}
        />
        <Select 
          label="Comprimento" 
          options={Object.values(HoseSize).map(s => ({ value: s, label: s }))} 
          {...register('size', { required: 'O comprimento é obrigatório' })}
          error={errors.size?.message as string}
        />
        <Select 
          label="Diâmetro" 
          options={Object.values(HoseDiameter).map(d => ({ value: d, label: d }))} 
          {...register('diameter', { required: 'O diâmetro é obrigatório' })}
          error={errors.diameter?.message as string}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input 
          label="Último Teste Hidrostático" 
          type="date"
          {...register('lastHydrostaticTestDate')}
        />
        <Input 
          label="Próximo Teste Hidrostático" 
          type="date"
          {...register('nextHydrostaticTestDate')}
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
          { value: 'active', label: 'Operacional' },
          { value: 'maintenance', label: 'Manutenção' },
          { value: 'failed', label: 'Falha' }
        ]} 
        {...register('status')}
      />

      <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
        <Button type="submit" className="w-full md:w-auto" isLoading={isLoading}>
          {initialData ? 'Salvar Alterações' : 'Cadastrar Mangueira'}
        </Button>
      </div>
    </form>
  );
};
