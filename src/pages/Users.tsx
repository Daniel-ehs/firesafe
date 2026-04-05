import React, { useState, useEffect } from 'react';
import { UserPlus, User, Shield, Mail, Building2, Trash2, CheckCircle2, XCircle, Edit2 } from 'lucide-react';
import { getUsers, getCompanies, addUserProfile, updateUserProfile, deleteUserProfile } from '../services/firebaseService';
import { UserProfile, UserRole, Company } from '../types';
import { useAuth } from '../components/AuthContext';

export const UsersPage: React.FC = () => {
  const { profile: currentUserProfile } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>(UserRole.USER);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [viewerPermissions, setViewerPermissions] = useState({
    modules: ['extinguishers', 'lighting', 'hoses', 'first_aid_kits'],
    actions: ['read', 'inspect']
  });

  useEffect(() => {
    if (!currentUserProfile) return;
    
    // Master sees all, Admin sees their companies
    const companyIds = currentUserProfile.role === UserRole.MASTER ? [] : currentUserProfile.companyIds;
    const unsubscribeUsers = getUsers(companyIds, setUsers);
    const unsubscribeCompanies = getCompanies(setCompanies);
    
    return () => {
      unsubscribeUsers();
      unsubscribeCompanies();
    };
  }, [currentUserProfile]);

  const handleAddUser = async () => {
    if (!newUserName || !newUserEmail || selectedCompanies.length === 0) return;
    
    if (editingUser) {
      await updateUserProfile(editingUser.uid, {
        displayName: newUserName,
        email: newUserEmail,
        role: newUserRole,
        companyIds: selectedCompanies,
        permissions: newUserRole === UserRole.VIEWER ? viewerPermissions : undefined
      });
    } else {
      const newUser: UserProfile = {
        uid: `user-${Date.now()}`, // In a real app, this would be from Firebase Auth
        email: newUserEmail,
        displayName: newUserName,
        role: newUserRole,
        companyIds: selectedCompanies,
        permissions: newUserRole === UserRole.VIEWER ? viewerPermissions : undefined,
        createdAt: Date.now()
      };
      await addUserProfile(newUser);
    }
    
    // Reset form
    resetForm();
  };

  const resetForm = () => {
    setNewUserName('');
    setNewUserEmail('');
    setNewUserRole(UserRole.USER);
    setSelectedCompanies([]);
    setEditingUser(null);
    setShowAddUser(false);
  };

  const handleEditUser = (user: UserProfile) => {
    setEditingUser(user);
    setNewUserName(user.displayName);
    setNewUserEmail(user.email);
    setNewUserRole(user.role);
    setSelectedCompanies(user.companyIds);
    if (user.permissions) {
      setViewerPermissions(user.permissions as any);
    }
    setShowAddUser(true);
  };

  const handleDeleteUser = async (uid: string) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
      await deleteUserProfile(uid);
    }
  };

  const toggleCompanySelection = (companyId: string) => {
    setSelectedCompanies(prev => 
      prev.includes(companyId) 
        ? prev.filter(id => id !== companyId)
        : [...prev, companyId]
    );
  };

  const canManageRole = (role: UserRole, targetUid?: string) => {
    if (targetUid === currentUserProfile?.uid) return false; // Cannot delete self
    if (currentUserProfile?.role === UserRole.MASTER) return true;
    if (currentUserProfile?.role === UserRole.ADMIN) {
      // Admin can manage Admin, User, Viewer but NOT Master
      // And can only manage if they share at least one company? 
      // The current logic in getUsers already filters the list.
      return role !== UserRole.MASTER;
    }
    return false;
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case UserRole.MASTER: return <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">Master</span>;
      case UserRole.ADMIN: return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">Administrador</span>;
      case UserRole.USER: return <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">Usuário Comum</span>;
      case UserRole.VIEWER: return <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">Visualizador</span>;
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <User className="text-primary" /> Gerenciamento de Usuários
        </h1>
        <button 
          onClick={() => { resetForm(); setShowAddUser(true); }}
          className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors"
        >
          <UserPlus size={20} /> Novo Usuário
        </button>
      </div>

      {showAddUser && (
        <div className="mb-6 bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-top-4">
          <h3 className="font-semibold text-lg mb-4">{editingUser ? 'Editar Usuário' : 'Adicionar Novo Usuário'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-600">Nome Completo</label>
              <input 
                type="text" 
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Ex: João Silva"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-600">E-mail</label>
              <input 
                type="email" 
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="exemplo@empresa.com"
                disabled={!!editingUser}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-600">Nível de Acesso</label>
              <select 
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value={UserRole.USER}>Usuário Comum</option>
                <option value={UserRole.ADMIN}>Administrador</option>
                {currentUserProfile?.role === UserRole.MASTER && <option value={UserRole.MASTER}>Master</option>}
                <option value={UserRole.VIEWER}>Visualizador</option>
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="text-sm font-medium text-gray-600 block mb-2">Empresas Vinculadas</label>
            <div className="flex flex-wrap gap-2">
              {companies.map(company => (
                <button
                  key={company.id}
                  onClick={() => toggleCompanySelection(company.id)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors flex items-center gap-1 ${
                    selectedCompanies.includes(company.id)
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-primary/50'
                  }`}
                >
                  {selectedCompanies.includes(company.id) ? <CheckCircle2 size={14} /> : <Building2 size={14} />}
                  {company.name}
                </button>
              ))}
            </div>
          </div>

          {newUserRole === UserRole.VIEWER && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">Permissões do Visualizador</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-semibold text-gray-500 block mb-2">Módulos</span>
                  <div className="space-y-1">
                    {['extinguishers', 'lighting', 'hoses', 'first_aid_kits'].map(mod => (
                      <label key={mod} className="flex items-center gap-2 text-sm">
                        <input 
                          type="checkbox" 
                          checked={viewerPermissions.modules.includes(mod)}
                          onChange={(e) => {
                            const newMods = e.target.checked 
                              ? [...viewerPermissions.modules, mod]
                              : viewerPermissions.modules.filter(m => m !== mod);
                            setViewerPermissions(prev => ({ ...prev, modules: newMods }));
                          }}
                        />
                        {mod === 'extinguishers' ? 'Extintores' : mod === 'lighting' ? 'Luminárias' : mod === 'hoses' ? 'Hidrantes' : 'Kits 1º Socorros'}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-xs font-semibold text-gray-500 block mb-2">Ações</span>
                  <div className="space-y-1">
                    {['read', 'inspect', 'write'].map(action => (
                      <label key={action} className="flex items-center gap-2 text-sm">
                        <input 
                          type="checkbox" 
                          checked={viewerPermissions.actions.includes(action)}
                          onChange={(e) => {
                            const newActions = e.target.checked 
                              ? [...viewerPermissions.actions, action]
                              : viewerPermissions.actions.filter(a => a !== action);
                            setViewerPermissions(prev => ({ ...prev, actions: newActions }));
                          }}
                        />
                        {action === 'read' ? 'Visualizar' : action === 'inspect' ? 'Inspecionar' : 'Cadastrar Itens'}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button onClick={resetForm} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
            <button onClick={handleAddUser} className="bg-primary text-white px-6 py-2 rounded-lg font-semibold">
              {editingUser ? 'Atualizar Usuário' : 'Salvar Usuário'}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Usuário</th>
              <th className="px-6 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Nível</th>
              <th className="px-6 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider">Empresas</th>
              <th className="px-6 py-4 text-sm font-bold text-gray-500 uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(user => (
              <tr key={user.uid} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <User size={20} />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800">{user.displayName}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1"><Mail size={12} /> {user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  {getRoleBadge(user.role)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {user.companyIds.map(compId => {
                      const company = companies.find(c => c.id === compId);
                      return (
                        <span key={compId} className="bg-gray-100 text-gray-600 text-[10px] px-1.5 py-0.5 rounded border border-gray-200">
                          {company?.name || 'Empresa Removida'}
                        </span>
                      );
                    })}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleEditUser(user)}
                      disabled={!canManageRole(user.role)}
                      className={`p-2 transition-colors ${canManageRole(user.role) ? 'text-gray-400 hover:text-blue-500' : 'text-gray-200 cursor-not-allowed'}`}
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDeleteUser(user.uid)}
                      disabled={!canManageRole(user.role, user.uid)}
                      className={`p-2 transition-colors ${canManageRole(user.role, user.uid) ? 'text-gray-400 hover:text-red-500' : 'text-gray-200 cursor-not-allowed'}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
