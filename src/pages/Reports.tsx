import React, { useState, useEffect } from 'react';
import { 
  FileDown, 
  Calendar, 
  Filter, 
  CheckCircle2, 
  AlertCircle, 
  Clock,
  Building2,
  Download,
  FileText,
  BarChart3,
  Flame,
  Lightbulb,
  Waves,
  Briefcase,
  ChevronRight,
  Search,
  ArrowRight
} from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Select } from '@/src/components/ui/Select';
import { useAuth } from '@/src/components/AuthContext';
import { getInspectionsByCompany } from '@/src/services/firebaseService';
import { Inspection } from '@/src/types';
import { cn, formatDate } from '@/src/lib/utils';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { motion, AnimatePresence } from 'motion/react';

const Badge = ({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'approved' | 'rejected' | 'maintenance_required' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-600',
    approved: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    rejected: 'bg-red-50 text-red-600 border border-red-100',
    maintenance_required: 'bg-amber-50 text-amber-600 border border-amber-100',
  };
  return (
    <span className={cn("px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-tight", variants[variant] || variants.default)}>
      {children}
    </span>
  );
};

export const Reports = () => {
  const { profile, selectedCompany } = useAuth();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'extinguisher' | 'lighting' | 'hose' | 'first_aid_kit'>('all');

  useEffect(() => {
    if (profile?.companyIds) {
      const unsubscribe = getInspectionsByCompany(profile.companyIds, (data) => {
        setInspections(data);
      });
      return () => unsubscribe();
    }
  }, [profile?.companyIds]);

  const monthInspections = inspections.filter(ins => {
    const date = new Date(ins.date);
    return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
  });

  const filteredInspections = activeTab === 'all' 
    ? monthInspections 
    : monthInspections.filter(ins => ins.targetType === activeTab);

  const getStats = (type: string | 'all') => {
    const list = type === 'all' ? monthInspections : monthInspections.filter(i => i.targetType === type);
    return {
      total: list.length,
      approved: list.filter(i => i.status === 'approved').length,
      rejected: list.filter(i => i.status === 'rejected').length,
      maintenance: list.filter(i => i.status === 'maintenance_required').length,
    };
  };

  const reportTypes = [
    { id: 'extinguisher', label: 'Extintores', icon: Flame, color: 'text-primary', bg: 'bg-primary/10' },
    { id: 'lighting', label: 'Luminárias', icon: Lightbulb, color: 'text-amber-500', bg: 'bg-amber-50' },
    { id: 'hose', label: 'Hidrantes', icon: Waves, color: 'text-blue-500', bg: 'bg-blue-50' },
    { id: 'first_aid_kit', label: 'Primeiros Socorros', icon: Briefcase, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  ];

  const generatePDF = (type: string, label: string) => {
    setIsGenerating(type);
    try {
      const doc = new jsPDF() as any;
      const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date(selectedYear, selectedMonth));
      const typeInspections = monthInspections.filter(ins => ins.targetType === type);
      const stats = getStats(type);
      
      // Header with Gradient-like effect
      doc.setFillColor(31, 41, 55); // Dark Gray
      doc.rect(0, 0, 210, 50, 'F');
      
      doc.setFillColor(225, 29, 72); // Primary Red Accent
      doc.rect(0, 0, 5, 50, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text(`Relatório: ${label}`, 20, 25);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(209, 213, 219);
      doc.text(`Empresa: ${selectedCompany?.name || 'N/A'}`, 20, 35);
      doc.text(`Período: ${monthName.toUpperCase()} / ${selectedYear}`, 20, 42);
      
      doc.setFontSize(10);
      doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}`, 140, 42);

      // Summary Section
      doc.setTextColor(31, 41, 55);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Resumo Executivo', 20, 65);

      // Summary Boxes
      const boxWidth = 40;
      const startX = 20;
      const boxY = 70;

      const drawStatBox = (x: number, title: string, value: string, color: [number, number, number]) => {
        doc.setFillColor(249, 250, 251);
        doc.roundedRect(x, boxY, boxWidth, 25, 2, 2, 'F');
        doc.setDrawColor(229, 231, 235);
        doc.roundedRect(x, boxY, boxWidth, 25, 2, 2, 'S');
        
        doc.setFontSize(8);
        doc.setTextColor(107, 114, 128);
        doc.setFont('helvetica', 'normal');
        doc.text(title, x + 5, boxY + 8);
        
        doc.setFontSize(14);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.setFont('helvetica', 'bold');
        doc.text(value, x + 5, boxY + 18);
      };

      drawStatBox(startX, 'Total Realizado', stats.total.toString(), [31, 41, 55]);
      drawStatBox(startX + boxWidth + 5, 'Aprovados', stats.approved.toString(), [16, 185, 129]);
      drawStatBox(startX + (boxWidth + 5) * 2, 'Reprovados', stats.rejected.toString(), [239, 68, 68]);
      drawStatBox(startX + (boxWidth + 5) * 3, 'Manutenção', stats.maintenance.toString(), [245, 158, 11]);

      // Table
      const tableData = typeInspections.map(ins => [
        formatDate(ins.date),
        (ins as any).targetLabel || 'N/A',
        (ins as any).inspectorName || 'N/A',
        ins.status === 'approved' ? 'APROVADO' : ins.status === 'rejected' ? 'REPROVADO' : 'MANUTENÇÃO',
        ins.observations || '-'
      ]);

      doc.autoTable({
        startY: 105,
        head: [['Data', 'Equipamento', 'Inspetor', 'Status', 'Observações']],
        body: tableData,
        headStyles: { 
          fillColor: [31, 41, 55], 
          textColor: [255, 255, 255], 
          fontStyle: 'bold',
          fontSize: 10,
          cellPadding: 5
        },
        alternateRowStyles: { fillColor: [252, 252, 252] },
        margin: { left: 20, right: 20 },
        styles: { fontSize: 9, cellPadding: 4, overflow: 'linebreak' },
        columnStyles: {
          3: { fontStyle: 'bold', width: 30 },
          4: { fontSize: 8 }
        },
        didParseCell: (data: any) => {
          if (data.section === 'body' && data.column.index === 3) {
            const status = data.cell.raw;
            if (status === 'APROVADO') data.cell.styles.textColor = [16, 185, 129];
            if (status === 'REPROVADO') data.cell.styles.textColor = [239, 68, 68];
            if (status === 'MANUTENÇÃO') data.cell.styles.textColor = [245, 158, 11];
          }
        }
      });

      // Signature Section (Optional but professional)
      const finalY = (doc as any).lastAutoTable.finalY + 30;
      if (finalY < 250) {
        doc.setDrawColor(209, 213, 219);
        doc.line(20, finalY, 80, finalY);
        doc.line(130, finalY, 190, finalY);
        doc.setFontSize(8);
        doc.setTextColor(107, 114, 128);
        doc.text('Assinatura do Inspetor Responsável', 25, finalY + 5);
        doc.text('Assinatura do Responsável da Empresa', 135, finalY + 5);
      }

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(156, 163, 175);
        doc.text('FireSafe Manager - Sistema de Gestão de Segurança Contra Incêndio', 20, 285);
        doc.text(`Página ${i} de ${pageCount}`, 180, 285);
      }

      doc.save(`Relatorio_${label.replace(' ', '_')}_${monthName}_${selectedYear}.pdf`);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
    } finally {
      setIsGenerating(null);
    }
  };

  const months = [
    { value: 0, label: 'Janeiro' }, { value: 1, label: 'Fevereiro' }, { value: 2, label: 'Março' },
    { value: 3, label: 'Abril' }, { value: 4, label: 'Maio' }, { value: 5, label: 'Junho' },
    { value: 6, label: 'Julho' }, { value: 7, label: 'Agosto' }, { value: 8, label: 'Setembro' },
    { value: 9, label: 'Outubro' }, { value: 10, label: 'Novembro' }, { value: 11, label: 'Dezembro' }
  ];

  const years = Array.from({ length: 5 }, (_, i) => ({ 
    value: new Date().getFullYear() - i, 
    label: (new Date().getFullYear() - i).toString() 
  }));

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary font-bold tracking-wider uppercase text-xs">
            <BarChart3 size={14} />
            Central de Inteligência
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Relatórios de Inspeção</h1>
          <p className="text-gray-500 max-w-md">Analise o desempenho da segurança e gere documentos oficiais para auditoria.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-40">
            <Select 
              options={months}
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="border-none bg-transparent focus:ring-0"
            />
          </div>
          <div className="h-8 w-px bg-gray-100"></div>
          <div className="w-28">
            <Select 
              options={years}
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="border-none bg-transparent focus:ring-0"
            />
          </div>
        </div>
      </div>

      {/* Main Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Mensal', value: monthInspections.length, color: 'primary', icon: FileText },
          { label: 'Aprovados', value: monthInspections.filter(i => i.status === 'approved').length, color: 'emerald-500', icon: CheckCircle2 },
          { label: 'Reprovados', value: monthInspections.filter(i => i.status === 'rejected').length, color: 'danger', icon: AlertCircle },
          { label: 'Manutenção', value: monthInspections.filter(i => i.status === 'maintenance_required').length, color: 'amber-500', icon: Clock },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="p-5 border-none shadow-sm bg-white hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-xl bg-${stat.color}/10 text-${stat.color}`}>
                  <stat.icon size={20} />
                </div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Global</span>
              </div>
              <p className="text-3xl font-black text-gray-900">{stat.value}</p>
              <p className="text-xs font-medium text-gray-500 mt-1">{stat.label}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Individualized Reports Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Download size={20} className="text-primary" />
          Relatórios por Categoria
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reportTypes.map((type, i) => {
            const typeStats = getStats(type.id);
            return (
              <motion.div
                key={type.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + (i * 0.1) }}
              >
                <Card className="group p-0 overflow-hidden border-none shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white">
                  <div className={`h-2 w-full ${type.id === 'extinguisher' ? 'bg-primary' : type.id === 'lighting' ? 'bg-amber-500' : type.id === 'hose' ? 'bg-blue-500' : 'bg-emerald-500'}`}></div>
                  <div className="p-6 space-y-6">
                    <div className="flex items-start justify-between">
                      <div className={`p-3 rounded-2xl ${type.bg} ${type.color}`}>
                        <type.icon size={28} />
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-gray-900">{typeStats.total}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Inspeções</p>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors">{type.label}</h3>
                      <p className="text-xs text-gray-500 mt-1">Relatório técnico individualizado.</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-4 border-y border-gray-50">
                      <div className="text-center">
                        <p className="text-xs font-bold text-emerald-600">{typeStats.approved}</p>
                        <p className="text-[8px] text-gray-400 uppercase">OK</p>
                      </div>
                      <div className="text-center border-x border-gray-50">
                        <p className="text-xs font-bold text-danger">{typeStats.rejected}</p>
                        <p className="text-[8px] text-gray-400 uppercase">Falha</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-bold text-amber-500">{typeStats.maintenance}</p>
                        <p className="text-[8px] text-gray-400 uppercase">Manut.</p>
                      </div>
                    </div>

                    <Button 
                      className="w-full h-11 rounded-xl font-bold text-sm"
                      onClick={() => generatePDF(type.id, type.label)}
                      disabled={typeStats.total === 0 || isGenerating !== null}
                    >
                      {isGenerating === type.id ? (
                        <Clock className="animate-spin mr-2" size={18} />
                      ) : (
                        <FileDown size={18} className="mr-2" />
                      )}
                      Gerar PDF
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Detailed View / Preview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <FileText size={20} className="text-primary" />
            Visualização Detalhada
          </h2>
          
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            {['all', 'extinguisher', 'lighting', 'hose', 'first_aid_kit'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${
                  activeTab === tab 
                    ? 'bg-white text-primary shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'all' ? 'Todos' : tab === 'extinguisher' ? 'Extintores' : tab === 'lighting' ? 'Luzes' : tab === 'hose' ? 'Hidrantes' : 'Kits'}
              </button>
            ))}
          </div>
        </div>

        <Card className="p-0 overflow-hidden border-none shadow-sm bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Data</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Equipamento</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Tipo</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Inspetor</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                <AnimatePresence mode="popLayout">
                  {filteredInspections.length === 0 ? (
                    <motion.tr
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <td colSpan={6} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-3 text-gray-400">
                          <Search size={40} className="opacity-20" />
                          <p className="text-sm italic">Nenhuma inspeção encontrada para este filtro.</p>
                        </div>
                      </td>
                    </motion.tr>
                  ) : (
                    filteredInspections.map((ins) => (
                      <motion.tr 
                        key={ins.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="hover:bg-gray-50/50 transition-colors group"
                      >
                        <td className="px-6 py-4 text-sm text-gray-600 font-medium">{formatDate(ins.date)}</td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-gray-900">{(ins as any).targetLabel}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-bold px-2 py-1 rounded-md bg-gray-100 text-gray-500 uppercase`}>
                            {ins.targetType}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{(ins as any).inspectorName}</td>
                        <td className="px-6 py-4">
                          <Badge variant={ins.status as any}>
                            {ins.status === 'approved' ? 'Aprovado' : ins.status === 'rejected' ? 'Reprovado' : 'Manutenção'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="p-2 text-gray-300 hover:text-primary transition-colors">
                            <ChevronRight size={18} />
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
