import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Info,
  LogIn,
  ClipboardCheck,
  Flame,
  Lightbulb,
  Waves,
  HeartPulse
} from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Badge } from '@/src/components/ui/Badge';
import { useAuth } from '@/src/components/AuthContext';
import { 
  getExtinguisherById, 
  getEmergencyLightingById, 
  getFireHoseById, 
  getFirstAidKitById 
} from '@/src/services/firebaseService';
import { formatDate } from '@/src/lib/utils';

export const ScanPage = () => {
  const { equipmentInfo } = useParams<{ equipmentInfo: string }>();
  const { user, isAuthReady } = useAuth();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState<any>(null);
  const [type, setType] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEquipment = async () => {
      if (!equipmentInfo) return;

      const parts = equipmentInfo.split('-');
      if (parts.length < 2) {
        setError('QR Code inválido');
        setLoading(false);
        return;
      }

      const equipmentType = parts[0];
      const id = parts.slice(1).join('-');
      setType(equipmentType);

      try {
        let data = null;
        switch (equipmentType) {
          case 'ext':
            data = await getExtinguisherById(id);
            break;
          case 'light':
            data = await getEmergencyLightingById(id);
            break;
          case 'hose':
            data = await getFireHoseById(id);
            break;
          case 'kit':
            data = await getFirstAidKitById(id);
            break;
          default:
            setError('Tipo de equipamento desconhecido');
        }

        if (data) {
          setEquipment(data);
        } else {
          setError('Equipamento não encontrado');
        }
      } catch (err) {
        console.error('Erro ao buscar equipamento:', err);
        setError('Erro ao carregar informações');
      } finally {
        setLoading(false);
      }
    };

    fetchEquipment();
  }, [equipmentInfo]);

  const getEquipmentIcon = () => {
    switch (type) {
      case 'ext': return <Flame className="text-primary" size={32} />;
      case 'light': return <Lightbulb className="text-amber-500" size={32} />;
      case 'hose': return <Waves className="text-blue-500" size={32} />;
      case 'kit': return <HeartPulse className="text-rose-500" size={32} />;
      default: return <Info className="text-gray-500" size={32} />;
    }
  };

  const getEquipmentName = () => {
    switch (type) {
      case 'ext': return 'Extintor';
      case 'light': return 'Luminária de Emergência';
      case 'hose': return 'Hidrante / Mangueira';
      case 'kit': return 'Kit de Primeiros Socorros';
      default: return 'Equipamento';
    }
  };

  const getTargetType = () => {
    switch (type) {
      case 'ext': return 'extinguisher';
      case 'light': return 'lighting';
      case 'hose': return 'hose';
      case 'kit': return 'first_aid_kit';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !equipment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600">
            <AlertCircle size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-gray-900">Ops! Algo deu errado</h2>
            <p className="text-gray-500">{error || 'Não foi possível encontrar este equipamento.'}</p>
          </div>
          <Button className="w-full" onClick={() => navigate('/')}>
            Voltar para o Início
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-xl shadow-sm">
              {getEquipmentIcon()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{getEquipmentName()}</h1>
              <p className="text-sm text-gray-500">Informações do Equipamento</p>
            </div>
          </div>
          <Badge variant={equipment.status === 'active' || equipment.status === 'complete' ? 'success' : 'danger'}>
            {equipment.status === 'active' || equipment.status === 'complete' ? 'Operacional' : 'Atenção'}
          </Badge>
        </div>

        <Card className="overflow-hidden">
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Identificação</p>
                <p className="text-lg font-semibold text-gray-900">
                  {type === 'ext' ? equipment.serialNumber : `ID: ${equipment.id.substring(0, 8)}`}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Localização</p>
                <div className="flex items-center gap-1.5 text-gray-700">
                  <MapPin size={16} className="text-gray-400" />
                  <p className="text-sm font-medium">{equipment.locationName || equipment.location}</p>
                </div>
                <p className="text-xs text-gray-500 ml-5">{equipment.sectorName || '-'}</p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Última Inspeção</p>
                <div className="flex items-center gap-2 text-gray-700">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                  <p className="text-sm">{equipment.lastInspectionDate ? formatDate(equipment.lastInspectionDate) : 'Nunca'}</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Próxima Inspeção</p>
                <div className="flex items-center gap-2 text-gray-700">
                  <Clock size={16} className="text-amber-500" />
                  <p className="text-sm">{equipment.nextInspectionDate ? formatDate(equipment.nextInspectionDate) : 'N/A'}</p>
                </div>
              </div>
            </div>

            {type === 'ext' && (
              <div className="border-t border-gray-100 pt-6">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Especificações</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-[10px] text-gray-500 uppercase">Tipo</p>
                    <p className="text-sm font-bold">{equipment.type}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-[10px] text-gray-500 uppercase">Capacidade</p>
                    <p className="text-sm font-bold">{equipment.capacity}</p>
                  </div>
                </div>
              </div>
            )}

            {type === 'hose' && (
              <div className="border-t border-gray-100 pt-6">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Especificações</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-[10px] text-gray-500 uppercase">Tipo</p>
                    <p className="text-sm font-bold">{equipment.type}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-[10px] text-gray-500 uppercase">Diâmetro / Tamanho</p>
                    <p className="text-sm font-bold">{equipment.diameter}" / {equipment.size}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-gray-50 p-6 border-t border-gray-100">
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                  <CheckCircle2 size={18} />
                  <p className="text-sm font-medium">Você está logado como {user.displayName || 'Inspetor'}</p>
                </div>
                <Button 
                  className="w-full h-12 text-lg"
                  onClick={() => navigate('/inspecoes', { state: { targetId: equipment.id, targetType: getTargetType() } })}
                >
                  <ClipboardCheck size={20} />
                  Realizar Inspeção Agora
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                  <LogIn size={18} />
                  <p className="text-sm font-medium">Faça login para realizar inspeções</p>
                </div>
                <Button 
                  className="w-full h-12 text-lg"
                  onClick={() => navigate('/login', { state: { from: `/scan/${equipmentInfo}` } })}
                >
                  Entrar no Sistema
                </Button>
                <p className="text-center text-xs text-gray-500">
                  Apenas usuários autorizados podem registrar inspeções.
                </p>
              </div>
            )}
          </div>
        </Card>

        <div className="text-center">
          <Link to="/" className="text-sm text-primary hover:underline font-medium">
            Voltar para o Painel Principal
          </Link>
        </div>
      </div>
    </div>
  );
};
