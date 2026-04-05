import React, { useState, useEffect } from 'react';
import { Plus, Building2, MapPin, Layers, ChevronRight, ChevronDown, Trash2, Edit2, Check, X } from 'lucide-react';
import { 
  getCompanies, addCompany, updateCompany, deleteCompany,
  getBranches, addBranch, updateBranch, deleteBranch,
  getSectors, addSector, updateSector, deleteSector,
  getLocations, addLocation, updateLocation, deleteLocation 
} from '../services/firebaseService';
import { Company, Branch, Sector, Location, UserRole } from '../types';
import { useAuth } from '../components/AuthContext';

export const CompaniesPage: React.FC = () => {
  const { profile: currentUserProfile } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [expandedCompany, setExpandedCompany] = useState<string | null>(null);
  const [expandedBranch, setExpandedBranch] = useState<string | null>(null);
  const [expandedSector, setExpandedSector] = useState<string | null>(null);
  
  const [branches, setBranches] = useState<Record<string, Branch[]>>({});
  const [sectors, setSectors] = useState<Record<string, Sector[]>>({});
  const [locations, setLocations] = useState<Record<string, Location[]>>({});

  const [showAddCompany, setShowAddCompany] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyModules, setNewCompanyModules] = useState<string[]>(['extinguishers', 'lighting', 'hoses', 'kits']);

  const AVAILABLE_MODULES = [
    { id: 'extinguishers', label: 'Extintores' },
    { id: 'lighting', label: 'Luminárias' },
    { id: 'hoses', label: 'Hidrantes/Mangueiras' },
    { id: 'kits', label: 'Kits Primeiros Socorros' },
  ];

  const [showAddBranch, setShowAddBranch] = useState<string | null>(null);
  const [newBranchName, setNewBranchName] = useState('');

  const [showAddSector, setShowAddSector] = useState<string | null>(null);
  const [newSectorName, setNewSectorName] = useState('');

  const [showAddLocation, setShowAddLocation] = useState<string | null>(null);
  const [newLocationName, setNewLocationName] = useState('');

  const [editingCompany, setEditingCompany] = useState<string | null>(null);
  const [editingBranch, setEditingBranch] = useState<string | null>(null);
  const [editingSector, setEditingSector] = useState<string | null>(null);
  const [editingLocation, setEditingLocation] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    const unsubscribe = getCompanies((data) => {
      if (currentUserProfile?.role === UserRole.MASTER) {
        setCompanies(data);
      } else {
        setCompanies(data.filter(c => currentUserProfile?.companyIds.includes(c.id)));
      }
    });
    return () => unsubscribe();
  }, [currentUserProfile]);

  const handleToggleCompany = (companyId: string) => {
    if (expandedCompany === companyId) {
      setExpandedCompany(null);
    } else {
      setExpandedCompany(companyId);
      getBranches(companyId, (data) => {
        setBranches(prev => ({ ...prev, [companyId]: data }));
      });
    }
  };

  const handleToggleBranch = (branchId: string) => {
    if (expandedBranch === branchId) {
      setExpandedBranch(null);
    } else {
      setExpandedBranch(branchId);
      getSectors(branchId, (data) => {
        setSectors(prev => ({ ...prev, [branchId]: data }));
      });
    }
  };

  const handleToggleSector = (sectorId: string) => {
    if (expandedSector === sectorId) {
      setExpandedSector(null);
    } else {
      setExpandedSector(sectorId);
      getLocations(sectorId, (data) => {
        setLocations(prev => ({ ...prev, [sectorId]: data }));
      });
    }
  };

  const handleAddCompany = async () => {
    if (!newCompanyName) return;
    await addCompany({ 
      name: newCompanyName, 
      enabledModules: newCompanyModules,
      createdAt: Date.now() 
    });
    setNewCompanyName('');
    setNewCompanyModules(['extinguishers', 'lighting', 'hoses', 'kits']);
    setShowAddCompany(false);
  };

  const handleAddBranch = async (companyId: string) => {
    if (!newBranchName) return;
    await addBranch({ companyId, name: newBranchName, createdAt: Date.now() });
    setNewBranchName('');
    setShowAddBranch(null);
  };

  const handleAddSector = async (branchId: string) => {
    if (!newSectorName) return;
    await addSector({ branchId, name: newSectorName, createdAt: Date.now() });
    setNewSectorName('');
    setShowAddSector(null);
  };

  const handleAddLocation = async (sectorId: string) => {
    if (!newLocationName) return;
    await addLocation({ sectorId, name: newLocationName, createdAt: Date.now() });
    setNewLocationName('');
    setShowAddLocation(null);
  };

  const handleUpdateCompany = async (id: string) => {
    await updateCompany(id, { 
      name: editName,
      enabledModules: newCompanyModules 
    });
    setEditingCompany(null);
  };

  const handleDeleteCompany = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta empresa e todos os seus dados vinculados?')) {
      await deleteCompany(id);
    }
  };

  const handleUpdateBranch = async (id: string) => {
    await updateBranch(id, { name: editName });
    setEditingBranch(null);
  };

  const handleDeleteBranch = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta filial?')) {
      await deleteBranch(id);
    }
  };

  const handleUpdateSector = async (id: string) => {
    await updateSector(id, { name: editName });
    setEditingSector(null);
  };

  const handleDeleteSector = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este setor?')) {
      await deleteSector(id);
    }
  };

  const handleUpdateLocation = async (id: string) => {
    await updateLocation(id, { name: editName });
    setEditingLocation(null);
  };

  const handleDeleteLocation = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este local?')) {
      await deleteLocation(id);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Building2 className="text-primary" /> Gerenciamento de Empresas
        </h1>
        <button 
          onClick={() => setShowAddCompany(true)}
          className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors"
        >
          <Plus size={20} /> Nova Empresa
        </button>
      </div>

      {showAddCompany && (
        <div className="mb-6 bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-4">
          <h3 className="font-semibold mb-4">Adicionar Empresa</h3>
          <div className="space-y-4">
            <input 
              type="text" 
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
              placeholder="Nome da Empresa"
              className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20"
            />
            
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Módulos Habilitados:</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {AVAILABLE_MODULES.map(module => (
                  <label key={module.id} className="flex items-center gap-2 p-2 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input 
                      type="checkbox" 
                      checked={newCompanyModules.includes(module.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setNewCompanyModules([...newCompanyModules, module.id]);
                        } else {
                          setNewCompanyModules(newCompanyModules.filter(id => id !== module.id));
                        }
                      }}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="text-sm text-gray-600">{module.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={handleAddCompany} className="bg-primary text-white px-6 py-2 rounded-lg font-medium">Salvar Empresa</button>
              <button onClick={() => setShowAddCompany(false)} className="bg-gray-100 text-gray-600 px-6 py-2 rounded-lg font-medium">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {companies.map(company => (
          <div key={company.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div 
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => handleToggleCompany(company.id)}
              >
                <div className="flex items-center gap-3 flex-1">
                  {expandedCompany === company.id ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  <Building2 className="text-primary" size={24} />
                  {editingCompany === company.id ? (
                    <div className="flex items-center gap-2 flex-1" onClick={(e) => e.stopPropagation()}>
                      <div className="flex-1 space-y-3 p-2">
                        <input 
                          className="w-full border rounded px-2 py-1"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          autoFocus
                        />
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1 uppercase">Módulos:</p>
                          <div className="grid grid-cols-2 gap-2">
                            {AVAILABLE_MODULES.map(module => (
                              <label key={module.id} className="flex items-center gap-2 text-xs">
                                <input 
                                  type="checkbox" 
                                  checked={newCompanyModules.includes(module.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setNewCompanyModules([...newCompanyModules, module.id]);
                                    } else {
                                      setNewCompanyModules(newCompanyModules.filter(id => id !== module.id));
                                    }
                                  }}
                                  className="rounded border-gray-300 text-primary"
                                />
                                {module.label}
                              </label>
                            ))}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleUpdateCompany(company.id)} className="bg-primary text-white px-3 py-1 rounded text-sm">Salvar</button>
                          <button onClick={() => setEditingCompany(null)} className="bg-gray-100 text-gray-600 px-3 py-1 rounded text-sm">Cancelar</button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="font-semibold text-lg">{company.name}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {currentUserProfile?.role === UserRole.MASTER && (
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setEditingCompany(company.id); 
                        setEditName(company.name);
                        setNewCompanyModules(company.enabledModules || []);
                      }}
                      className="text-gray-400 hover:text-primary transition-colors p-1"
                      title="Configurar Módulos"
                    >
                      <Layers size={18} />
                    </button>
                  )}
                  <button 
                    onClick={(e) => { e.stopPropagation(); setEditingCompany(company.id); setEditName(company.name); setNewCompanyModules(company.enabledModules || []); }}
                    className="text-gray-400 hover:text-primary transition-colors"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDeleteCompany(company.id); }}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

            {expandedCompany === company.id && (
              <div className="p-4 bg-gray-50 border-t border-gray-100 space-y-3">
                <div className="flex justify-between items-center px-4">
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Filiais</h4>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setShowAddBranch(company.id); }}
                    className="text-primary text-sm flex items-center gap-1 hover:underline"
                  >
                    <Plus size={16} /> Adicionar Filial
                  </button>
                </div>

                {showAddBranch === company.id && (
                  <div className="mx-4 bg-white p-3 rounded-lg border border-gray-200 flex gap-2">
                    <input 
                      type="text" 
                      value={newBranchName}
                      onChange={(e) => setNewBranchName(e.target.value)}
                      placeholder="Nome da Filial"
                      className="flex-1 text-sm border rounded px-2 py-1"
                    />
                    <button onClick={() => handleAddBranch(company.id)} className="bg-primary text-white text-xs px-3 py-1 rounded">Salvar</button>
                    <button onClick={() => setShowAddBranch(null)} className="text-xs text-gray-500">Cancelar</button>
                  </div>
                )}

                <div className="space-y-2 px-4">
                  {(branches[company.id] || []).map(branch => (
                    <div key={branch.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        <div 
                          className="p-3 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                          onClick={() => handleToggleBranch(branch.id)}
                        >
                          <div className="flex items-center gap-2 flex-1">
                            {expandedBranch === branch.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                            <MapPin size={18} className="text-blue-500" />
                            {editingBranch === branch.id ? (
                              <div className="flex items-center gap-2 flex-1" onClick={(e) => e.stopPropagation()}>
                                <input 
                                  className="border rounded px-2 py-1 flex-1 text-sm"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  autoFocus
                                />
                                <button onClick={() => handleUpdateBranch(branch.id)} className="text-green-600"><Check size={16} /></button>
                                <button onClick={() => setEditingBranch(null)} className="text-red-600"><X size={16} /></button>
                              </div>
                            ) : (
                              <span className="font-medium">{branch.name}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={(e) => { e.stopPropagation(); setEditingBranch(branch.id); setEditName(branch.name); }}
                              className="text-gray-400 hover:text-primary"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleDeleteBranch(branch.id); }}
                              className="text-gray-400 hover:text-red-500"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>

                      {expandedBranch === branch.id && (
                        <div className="p-3 bg-gray-50 border-t border-gray-100 space-y-2">
                          <div className="flex justify-between items-center px-2">
                            <h5 className="text-xs font-bold text-gray-400 uppercase">Setores</h5>
                            <button 
                              onClick={() => setShowAddSector(branch.id)}
                              className="text-primary text-xs flex items-center gap-1"
                            >
                              <Plus size={14} /> Novo Setor
                            </button>
                          </div>

                          {showAddSector === branch.id && (
                            <div className="mx-2 bg-white p-2 rounded border border-gray-200 flex gap-2">
                              <input 
                                type="text" 
                                value={newSectorName}
                                onChange={(e) => setNewSectorName(e.target.value)}
                                placeholder="Nome do Setor"
                                className="flex-1 text-xs border rounded px-2 py-1"
                              />
                              <button onClick={() => handleAddSector(branch.id)} className="bg-primary text-white text-[10px] px-2 py-1 rounded">Salvar</button>
                            </div>
                          )}

                          <div className="space-y-1 px-2">
                            {(sectors[branch.id] || []).map(sector => (
                              <div key={sector.id} className="bg-white rounded border border-gray-100">
                                  <div 
                                    className="p-2 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                                    onClick={() => handleToggleSector(sector.id)}
                                  >
                                    <div className="flex items-center gap-2 flex-1">
                                      {expandedSector === sector.id ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                      <Layers size={16} className="text-green-500" />
                                      {editingSector === sector.id ? (
                                        <div className="flex items-center gap-2 flex-1" onClick={(e) => e.stopPropagation()}>
                                          <input 
                                            className="border rounded px-2 py-1 flex-1 text-xs"
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            autoFocus
                                          />
                                          <button onClick={() => handleUpdateSector(sector.id)} className="text-green-600"><Check size={14} /></button>
                                          <button onClick={() => setEditingSector(null)} className="text-red-600"><X size={14} /></button>
                                        </div>
                                      ) : (
                                        <span className="text-sm">{sector.name}</span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); setEditingSector(sector.id); setEditName(sector.name); }}
                                        className="text-gray-400 hover:text-primary"
                                      >
                                        <Edit2 size={14} />
                                      </button>
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleDeleteSector(sector.id); }}
                                        className="text-gray-400 hover:text-red-500"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </div>

                                {expandedSector === sector.id && (
                                  <div className="p-2 bg-gray-50 border-t border-gray-50 space-y-1">
                                    <div className="flex justify-between items-center px-2">
                                      <h6 className="text-[10px] font-bold text-gray-400 uppercase">Locais</h6>
                                      <button 
                                        onClick={() => setShowAddLocation(sector.id)}
                                        className="text-primary text-[10px] flex items-center gap-1"
                                      >
                                        <Plus size={12} /> Novo Local
                                      </button>
                                    </div>

                                    {showAddLocation === sector.id && (
                                      <div className="mx-2 bg-white p-1 rounded border border-gray-200 flex gap-2">
                                        <input 
                                          type="text" 
                                          value={newLocationName}
                                          onChange={(e) => setNewLocationName(e.target.value)}
                                          placeholder="Nome do Local"
                                          className="flex-1 text-[10px] border rounded px-2 py-1"
                                        />
                                        <button onClick={() => handleAddLocation(sector.id)} className="bg-primary text-white text-[8px] px-2 py-1 rounded">Salvar</button>
                                      </div>
                                    )}

                                      {(locations[sector.id] || []).map(loc => (
                                        <div key={loc.id} className="bg-white p-2 rounded border border-gray-50 text-xs flex items-center justify-between group/loc">
                                          <div className="flex items-center gap-2 flex-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                                            {editingLocation === loc.id ? (
                                              <div className="flex items-center gap-2 flex-1">
                                                <input 
                                                  className="border rounded px-1 py-0.5 flex-1 text-[10px]"
                                                  value={editName}
                                                  onChange={(e) => setEditName(e.target.value)}
                                                  autoFocus
                                                />
                                                <button onClick={() => handleUpdateLocation(loc.id)} className="text-green-600"><Check size={12} /></button>
                                                <button onClick={() => setEditingLocation(null)} className="text-red-600"><X size={12} /></button>
                                              </div>
                                            ) : (
                                              <span>{loc.name}</span>
                                            )}
                                          </div>
                                          <div className="flex items-center gap-1 opacity-0 group-hover/loc:opacity-100 transition-opacity">
                                            <button 
                                              onClick={() => { setEditingLocation(loc.id); setEditName(loc.name); }}
                                              className="text-gray-400 hover:text-primary"
                                            >
                                              <Edit2 size={12} />
                                            </button>
                                            <button 
                                              onClick={() => handleDeleteLocation(loc.id)}
                                              className="text-gray-400 hover:text-red-500"
                                            >
                                              <Trash2 size={12} />
                                            </button>
                                          </div>
                                        </div>
                                      ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
