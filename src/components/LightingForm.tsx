import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { LightingType, Company, Branch, Sector, Location, UserRole } from '../types';
import { getCompanies, getBranches, getSectors, getLocations } from '../services/firebaseService';
import { useAuth } from './AuthContext';

interface LightingFormProps {
  initialData?: any;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export const LightingForm = ({ initialData, onSubmit, isLoading }: LightingFormProps) => {
  const { profile } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: initialData || {
      companyId: '',
      branchId: '',
      sectorId: '',
      locationId: '',
      type: '',
      model: '',
      location: '',
      status: 'active'
    }
  });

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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select 
          label="Empresa" 
          options={companies.map(c => ({ value: c.id, label: c.name }))} 
          {...register('companyId', { required: 'A empresa é obrigatória' })}
          error={errors.companyId?.message as string}
        />
        <Select 
          label="Filial" 
          options={branches.map(b => ({ value: b.id, label: b.name }))} 
          {...register('branchId', { required: 'A filial é obrigatória' })}
          error={errors.branchId?.message as string}
          disabled={!selectedCompanyId}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        <Select 
          label="Tipo de Luminária" 
          options={Object.values(LightingType).map(t => ({ value: t, label: t }))} 
          {...register('type', { required: 'O tipo é obrigatório' })}
          error={errors.type?.message as string}
        />
        <Input 
          label="Modelo/Marca" 
          placeholder="Ex: Intelbras LEA 30" 
          {...register('model')}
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
          {initialData ? 'Salvar Alterações' : 'Cadastrar Luminária'}
        </Button>
      </div>
    </form>
  );
};
