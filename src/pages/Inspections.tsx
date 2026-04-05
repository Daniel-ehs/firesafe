import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  FileText,
  Calendar,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Waves,
  Flame,
  Briefcase
} from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Badge } from '@/src/components/ui/Badge';
import { Modal } from '@/src/components/ui/Modal';
import { InspectionForm } from '@/src/components/InspectionForm';
import { formatDate } from '@/src/lib/utils';
import { getInspectionsByCompany, addInspection, getExtinguishers, getEmergencyLighting, getFireHoses, getFirstAidKits } from '@/src/services/firebaseService';
import { useAuth } from '@/src/components/AuthContext';
import { Inspection } from '@/src/types';
import { useLocation } from 'react-router-dom';
import { StatusDot } from '@/src/components/ui/StatusDot';

import { QRScanner } from '@/src/components/QRScanner';

export const Inspections = () => {
  const { profile } = useAuth();
  const location = useLocation();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualSearchTerm, setManualSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [initialTarget, setInitialTarget] = useState<{ id: string, type: string } | null>(null);

  const [extinguishers, setExtinguishers] = useState<any[]>([]);
  const [lights, setLights] = useState<any[]>([]);
  const [hoses, setHoses] = useState<any[]>([]);
  const [kits, setKits] = useState<any[]>([]);

  useEffect(() => {
    if (profile?.companyIds) {
      const companyIds = profile.companyIds;
      getExtinguishers(companyIds, setExtinguishers);
      getEmergencyLighting(companyIds, setLights);
      getFireHoses(companyIds, setHoses);
      getFirstAidKits(companyIds, setKits);
    }
  }, [profile?.companyIds]);

  useEffect(() => {
    if (location.state && (location.state as any).targetId) {
      setInitialTarget({
        id: (location.state as any).targetId,
        type: (location.state as any).targetType
      });
      setIsAddModalOpen(true);
    }
  }, [location.state]);

  useEffect(() => {
    if (profile?.companyIds) {
      const unsubscribe = getInspectionsByCompany(profile.companyIds, (data) => {
        setInspections(data);
      });
      return () => unsubscribe();
    }
  }, [profile?.companyIds]);

  const handleAddInspection = async (data: any) => {
    if (!profile?.companyIds || profile.companyIds.length === 0 || !profile?.uid) return;
    setIsLoading(true);
    try {
      await addInspection({
        ...data,
        companyId: profile.companyIds[0], // Default to first company
        inspectorId: profile.uid,
        inspectorName: profile.displayName || 'Inspetor',
        date: Date.now()
      });
      setIsAddModalOpen(false);
      setInitialTarget(null);
    } catch (error) {
      console.error('Erro ao adicionar inspeção:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScan = (decodedText: string) => {
    try {
      const [type, id] = decodedText.split(':');
      if (type && id) {
        setInitialTarget({ id, type });
        setIsScannerOpen(false);
        setIsAddModalOpen(true);
      } else {
        setInitialTarget({ id: decodedText, type: 'extinguisher' }); 
        setIsScannerOpen(false);
        setIsAddModalOpen(true);
      }
    } catch (err) {
      console.error('Erro ao processar QR Code:', err);
    }
  };

  const handleManualSelect = () => {
    setIsScannerOpen(false);
    setIsManualModalOpen(true);
  };

  const handleDeviceSelect = (id: string, type: string) => {
    setInitialTarget({ id, type });
    setIsManualModalOpen(false);
    setManualSearchTerm('');
    setIsAddModalOpen(true);
  };

  const filteredExtinguishers = extinguishers.filter(e => 
    e.serialNumber?.toLowerCase().includes(manualSearchTerm.toLowerCase()) ||
    e.location?.toLowerCase().includes(manualSearchTerm.toLowerCase())
  );

  const filteredLights = lights.filter(l => 
    l.type?.toLowerCase().includes(manualSearchTerm.toLowerCase()) ||
    l.location?.toLowerCase().includes(manualSearchTerm.toLowerCase())
  );

  const filteredHoses = hoses.filter(h => 
    h.sector?.toLowerCase().includes(manualSearchTerm.toLowerCase()) ||
    h.location?.toLowerCase().includes(manualSearchTerm.toLowerCase())
  );

  const filteredKits = kits.filter(k => 
    k.location?.toLowerCase().includes(manualSearchTerm.toLowerCase())
  );

  const filteredInspections = inspections.filter(ins => 
    (ins as any).targetLabel?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (ins as any).inspectorName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTargetIcon = (type: string) => {
    switch (type) {
      case 'extinguisher': return <Flame size={18} className="text-primary" />;
      case 'lighting': return <Lightbulb size={18} className="text-amber-500" />;
      case 'hose': return <Waves size={18} className="text-blue-500" />;
      case 'first_aid_kit': return <Briefcase size={18} className="text-emerald-500" />;
      default: return <ShieldCheck size={18} />;
    }
  };

  const getStatusBadge = (status: string) => {
    const labels: Record<string, string> = {
      approved: 'Aprovado',
      rejected: 'Reprovado',
      maintenance_required: 'Manutenção'
    };
    return <StatusDot status={status} label={labels[status] || 'Desconhecido'} />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inspeções</h1>
          <p className="text-gray-500">Histórico completo de inspeções realizadas.</p>
        </div>
        <Button className="w-full md:w-auto h-12 shadow-lg shadow-primary/20" onClick={() => setIsScannerOpen(true)}>
          <Plus size={20} />
          Nova Inspeção
        </Button>
      </div>

      <Card className="p-0">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Input 
              placeholder="Buscar por extintor, inspetor ou status..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Search size={18} />}
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter size={18} />
            Filtros
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Equipamento</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Inspetor</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Data</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Info</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredInspections.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Nenhuma inspeção encontrada.
                  </td>
                </tr>
              ) : (
                filteredInspections.map((ins) => (
                  <tr key={ins.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center">
                          {getTargetIcon(ins.targetType)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{(ins as any).targetLabel}</p>
                          <p className="text-[10px] text-gray-500 capitalize">{ins.targetType}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <User size={16} className="text-gray-400" />
                        {(ins as any).inspectorName}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar size={16} className="text-gray-400" />
                        {formatDate(ins.date)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {ins.targetType === 'extinguisher' ? (
                        <Badge variant="info">Nível {ins.level}</Badge>
                      ) : (
                        <span className="text-xs text-gray-400">Rotina</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(ins.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 text-gray-400 hover:text-primary rounded-lg transition-colors" title="Ver Relatório">
                          <FileText size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        title="Escaneie o QR Code do Item"
        size="md"
      >
        <QRScanner 
          onScan={handleScan} 
          onClose={() => setIsScannerOpen(false)} 
          onManualSelect={handleManualSelect} 
        />
      </Modal>

      <Modal
        isOpen={isManualModalOpen}
        onClose={() => { setIsManualModalOpen(false); setManualSearchTerm(''); }}
        title="Selecionar Equipamento Manualmente"
        size="lg"
      >
        <div className="space-y-6 p-2 max-h-[70vh] overflow-y-auto">
          <div className="sticky top-0 bg-white pt-2 pb-4 z-10">
            <Input 
              placeholder="Pesquisar por número de série, local ou setor..." 
              value={manualSearchTerm}
              onChange={(e) => setManualSearchTerm(e.target.value)}
              icon={<Search size={18} />}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Extinguishers */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-400 uppercase flex items-center gap-2">
                <Flame size={16} className="text-primary" />
                Extintores ({filteredExtinguishers.length})
              </h4>
              <div className="space-y-2">
                {filteredExtinguishers.map(e => (
                  <button
                    key={e.id}
                    onClick={() => handleDeviceSelect(e.id, 'extinguisher')}
                    className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-primary/30 hover:bg-primary/5 transition-all group"
                  >
                    <p className="text-sm font-bold text-gray-900 group-hover:text-primary">{e.serialNumber}</p>
                    <p className="text-xs text-gray-500">{e.location}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Lighting */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-400 uppercase flex items-center gap-2">
                <Lightbulb size={16} className="text-amber-500" />
                Luminárias ({filteredLights.length})
              </h4>
              <div className="space-y-2">
                {filteredLights.map(l => (
                  <button
                    key={l.id}
                    onClick={() => handleDeviceSelect(l.id, 'lighting')}
                    className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-amber-300 hover:bg-amber-50 transition-all group"
                  >
                    <p className="text-sm font-bold text-gray-900 group-hover:text-amber-600">{l.type}</p>
                    <p className="text-xs text-gray-500">{l.location}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Hoses */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-400 uppercase flex items-center gap-2">
                <Waves size={16} className="text-blue-500" />
                Hidrantes ({filteredHoses.length})
              </h4>
              <div className="space-y-2">
                {filteredHoses.map(h => (
                  <button
                    key={h.id}
                    onClick={() => handleDeviceSelect(h.id, 'hose')}
                    className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-blue-300 hover:bg-blue-50 transition-all group"
                  >
                    <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600">{h.sector}</p>
                    <p className="text-xs text-gray-500">{h.location}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Kits */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-400 uppercase flex items-center gap-2">
                <Briefcase size={16} className="text-emerald-500" />
                Kits 1º Socorros ({filteredKits.length})
              </h4>
              <div className="space-y-2">
                {filteredKits.map(k => (
                  <button
                    key={k.id}
                    onClick={() => handleDeviceSelect(k.id, 'first_aid_kit')}
                    className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-emerald-300 hover:bg-emerald-50 transition-all group"
                  >
                    <p className="text-sm font-bold text-gray-900 group-hover:text-emerald-600">Kit {k.location}</p>
                    <p className="text-xs text-gray-500">{k.location}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => { setIsAddModalOpen(false); setInitialTarget(null); }}
        title="Checklist de Inspeção"
        size="lg"
      >
        <InspectionForm 
          onSubmit={handleAddInspection} 
          isLoading={isLoading} 
          targetId={initialTarget?.id}
          targetType={initialTarget?.type as any}
        />
      </Modal>
    </div>
  );
};
