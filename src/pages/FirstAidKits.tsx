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
  HeartPulse,
  ClipboardCheck
} from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Badge } from '@/src/components/ui/Badge';
import { Modal } from '@/src/components/ui/Modal';
import { FirstAidKitForm } from '@/src/components/FirstAidKitForm';
import { QRCodeGenerator } from '@/src/components/QRCodeGenerator';
import { formatDate } from '@/src/lib/utils';
import { getFirstAidKits, addFirstAidKit, updateFirstAidKit, deleteFirstAidKit } from '@/src/services/firebaseService';
import { useAuth } from '@/src/components/AuthContext';
import { FirstAidKit } from '@/src/types';
import { StatusDot } from '@/src/components/ui/StatusDot';
import { useNavigate } from 'react-router-dom';

export const FirstAidKitsPage = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [kits, setKits] = useState<FirstAidKit[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [selectedKit, setSelectedKit] = useState<FirstAidKit | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (profile?.companyIds) {
      const unsubscribe = getFirstAidKits(profile.companyIds, (data) => {
        setKits(data);
      });
      return () => unsubscribe();
    }
  }, [profile?.companyIds]);

  const handleSaveKit = async (data: any) => {
    setIsLoading(true);
    try {
      if (selectedKit) {
        await updateFirstAidKit(selectedKit.id, data);
      } else {
        const qrCode = `${window.location.origin}/scan/kit-${Math.random().toString(36).substring(2, 10)}`;
        await addFirstAidKit({
          ...data,
          qrCode
        });
      }
      setIsAddModalOpen(false);
      setSelectedKit(null);
    } catch (error) {
      console.error('Erro ao salvar kit de primeiros socorros:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteKit = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este kit?')) {
      await deleteFirstAidKit(id);
    }
  };

  const filteredKits = kits.filter(kit => 
    kit.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (kit.sectorName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (kit.kitNumber || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const labels: Record<string, string> = {
      active: 'Completo',
      failed: 'Vencido/Incompleto',
      maintenance: 'Reposição'
    };
    return <StatusDot status={status} label={labels[status] || 'Desconhecido'} />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kits de Primeiros Socorros</h1>
          <p className="text-gray-500">Gerencie a disponibilidade e validade dos kits médicos.</p>
        </div>
        <Button className="w-full md:w-auto" onClick={() => { setSelectedKit(null); setIsAddModalOpen(true); }}>
          <Plus size={20} />
          Novo Kit
        </Button>
      </div>

      <Card className="p-0">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Input 
              placeholder="Buscar por localização ou setor..." 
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
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Kit #</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Setor / Local</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Itens</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Última Inspeção</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Próxima Inspeção</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredKits.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    Nenhum kit encontrado.
                  </td>
                </tr>
              ) : (
                filteredKits.map((kit) => (
                  <tr key={kit.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-rose-100 flex items-center justify-center text-rose-600">
                          <span className="font-bold">{kit.kitNumber}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">Kit Médico</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-gray-900">{kit.sectorName}</p>
                      <p className="text-xs text-gray-500">{kit.locationName}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="info">{kit.items?.length || 0} itens</Badge>
                        {kit.items?.some(i => i.hasExpiration && i.expirationDate && i.expirationDate < Date.now()) && (
                          <Badge variant="danger">Item Vencido</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle2 size={16} className="text-emerald-500" />
                        {kit.lastInspectionDate ? formatDate(kit.lastInspectionDate) : 'Nunca inspecionado'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock size={16} className="text-amber-500" />
                        {kit.nextInspectionDate ? formatDate(kit.nextInspectionDate) : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(kit.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg transition-colors" 
                          title="Realizar Inspeção"
                          onClick={() => navigate('/inspecoes', { state: { targetId: kit.id, targetType: 'first_aid_kit' } })}
                        >
                          <ClipboardCheck size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-primary rounded-lg transition-colors" 
                          title="Gerar QR Code"
                          onClick={() => {
                            setSelectedKit(kit);
                            setIsQRModalOpen(true);
                          }}
                        >
                          <QrCode size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-blue-600 rounded-lg transition-colors" 
                          title="Editar"
                          onClick={() => {
                            setSelectedKit(kit);
                            setIsAddModalOpen(true);
                          }}
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-red-600 rounded-lg transition-colors" 
                          title="Excluir"
                          onClick={() => handleDeleteKit(kit.id)}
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
        onClose={() => { setIsAddModalOpen(false); setSelectedKit(null); }} 
        title={selectedKit ? "Editar Kit" : "Cadastrar Novo Kit"}
        size="lg"
      >
        <FirstAidKitForm 
          initialData={selectedKit} 
          onSubmit={handleSaveKit} 
          isLoading={isLoading} 
        />
      </Modal>

      <Modal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        title="QR Code do Kit"
      >
        {selectedKit && (
          <QRCodeGenerator 
            value={selectedKit.qrCode} 
            title={selectedKit.locationName || selectedKit.location}
            subtitle="Kit de Primeiros Socorros"
          />
        )}
      </Modal>
    </div>
  );
};
