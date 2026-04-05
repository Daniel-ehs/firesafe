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
  Waves,
  ClipboardCheck
} from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Badge } from '@/src/components/ui/Badge';
import { Modal } from '@/src/components/ui/Modal';
import { FireHoseForm } from '@/src/components/FireHoseForm';
import { QRCodeGenerator } from '@/src/components/QRCodeGenerator';
import { formatDate } from '@/src/lib/utils';
import { getFireHoses, addFireHose, updateFireHose, deleteFireHose } from '@/src/services/firebaseService';
import { useAuth } from '@/src/components/AuthContext';
import { FireHose } from '@/src/types';
import { StatusDot } from '@/src/components/ui/StatusDot';
import { useNavigate } from 'react-router-dom';

export const FireHosesPage = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [hoses, setHoses] = useState<FireHose[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [selectedHose, setSelectedHose] = useState<FireHose | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (profile?.companyIds) {
      const unsubscribe = getFireHoses(profile.companyIds, (data) => {
        setHoses(data);
      });
      return () => unsubscribe();
    }
  }, [profile?.companyIds]);

  const handleSaveHose = async (data: any) => {
    setIsLoading(true);
    try {
      if (selectedHose) {
        await updateFireHose(selectedHose.id, data);
      } else {
        const qrCode = `${window.location.origin}/scan/hose-${Math.random().toString(36).substring(2, 10)}`;
        await addFireHose({
          ...data,
          qrCode
        });
      }
      setIsAddModalOpen(false);
      setSelectedHose(null);
    } catch (error) {
      console.error('Erro ao salvar hidrante/mangueira:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteHose = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta mangueira?')) {
      await deleteFireHose(id);
    }
  };

  const filteredHoses = hoses.filter(hose => 
    hose.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hose.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (hose.sectorName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (hose.shelterNumber || '').toLowerCase().includes(searchTerm.toLowerCase())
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
          <h1 className="text-2xl font-bold text-gray-900">Hidrantes e Mangueiras</h1>
          <p className="text-gray-500">Gerencie o sistema de combate a incêndio por água.</p>
        </div>
        <Button className="w-full md:w-auto" onClick={() => { setSelectedHose(null); setIsAddModalOpen(true); }}>
          <Plus size={20} />
          Novo Hidrante/Mangueira
        </Button>
      </div>

      <Card className="p-0">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Input 
              placeholder="Buscar por localização, tipo ou setor..." 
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
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Abrigo</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Setor / Local</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Mangueiras</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Especificações</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Teste Hidrostático</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Acessórios</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Inspeção</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredHoses.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-gray-500">
                    Nenhuma mangueira encontrada.
                  </td>
                </tr>
              ) : (
                filteredHoses.map((hose) => (
                  <tr key={hose.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                          <span className="font-bold">{hose.shelterNumber}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-gray-900">{hose.sectorName}</p>
                      <p className="text-xs text-gray-500">{hose.locationName}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="info">{hose.hoseQuantity} un</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-medium text-gray-700">{hose.diameter}</p>
                      <p className="text-[10px] text-gray-500">{hose.size}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="text-[10px] text-gray-400 uppercase">Último: {hose.lastHydrostaticTestDate ? formatDate(hose.lastHydrostaticTestDate) : '-'}</p>
                        <p className="text-[10px] text-gray-400 uppercase">Próximo: {hose.nextHydrostaticTestDate ? formatDate(hose.nextHydrostaticTestDate) : '-'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="text-xs text-gray-600">Esguichos: {hose.nozzleQuantity}</p>
                        <p className="text-xs text-gray-600">Chaves: {hose.storzWrenchQuantity}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-[10px] text-gray-600">
                          <CheckCircle2 size={12} className="text-emerald-500" />
                          {hose.lastInspectionDate ? formatDate(hose.lastInspectionDate) : 'N/A'}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-600">
                          <Clock size={12} className="text-amber-500" />
                          {hose.nextInspectionDate ? formatDate(hose.nextInspectionDate) : 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(hose.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg transition-colors" 
                          title="Realizar Inspeção"
                          onClick={() => navigate('/inspecoes', { state: { targetId: hose.id, targetType: 'hose' } })}
                        >
                          <ClipboardCheck size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-primary rounded-lg transition-colors" 
                          title="Gerar QR Code"
                          onClick={() => {
                            setSelectedHose(hose);
                            setIsQRModalOpen(true);
                          }}
                        >
                          <QrCode size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-blue-600 rounded-lg transition-colors" 
                          title="Editar"
                          onClick={() => {
                            setSelectedHose(hose);
                            setIsAddModalOpen(true);
                          }}
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-red-600 rounded-lg transition-colors" 
                          title="Excluir"
                          onClick={() => handleDeleteHose(hose.id)}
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
        onClose={() => { setIsAddModalOpen(false); setSelectedHose(null); }} 
        title={selectedHose ? "Editar Hidrante/Mangueira" : "Cadastrar Novo Hidrante/Mangueira"}
        size="lg"
      >
        <FireHoseForm 
          initialData={selectedHose} 
          onSubmit={handleSaveHose} 
          isLoading={isLoading} 
        />
      </Modal>

      <Modal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        title="QR Code do Hidrante"
      >
        {selectedHose && (
          <QRCodeGenerator 
            value={selectedHose.qrCode} 
            title={selectedHose.locationName || selectedHose.location}
            subtitle={selectedHose.type}
          />
        )}
      </Modal>
    </div>
  );
};
