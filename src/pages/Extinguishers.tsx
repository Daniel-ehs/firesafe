import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  QrCode, 
  Eye, 
  Edit, 
  Trash2,
  AlertCircle,
  CheckCircle2,
  Clock,
  ClipboardCheck
} from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Badge } from '@/src/components/ui/Badge';
import { Modal } from '@/src/components/ui/Modal';
import { ExtinguisherForm } from '@/src/components/ExtinguisherForm';
import { QRCodeGenerator } from '@/src/components/QRCodeGenerator';
import { formatDate } from '@/src/lib/utils';
import { getExtinguishers, addExtinguisher, updateExtinguisher, deleteExtinguisher } from '@/src/services/firebaseService';
import { useAuth } from '@/src/components/AuthContext';
import { Extinguisher } from '@/src/types';
import { useNavigate } from 'react-router-dom';
import { StatusDot } from '@/src/components/ui/StatusDot';

export const Extinguishers = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [extinguishers, setExtinguishers] = useState<Extinguisher[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [selectedExt, setSelectedExt] = useState<Extinguisher | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (profile?.companyIds) {
      const unsubscribe = getExtinguishers(profile.companyIds, (data) => {
        setExtinguishers(data);
      });
      return () => unsubscribe();
    }
  }, [profile?.companyIds]);

  const handleAddExtinguisher = async (data: any) => {
    setIsLoading(true);
    try {
      if (selectedExt) {
        await updateExtinguisher(selectedExt.id, data);
      } else {
        const qrCode = `${window.location.origin}/scan/ext-${Math.random().toString(36).substring(2, 10)}`;
        await addExtinguisher({
          ...data,
          qrCode
        });
      }
      setIsAddModalOpen(false);
      setSelectedExt(null);
    } catch (error) {
      console.error('Erro ao salvar extintor:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteExtinguisher = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este extintor?')) {
      await deleteExtinguisher(id);
    }
  };

  const filteredExtinguishers = extinguishers.filter(ext => 
    ext.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ext.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ext.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (ext.sectorName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const labels: Record<string, string> = {
      active: 'Ativo',
      expired: 'Vencido',
      maintenance: 'Manutenção'
    };
    return <StatusDot status={status} label={labels[status] || 'Desconhecido'} />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Extintores</h1>
          <p className="text-gray-500">Gerencie todos os extintores da sua empresa.</p>
        </div>
        <Button className="w-full md:w-auto" onClick={() => { setSelectedExt(null); setIsAddModalOpen(true); }}>
          <Plus size={20} />
          Novo Extintor
        </Button>
      </div>

      <Card className="p-0">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Input 
              placeholder="Buscar por série, tipo ou localização..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Search size={18} />}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Filter size={18} />
              Filtros
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Chassi</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Local</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Setor</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Última Inspeção</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Próxima Inspeção</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredExtinguishers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    Nenhum extintor encontrado.
                  </td>
                </tr>
              ) : (
                filteredExtinguishers.map((ext) => (
                  <tr key={ext.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {ext.type}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{ext.serialNumber}</p>
                          <p className="text-xs text-gray-500">{ext.capacity}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700">{ext.locationName || ext.location}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700">{ext.sectorName || '-'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle2 size={16} className="text-emerald-500" />
                        {ext.lastInspectionDate ? formatDate(ext.lastInspectionDate) : 'Nenhuma'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock size={16} className={ext.status === 'expired' ? 'text-red-500' : 'text-amber-500'} />
                        {ext.nextInspectionDate ? formatDate(ext.nextInspectionDate) : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(ext.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg transition-colors" 
                          title="Realizar Inspeção"
                          onClick={() => navigate('/inspecoes', { state: { targetId: ext.id, targetType: 'extinguisher' } })}
                        >
                          <ClipboardCheck size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-primary rounded-lg transition-colors" 
                          title="Gerar QR Code"
                          onClick={() => {
                            setSelectedExt(ext);
                            setIsQRModalOpen(true);
                          }}
                        >
                          <QrCode size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-blue-600 rounded-lg transition-colors" 
                          title="Editar"
                          onClick={() => {
                            setSelectedExt(ext);
                            setIsAddModalOpen(true);
                          }}
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          className="p-2 text-gray-400 hover:text-red-600 rounded-lg transition-colors" 
                          title="Excluir"
                          onClick={() => handleDeleteExtinguisher(ext.id)}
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
        onClose={() => { setIsAddModalOpen(false); setSelectedExt(null); }} 
        title={selectedExt ? "Editar Extintor" : "Cadastrar Novo Extintor"}
        size="lg"
      >
        <ExtinguisherForm 
          initialData={selectedExt} 
          onSubmit={handleAddExtinguisher} 
          isLoading={isLoading} 
        />
      </Modal>

      <Modal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        title="QR Code do Extintor"
      >
        {selectedExt && (
          <QRCodeGenerator 
            value={selectedExt.qrCode} 
            title={selectedExt.serialNumber}
            subtitle={`${selectedExt.type} - ${selectedExt.capacity}`}
          />
        )}
      </Modal>
    </div>
  );
};
