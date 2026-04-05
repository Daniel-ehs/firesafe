import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  QrCode, 
  Edit, 
  Trash2,
  CheckCircle2,
  Clock,
  Lightbulb,
  AlertCircle,
  ClipboardCheck
} from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Badge } from '@/src/components/ui/Badge';
import { Modal } from '@/src/components/ui/Modal';
import { LightingForm } from '@/src/components/LightingForm';
import { QRCodeGenerator } from '@/src/components/QRCodeGenerator';
import { formatDate } from '@/src/lib/utils';
import { getEmergencyLighting, addEmergencyLighting, updateEmergencyLighting, deleteEmergencyLighting } from '@/src/services/firebaseService';
import { useAuth } from '@/src/components/AuthContext';
import { EmergencyLighting, LightingType } from '@/src/types';
import { StatusDot } from '@/src/components/ui/StatusDot';
import { useNavigate } from 'react-router-dom';

export const EmergencyLightingPage = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [lights, setLights] = useState<EmergencyLighting[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [selectedLight, setSelectedLight] = useState<EmergencyLighting | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (profile?.companyIds) {
      const unsubscribe = getEmergencyLighting(profile.companyIds, (data) => {
        setLights(data);
      });
      return () => unsubscribe();
    }
  }, [profile?.companyIds]);

  const handleSaveLight = async (data: any) => {
    setIsLoading(true);
    try {
      if (selectedLight) {
        await updateEmergencyLighting(selectedLight.id, data);
      } else {
        const qrCode = `${window.location.origin}/scan/light-${Math.random().toString(36).substring(2, 10)}`;
        await addEmergencyLighting({
          ...data,
          qrCode
        });
      }
      setIsAddModalOpen(false);
      setSelectedLight(null);
    } catch (error) {
      console.error('Erro ao salvar luminária:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLight = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta luminária?')) {
      await deleteEmergencyLighting(id);
    }
  };

  const filteredLights = lights.filter(light => 
    light.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    light.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (light.model && light.model.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (light.sectorName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const labels: Record<string, string> = {
      active: 'Operacional',
      failed: 'Falha',
      maintenance: 'Manutenção'
    };
    return <StatusDot status={status} label={labels[status] || 'Desconhecido'} />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Luminárias de Emergência</h1>
          <p className="text-gray-500">Gerencie e teste o sistema de iluminação de emergência.</p>
        </div>
        <Button className="w-full md:w-auto" onClick={() => { setSelectedLight(null); setIsAddModalOpen(true); }}>
          <Plus size={20} />
          Nova Luminária
        </Button>
      </div>

      <Card className="p-0">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Input 
              placeholder="Buscar por localização, tipo, modelo ou setor..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Search size={18} />}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Luminária</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Local</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Setor</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Última Inspeção</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Próxima Inspeção</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredLights.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    Nenhuma luminária encontrada.
                  </td>
                </tr>
              ) : (
                filteredLights.map((light) => (
                  <tr key={light.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
                          <Lightbulb size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{light.type}</p>
                          <p className="text-xs text-gray-500">{light.model || 'Modelo não inf.'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700">{light.locationName || light.location}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700">{light.sectorName || '-'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle2 size={16} className="text-emerald-500" />
                        {light.lastInspectionDate ? formatDate(light.lastInspectionDate) : 'Nunca testado'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock size={16} className="text-amber-500" />
                        {light.nextInspectionDate ? formatDate(light.nextInspectionDate) : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(light.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg transition-colors" 
                          title="Realizar Inspeção"
                          onClick={() => navigate('/inspecoes', { state: { targetId: light.id, targetType: 'lighting' } })}
                        >
                          <ClipboardCheck size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-primary rounded-lg transition-colors" 
                          title="Gerar QR Code"
                          onClick={() => {
                            setSelectedLight(light);
                            setIsQRModalOpen(true);
                          }}
                        >
                          <QrCode size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-blue-600 rounded-lg transition-colors" 
                          title="Editar"
                          onClick={() => {
                            setSelectedLight(light);
                            setIsAddModalOpen(true);
                          }}
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-red-600 rounded-lg transition-colors" 
                          title="Excluir"
                          onClick={() => handleDeleteLight(light.id)}
                        >
                          <Trash2 size={18} />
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

      {/* Modals */}
      <Modal 
        isOpen={isAddModalOpen} 
        onClose={() => { setIsAddModalOpen(false); setSelectedLight(null); }} 
        title={selectedLight ? "Editar Luminária" : "Cadastrar Nova Luminária"}
        size="lg"
      >
        <LightingForm 
          initialData={selectedLight} 
          onSubmit={handleSaveLight} 
          isLoading={isLoading} 
        />
      </Modal>

      <Modal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        title="QR Code da Luminária"
      >
        {selectedLight && (
          <QRCodeGenerator 
            value={selectedLight.qrCode} 
            title={selectedLight.locationName || selectedLight.location}
            subtitle={selectedLight.type}
          />
        )}
      </Modal>
    </div>
  );
};
