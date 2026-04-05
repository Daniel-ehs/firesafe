import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  ClipboardCheck, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Lightbulb,
  Waves,
  Briefcase,
  Filter
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Card } from '@/src/components/ui/Card';
import { Badge } from '@/src/components/ui/Badge';
import { Select } from '@/src/components/ui/Select';
import { useAuth } from '@/src/components/AuthContext';
import { getCompanies, getSectorsByCompany, getExtinguishers, getEmergencyLighting, getFireHoses, getFirstAidKits, getInspectionsByCompany } from '@/src/services/firebaseService';
import { Company, Sector, UserRole, Extinguisher, EmergencyLighting, FireHose, FirstAidKit, Inspection } from '@/src/types';
import { formatDate } from '@/src/lib/utils';

export const Dashboard = () => {
  const { profile, selectedCompanyId, setSelectedCompanyId, selectedCompany } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [selectedSectorId, setSelectedSectorId] = useState<string>('');

  const [extinguishers, setExtinguishers] = useState<Extinguisher[]>([]);
  const [lighting, setLighting] = useState<EmergencyLighting[]>([]);
  const [hoses, setHoses] = useState<FireHose[]>([]);
  const [kits, setKits] = useState<FirstAidKit[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);

  useEffect(() => {
    const unsubscribe = getCompanies((data) => {
      let filtered = data;
      if (profile?.role !== UserRole.MASTER) {
        filtered = data.filter(c => profile?.companyIds.includes(c.id));
      }
      setCompanies(filtered);
    });
    return () => unsubscribe();
  }, [profile]);

  useEffect(() => {
    if (selectedCompanyId) {
      getSectorsByCompany(selectedCompanyId, setSectors);
    } else {
      setSectors([]);
    }
    setSelectedSectorId('');
  }, [selectedCompanyId]);

  useEffect(() => {
    const companyIds = selectedCompanyId ? [selectedCompanyId] : (profile?.companyIds || []);
    if (companyIds.length > 0) {
      const unsubExt = getExtinguishers(companyIds, setExtinguishers);
      const unsubLight = getEmergencyLighting(companyIds, setLighting);
      const unsubHose = getFireHoses(companyIds, setHoses);
      const unsubKit = getFirstAidKits(companyIds, setKits);
      const unsubInsp = getInspectionsByCompany(companyIds, setInspections);

      return () => {
        unsubExt();
        unsubLight();
        unsubHose();
        unsubKit();
        unsubInsp();
      };
    }
  }, [selectedCompanyId, profile?.companyIds]);

  const filteredExtinguishers = selectedSectorId 
    ? extinguishers.filter(e => e.sectorId === selectedSectorId)
    : extinguishers;

  const filteredLighting = lighting; // Lighting doesn't have sectorId yet in types, but could be added
  const filteredHoses = selectedSectorId
    ? hoses.filter(h => h.sector === sectors.find(s => s.id === selectedSectorId)?.name)
    : hoses;
  const filteredKits = kits;

  const stats = [
    { 
      label: 'Extintores', 
      value: filteredExtinguishers.length.toString(), 
      icon: Flame, 
      color: 'bg-primary/10 text-primary',
      trend: '+2%',
      trendUp: true
    },
    { 
      label: 'Luminárias', 
      value: filteredLighting.length.toString(), 
      icon: Lightbulb, 
      color: 'bg-amber-100 text-amber-600',
      trend: '+5%',
      trendUp: true
    },
    { 
      label: 'Hidrantes', 
      value: filteredHoses.length.toString(), 
      icon: Waves, 
      color: 'bg-blue-100 text-blue-600',
      trend: '0%',
      trendUp: true
    },
    { 
      label: 'Kits 1º Socorros', 
      value: filteredKits.length.toString(), 
      icon: Briefcase, 
      color: 'bg-emerald-100 text-emerald-600',
      trend: '+1',
      trendUp: true
    },
    { 
      label: 'Pendências', 
      value: filteredExtinguishers.filter(e => e.status !== 'active').length.toString(), 
      icon: AlertTriangle, 
      color: 'bg-red-100 text-red-600',
      trend: '-12%',
      trendUp: false
    },
  ].filter(stat => {
    if (profile?.role === UserRole.MASTER) return true;
    const moduleMap: Record<string, string> = {
      'Extintores': 'extinguishers',
      'Luminárias': 'lighting',
      'Hidrantes': 'hoses',
      'Kits 1º Socorros': 'kits'
    };
    const module = moduleMap[stat.label];
    if (module) {
      return selectedCompany?.enabledModules?.includes(module);
    }
    return true;
  });

  const pieData = [
    { name: 'ABC', value: filteredExtinguishers.filter(e => e.type === 'ABC').length, color: '#E11D48' },
    { name: 'BC', value: filteredExtinguishers.filter(e => e.type === 'BC').length, color: '#F97316' },
    { name: 'CO2', value: filteredExtinguishers.filter(e => e.type === 'CO2').length, color: '#1F2937' },
    { name: 'Água', value: filteredExtinguishers.filter(e => e.type === 'Água').length, color: '#10B981' },
  ];

  const chartData = [
    { name: 'Jan', value: 45 },
    { name: 'Fev', value: 52 },
    { name: 'Mar', value: 48 },
    { name: 'Abr', value: 61 },
    { name: 'Mai', value: 55 },
    { name: 'Jun', value: 67 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Olá, {profile?.displayName || 'Usuário'}</h1>
          <p className="text-gray-500">Bem-vindo ao painel de controle da {profile?.role === 'master' ? 'FireSafe' : 'sua empresa'}.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="w-48">
            <Select 
              options={sectors.map(s => ({ value: s.id, label: s.name }))}
              value={selectedSectorId}
              onChange={(e) => setSelectedSectorId(e.target.value)}
              placeholder="Todos os Setores"
              disabled={!selectedCompanyId}
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{stat.label}</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
              </div>
              <div className={stat.color + " p-2 rounded-lg"}>
                <stat.icon size={20} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" title="Inspeções Mensais" description="Número de inspeções realizadas nos últimos 6 meses.">
          <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                />
                <Tooltip 
                  cursor={{ fill: '#F9FAFB' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" fill="#E11D48" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {(profile?.role === UserRole.MASTER || selectedCompany?.enabledModules?.includes('extinguishers')) && (
          <Card title="Tipos de Extintores" description="Distribuição por tipo de carga.">
            <div className="h-[300px] w-full mt-4 flex flex-col items-center justify-center">
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-4 w-full mt-4">
                {pieData.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-xs font-medium text-gray-600">{item.name}</span>
                    <span className="text-xs text-gray-400 ml-auto">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Recent Activity */}
      <Card 
        title="Atividades Recentes" 
        description="Últimas inspeções e movimentações no sistema."
        headerVariant="primary"
      >
        <div className="space-y-4 mt-4">
          {inspections.slice(0, 5).map((insp) => (
            <div key={insp.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <ClipboardCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Inspeção Realizada</p>
                  <p className="text-xs text-gray-500">{insp.targetType} • {formatDate(insp.date)}</p>
                </div>
              </div>
              <div className="text-right">
                <Badge variant={insp.status === 'approved' ? 'success' : 'danger'}>
                  {insp.status === 'approved' ? 'Aprovado' : 'Reprovado'}
                </Badge>
              </div>
            </div>
          ))}
          {inspections.length === 0 && (
            <p className="text-center text-gray-500 py-4">Nenhuma atividade recente.</p>
          )}
        </div>
      </Card>
    </div>
  );
};
