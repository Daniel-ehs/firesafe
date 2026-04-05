import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  Timestamp,
  orderBy,
  limit,
  setDoc
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { UserProfile, Extinguisher, Inspection, Company, UserRole, EmergencyLighting, FireHose, FirstAidKit, Branch, Sector, Location, ExtinguisherType, LightingType, HoseType, HoseDiameter, HoseSize } from '../types';

// Error handling helper
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Seed Mock Data
export const seedMockData = () => {
  const companyId = 'demo-company-1';
  const branchId = 'demo-branch-1';
  const sectorId = 'demo-sector-1';
  const locationId = 'demo-location-1';

  const companies: Company[] = [
    {
      id: companyId,
      name: 'Indústria Metalúrgica Demo',
      enabledModules: ['extinguishers', 'lighting', 'hoses', 'kits'],
      createdAt: Date.now()
    }
  ];

  const branches: Branch[] = [
    {
      id: branchId,
      companyId,
      name: 'Matriz São Paulo',
      createdAt: Date.now()
    }
  ];

  const sectors: Sector[] = [
    {
      id: sectorId,
      branchId,
      name: 'Produção A',
      createdAt: Date.now()
    }
  ];

  const locations: Location[] = [
    {
      id: locationId,
      sectorId,
      name: 'Almoxarifado Central',
      createdAt: Date.now()
    }
  ];

  const extinguishers: Extinguisher[] = [
    {
      id: 'ext-1',
      companyId,
      branchId,
      sectorId,
      locationId,
      branchName: 'Matriz São Paulo',
      sectorName: 'Produção A',
      locationName: 'Almoxarifado Central',
      type: ExtinguisherType.ABC,
      capacity: '6kg',
      serialNumber: 'ABC-12345',
      manufacturingDate: new Date(Date.now() - 31536000000).toISOString().split('T')[0],
      location: 'Almoxarifado Central',
      lastInspectionDate: Date.now() - 2592000000,
      nextInspectionDate: Date.now() + 2592000000,
      status: 'active',
      qrCode: 'https://firesafe.demo/scan/extinguisher/ext-1',
      createdAt: Date.now()
    },
    {
      id: 'ext-2',
      companyId,
      branchId,
      sectorId,
      locationId,
      branchName: 'Matriz São Paulo',
      sectorName: 'Produção A',
      locationName: 'Entrada Principal',
      type: ExtinguisherType.CO2,
      capacity: '6kg',
      serialNumber: 'CO2-98765',
      manufacturingDate: new Date(Date.now() - 63072000000).toISOString().split('T')[0],
      location: 'Entrada Principal',
      lastInspectionDate: Date.now() - 31536000000,
      nextInspectionDate: Date.now() - 86400000, // Expired
      status: 'maintenance',
      qrCode: 'https://firesafe.demo/scan/extinguisher/ext-2',
      createdAt: Date.now()
    }
  ];

  const lighting: EmergencyLighting[] = [
    {
      id: 'light-1',
      companyId,
      branchId,
      sectorId,
      locationId,
      branchName: 'Matriz São Paulo',
      sectorName: 'Produção A',
      locationName: 'Corredor Leste',
      type: LightingType.LED_PANEL,
      location: 'Corredor Leste',
      model: 'LED 30',
      lastInspectionDate: Date.now() - 15552000000,
      nextInspectionDate: Date.now() + 15552000000,
      status: 'active',
      qrCode: 'https://firesafe.demo/scan/lighting/light-1',
      createdAt: Date.now()
    }
  ];

  const hoses: FireHose[] = [
    {
      id: 'hose-1',
      companyId,
      branchId,
      sectorId,
      locationId,
      branchName: 'Matriz São Paulo',
      sectorName: 'Produção A',
      locationName: 'Pilar 12',
      shelterNumber: '01',
      sector: 'Produção A',
      location: 'Pilar 12',
      hoseQuantity: 2,
      type: HoseType.TYPE_2,
      diameter: HoseDiameter.D_1_5,
      size: HoseSize.SIZE_15,
      lastHydrostaticTestDate: Date.now() - 94608000000,
      nextHydrostaticTestDate: Date.now() + 31536000000,
      nozzleQuantity: 1,
      storzWrenchQuantity: 2,
      lastInspectionDate: Date.now() - 2592000000,
      nextInspectionDate: Date.now() + 2592000000,
      status: 'active',
      qrCode: 'https://firesafe.demo/scan/hose/hose-1',
      createdAt: Date.now()
    }
  ];

  const kits: FirstAidKit[] = [
    {
      id: 'kit-1',
      companyId,
      branchId,
      sectorId,
      locationId,
      branchName: 'Matriz São Paulo',
      sectorName: 'Produção A',
      locationName: 'Posto de Enfermagem',
      kitNumber: '01',
      location: 'Posto de Enfermagem',
      items: [
        { id: 'item-1', name: 'Gaze Estéril', hasExpiration: true, expirationDate: Date.now() + 31536000000 },
        { id: 'item-2', name: 'Soro Fisiológico', hasExpiration: true, expirationDate: Date.now() - 86400000 }, // Expired
        { id: 'item-3', name: 'Tesoura Ponta Romba', hasExpiration: false }
      ],
      lastInspectionDate: Date.now() - 2592000000,
      nextInspectionDate: Date.now() + 2592000000,
      status: 'expired',
      qrCode: 'https://firesafe.demo/scan/first_aid_kit/kit-1',
      createdAt: Date.now()
    }
  ];

  const inspections: Inspection[] = [
    {
      id: 'insp-1',
      companyId,
      targetId: 'ext-1',
      targetType: 'extinguisher',
      date: Date.now() - 2592000000,
      inspectorId: 'mock-user-123',
      status: 'approved',
      itemsChecked: { 'Carga': true, 'Lacre': true, 'Manômetro': true },
      observations: 'Extintor em perfeitas condições.'
    }
  ];

  localStorage.setItem('firesafe_local_companies', JSON.stringify(companies));
  localStorage.setItem('firesafe_local_branches', JSON.stringify(branches));
  localStorage.setItem('firesafe_local_sectors', JSON.stringify(sectors));
  localStorage.setItem('firesafe_local_locations', JSON.stringify(locations));
  localStorage.setItem('firesafe_local_exts', JSON.stringify(extinguishers));
  localStorage.setItem('firesafe_local_lighting', JSON.stringify(lighting));
  localStorage.setItem('firesafe_local_hoses', JSON.stringify(hoses));
  localStorage.setItem('firesafe_local_kits', JSON.stringify(kits));
  localStorage.setItem('firesafe_local_inspections', JSON.stringify(inspections));
};

const isMockMode = () => !!localStorage.getItem('firesafe_mock_session');

// User Profile
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  if (isMockMode()) {
    const session = JSON.parse(localStorage.getItem('firesafe_mock_session') || '{}');
    return session.profile || null;
  }
  
  const path = `users/${uid}`;
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      const companyIds = data.companyIds || (data.companyId ? [data.companyId] : []);
      return { id: docSnap.id, ...data, companyIds } as any;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
};

// Extinguishers
export const getExtinguishers = (companyIds: string[], callback: (exts: Extinguisher[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_exts') || '[]');
    if (companyIds.length === 0) {
      callback(localData);
    } else {
      callback(localData.filter((e: any) => companyIds.includes(e.companyId)));
    }
    return () => {};
  }

  const path = 'extinguishers';
  let q;
  if (companyIds.length === 0) {
    q = query(collection(db, path), orderBy('createdAt', 'desc'));
  } else {
    q = query(collection(db, path), where('companyId', 'in', companyIds), orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const exts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Extinguisher));
    callback(exts);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const addExtinguisher = async (ext: Omit<Extinguisher, 'id'>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_exts') || '[]');
    const newExt = { ...ext, id: `ext-${Date.now()}`, createdAt: Date.now() };
    localStorage.setItem('firesafe_local_exts', JSON.stringify([newExt, ...localData]));
    return newExt.id;
  }

  const path = 'extinguishers';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...ext,
      createdAt: Date.now()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateExtinguisher = async (id: string, ext: Partial<Extinguisher>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_exts') || '[]');
    const updated = localData.map((e: any) => e.id === id ? { ...e, ...ext } : e);
    localStorage.setItem('firesafe_local_exts', JSON.stringify(updated));
    return;
  }
  await updateDoc(doc(db, 'extinguishers', id), ext);
};

export const deleteExtinguisher = async (id: string) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_exts') || '[]');
    const filtered = localData.filter((e: any) => e.id !== id);
    localStorage.setItem('firesafe_local_exts', JSON.stringify(filtered));
    return;
  }
  await deleteDoc(doc(db, 'extinguishers', id));
};

export const getExtinguisherById = async (id: string): Promise<Extinguisher | null> => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_exts') || '[]');
    return localData.find((e: any) => e.id === id) || null;
  }
  const docRef = doc(db, 'extinguishers', id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Extinguisher : null;
};

// Emergency Lighting
export const getEmergencyLighting = (companyIds: string[], callback: (lights: EmergencyLighting[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_lighting') || '[]');
    if (companyIds.length === 0) {
      callback(localData);
    } else {
      callback(localData.filter((l: any) => companyIds.includes(l.companyId)));
    }
    return () => {};
  }

  const path = 'lighting';
  let q;
  if (companyIds.length === 0) {
    q = query(collection(db, path), orderBy('createdAt', 'desc'));
  } else {
    q = query(collection(db, path), where('companyId', 'in', companyIds), orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const lights = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as EmergencyLighting));
    callback(lights);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const getEmergencyLightingById = async (id: string): Promise<EmergencyLighting | null> => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_lighting') || '[]');
    return localData.find((l: any) => l.id === id) || null;
  }
  const docRef = doc(db, 'lighting', id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as EmergencyLighting : null;
};

export const addEmergencyLighting = async (light: Omit<EmergencyLighting, 'id'>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_lighting') || '[]');
    const newLight = { ...light, id: `light-${Date.now()}`, createdAt: Date.now() };
    localStorage.setItem('firesafe_local_lighting', JSON.stringify([newLight, ...localData]));
    return newLight.id;
  }

  const path = 'lighting';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...light,
      createdAt: Date.now()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateEmergencyLighting = async (id: string, light: Partial<EmergencyLighting>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_lighting') || '[]');
    const updated = localData.map((l: any) => l.id === id ? { ...l, ...light } : l);
    localStorage.setItem('firesafe_local_lighting', JSON.stringify(updated));
    return;
  }
  await updateDoc(doc(db, 'lighting', id), light);
};

export const deleteEmergencyLighting = async (id: string) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_lighting') || '[]');
    const filtered = localData.filter((l: any) => l.id !== id);
    localStorage.setItem('firesafe_local_lighting', JSON.stringify(filtered));
    return;
  }
  await deleteDoc(doc(db, 'lighting', id));
};

// Fire Hoses
export const getFireHoses = (companyIds: string[], callback: (hoses: FireHose[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_hoses') || '[]');
    if (companyIds.length === 0) {
      callback(localData);
    } else {
      callback(localData.filter((h: any) => companyIds.includes(h.companyId)));
    }
    return () => {};
  }

  const path = 'hoses';
  let q;
  if (companyIds.length === 0) {
    q = query(collection(db, path), orderBy('createdAt', 'desc'));
  } else {
    q = query(collection(db, path), where('companyId', 'in', companyIds), orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const hoses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FireHose));
    callback(hoses);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const addFireHose = async (hose: Omit<FireHose, 'id'>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_hoses') || '[]');
    const newHose = { ...hose, id: `hose-${Date.now()}`, createdAt: Date.now() };
    localStorage.setItem('firesafe_local_hoses', JSON.stringify([newHose, ...localData]));
    return newHose.id;
  }

  const path = 'hoses';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...hose,
      createdAt: Date.now()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateFireHose = async (id: string, hose: Partial<FireHose>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_hoses') || '[]');
    const updated = localData.map((h: any) => h.id === id ? { ...h, ...hose } : h);
    localStorage.setItem('firesafe_local_hoses', JSON.stringify(updated));
    return;
  }
  await updateDoc(doc(db, 'hoses', id), hose);
};

export const deleteFireHose = async (id: string) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_hoses') || '[]');
    const filtered = localData.filter((h: any) => h.id !== id);
    localStorage.setItem('firesafe_local_hoses', JSON.stringify(filtered));
    return;
  }
  await deleteDoc(doc(db, 'hoses', id));
};

export const getFireHoseById = async (id: string): Promise<FireHose | null> => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_hoses') || '[]');
    return localData.find((h: any) => h.id === id) || null;
  }
  const docRef = doc(db, 'hoses', id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as FireHose : null;
};

// First Aid Kits
export const getFirstAidKits = (companyIds: string[], callback: (kits: FirstAidKit[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_kits') || '[]');
    if (companyIds.length === 0) {
      callback(localData);
    } else {
      callback(localData.filter((k: any) => companyIds.includes(k.companyId)));
    }
    return () => {};
  }

  const path = 'first_aid_kits';
  let q;
  if (companyIds.length === 0) {
    q = query(collection(db, path), orderBy('createdAt', 'desc'));
  } else {
    q = query(collection(db, path), where('companyId', 'in', companyIds), orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const kits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FirstAidKit));
    callback(kits);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const addFirstAidKit = async (kit: Omit<FirstAidKit, 'id'>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_kits') || '[]');
    const newKit = { ...kit, id: `kit-${Date.now()}`, createdAt: Date.now() };
    localStorage.setItem('firesafe_local_kits', JSON.stringify([newKit, ...localData]));
    return newKit.id;
  }

  const path = 'first_aid_kits';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...kit,
      createdAt: Date.now()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateFirstAidKit = async (id: string, kit: Partial<FirstAidKit>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_kits') || '[]');
    const updated = localData.map((k: any) => k.id === id ? { ...k, ...kit } : k);
    localStorage.setItem('firesafe_local_kits', JSON.stringify(updated));
    return;
  }
  await updateDoc(doc(db, 'first_aid_kits', id), kit);
};

export const deleteFirstAidKit = async (id: string) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_kits') || '[]');
    const filtered = localData.filter((k: any) => k.id !== id);
    localStorage.setItem('firesafe_local_kits', JSON.stringify(filtered));
    return;
  }
  await deleteDoc(doc(db, 'first_aid_kits', id));
};

export const getFirstAidKitById = async (id: string): Promise<FirstAidKit | null> => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_kits') || '[]');
    return localData.find((k: any) => k.id === id) || null;
  }
  const docRef = doc(db, 'first_aid_kits', id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as FirstAidKit : null;
};

// Inspections
export const getInspectionsByCompany = (companyIds: string[], callback: (ins: Inspection[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_inspections') || '[]');
    if (companyIds.length === 0) {
      callback(localData);
    } else {
      callback(localData.filter((i: any) => companyIds.includes(i.companyId)));
    }
    return () => {};
  }

  const path = 'inspections';
  let q;
  if (companyIds.length === 0) {
    q = query(collection(db, path), orderBy('date', 'desc'));
  } else {
    q = query(collection(db, path), where('companyId', 'in', companyIds), orderBy('date', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const ins = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Inspection));
    callback(ins);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const getInspections = (targetId: string, callback: (ins: Inspection[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_inspections') || '[]');
    const filtered = localData.filter((i: any) => i.targetId === targetId);
    callback(filtered);
    return () => {};
  }

  const path = 'inspections';
  const q = query(collection(db, path), where('targetId', '==', targetId), orderBy('date', 'desc'));
  
  return onSnapshot(q, (snapshot) => {
    const ins = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Inspection));
    callback(ins);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const addInspection = async (ins: Omit<Inspection, 'id'>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_inspections') || '[]');
    const newIns = { ...ins, id: `local-ins-${Date.now()}`, date: Date.now() };
    localStorage.setItem('firesafe_local_inspections', JSON.stringify([newIns, ...localData]));
    
    // Update target equipment's last inspection date
    if (ins.targetType === 'extinguisher') {
      const localExts = JSON.parse(localStorage.getItem('firesafe_local_exts') || '[]');
      const updatedExts = localExts.map((e: any) => 
        e.id === ins.targetId ? { ...e, lastInspectionDate: Date.now() } : e
      );
      localStorage.setItem('firesafe_local_exts', JSON.stringify(updatedExts));
    } else if (ins.targetType === 'lighting') {
      const localLights = JSON.parse(localStorage.getItem('firesafe_local_lighting') || '[]');
      const updatedLights = localLights.map((l: any) => 
        l.id === ins.targetId ? { ...l, lastInspectionDate: Date.now() } : l
      );
      localStorage.setItem('firesafe_local_lighting', JSON.stringify(updatedLights));
    } else if (ins.targetType === 'hose') {
      const localHoses = JSON.parse(localStorage.getItem('firesafe_local_hoses') || '[]');
      const updatedHoses = localHoses.map((h: any) => 
        h.id === ins.targetId ? { ...h, lastInspectionDate: Date.now() } : h
      );
      localStorage.setItem('firesafe_local_hoses', JSON.stringify(updatedHoses));
    } else if (ins.targetType === 'first_aid_kit') {
      const localKits = JSON.parse(localStorage.getItem('firesafe_local_kits') || '[]');
      const updatedKits = localKits.map((k: any) => 
        k.id === ins.targetId ? { ...k, lastInspectionDate: Date.now() } : k
      );
      localStorage.setItem('firesafe_local_kits', JSON.stringify(updatedKits));
    }
    
    return newIns.id;
  }

  const path = 'inspections';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...ins,
      date: Date.now()
    });
    
    // Update target equipment
    let targetColl = '';
    let dateField = 'lastInspectionDate';
    
    if (ins.targetType === 'extinguisher') targetColl = 'extinguishers';
    else if (ins.targetType === 'lighting') {
      targetColl = 'lighting';
    }
    else if (ins.targetType === 'hose') targetColl = 'hoses';
    else if (ins.targetType === 'first_aid_kit') targetColl = 'first_aid_kits';

    if (targetColl) {
      const targetRef = doc(db, targetColl, ins.targetId);
      await updateDoc(targetRef, {
        [dateField]: Date.now(),
      });
    }
    
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Companies
export const getCompanies = (callback: (companies: Company[]) => void, companyIds?: string[]) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_companies') || '[]');
    let filtered = localData;
    if (companyIds && companyIds.length > 0) {
      filtered = localData.filter((c: any) => companyIds.includes(c.id));
    }
    callback(filtered);
    return () => {};
  }

  const path = 'companies';
  let q;
  
  if (companyIds && companyIds.length > 0) {
    // Firestore "in" query limit is 30 items
    const limitedIds = companyIds.slice(0, 30);
    q = query(collection(db, path), where('__name__', 'in', limitedIds));
  } else {
    q = query(collection(db, path), orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const companies = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Company));
    // Sort manually if using "in" query as it doesn't support orderBy on different field easily without index
    if (companyIds && companyIds.length > 0) {
      companies.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
    callback(companies);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const addCompany = async (company: Omit<Company, 'id'>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_companies') || '[]');
    const newCompany = { ...company, id: `comp-${Date.now()}`, createdAt: Date.now() };
    localStorage.setItem('firesafe_local_companies', JSON.stringify([newCompany, ...localData]));
    return newCompany.id;
  }

  const path = 'companies';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...company,
      createdAt: Date.now()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateCompany = async (id: string, company: Partial<Company>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_companies') || '[]');
    const updated = localData.map((c: any) => c.id === id ? { ...c, ...company } : c);
    localStorage.setItem('firesafe_local_companies', JSON.stringify(updated));
    return;
  }
  await updateDoc(doc(db, 'companies', id), company);
};

export const deleteCompany = async (id: string) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_companies') || '[]');
    const filtered = localData.filter((c: any) => c.id !== id);
    localStorage.setItem('firesafe_local_companies', JSON.stringify(filtered));
    return;
  }
  await deleteDoc(doc(db, 'companies', id));
};

// Branches
export const getBranches = (companyId: string, callback: (branches: Branch[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_branches') || '[]');
    callback(localData.filter((b: any) => b.companyId === companyId));
    return () => {};
  }

  const path = 'branches';
  const q = query(collection(db, path), where('companyId', '==', companyId), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Branch)));
  });
};

export const addBranch = async (branch: Omit<Branch, 'id'>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_branches') || '[]');
    const newBranch = { ...branch, id: `branch-${Date.now()}`, createdAt: Date.now() };
    localStorage.setItem('firesafe_local_branches', JSON.stringify([newBranch, ...localData]));
    return newBranch.id;
  }
  return (await addDoc(collection(db, 'branches'), { ...branch, createdAt: Date.now() })).id;
};

export const updateBranch = async (id: string, branch: Partial<Branch>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_branches') || '[]');
    const updated = localData.map((b: any) => b.id === id ? { ...b, ...branch } : b);
    localStorage.setItem('firesafe_local_branches', JSON.stringify(updated));
    return;
  }
  await updateDoc(doc(db, 'branches', id), branch);
};

export const deleteBranch = async (id: string) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_branches') || '[]');
    const filtered = localData.filter((b: any) => b.id !== id);
    localStorage.setItem('firesafe_local_branches', JSON.stringify(filtered));
    return;
  }
  await deleteDoc(doc(db, 'branches', id));
};

// Sectors
export const getSectors = (branchId: string, callback: (sectors: Sector[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_sectors') || '[]');
    callback(localData.filter((s: any) => s.branchId === branchId));
    return () => {};
  }
  const q = query(collection(db, 'sectors'), where('branchId', '==', branchId), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sector)));
  });
};

export const addSector = async (sector: Omit<Sector, 'id'>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_sectors') || '[]');
    const newSector = { ...sector, id: `sector-${Date.now()}`, createdAt: Date.now() };
    localStorage.setItem('firesafe_local_sectors', JSON.stringify([newSector, ...localData]));
    return newSector.id;
  }
  return (await addDoc(collection(db, 'sectors'), { ...sector, createdAt: Date.now() })).id;
};

export const updateSector = async (id: string, sector: Partial<Sector>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_sectors') || '[]');
    const updated = localData.map((s: any) => s.id === id ? { ...s, ...sector } : s);
    localStorage.setItem('firesafe_local_sectors', JSON.stringify(updated));
    return;
  }
  await updateDoc(doc(db, 'sectors', id), sector);
};

export const deleteSector = async (id: string) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_sectors') || '[]');
    const filtered = localData.filter((s: any) => s.id !== id);
    localStorage.setItem('firesafe_local_sectors', JSON.stringify(filtered));
    return;
  }
  await deleteDoc(doc(db, 'sectors', id));
};

// Locations
export const getLocations = (sectorId: string, callback: (locations: Location[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_locations') || '[]');
    callback(localData.filter((l: any) => l.sectorId === sectorId));
    return () => {};
  }
  const q = query(collection(db, 'locations'), where('sectorId', '==', sectorId), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Location)));
  });
};

export const addLocation = async (location: Omit<Location, 'id'>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_locations') || '[]');
    const newLocation = { ...location, id: `loc-${Date.now()}`, createdAt: Date.now() };
    localStorage.setItem('firesafe_local_locations', JSON.stringify([newLocation, ...localData]));
    return newLocation.id;
  }
  return (await addDoc(collection(db, 'locations'), { ...location, createdAt: Date.now() })).id;
};

export const updateLocation = async (id: string, location: Partial<Location>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_locations') || '[]');
    const updated = localData.map((l: any) => l.id === id ? { ...l, ...location } : l);
    localStorage.setItem('firesafe_local_locations', JSON.stringify(updated));
    return;
  }
  await updateDoc(doc(db, 'locations', id), location);
};

export const deleteLocation = async (id: string) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_locations') || '[]');
    const filtered = localData.filter((l: any) => l.id !== id);
    localStorage.setItem('firesafe_local_locations', JSON.stringify(filtered));
    return;
  }
  await deleteDoc(doc(db, 'locations', id));
};

export const getSectorsByCompany = (companyId: string, callback: (sectors: Sector[]) => void) => {
  if (isMockMode()) {
    const branches = JSON.parse(localStorage.getItem('firesafe_local_branches') || '[]').filter((b: any) => b.companyId === companyId);
    const branchIds = branches.map((b: any) => b.id);
    const sectors = JSON.parse(localStorage.getItem('firesafe_local_sectors') || '[]').filter((s: any) => branchIds.includes(s.branchId));
    callback(sectors);
    return () => {};
  }
  
  // This is a bit complex in Firestore without a flat collection or array-contains-any if we don't have branchIds
  // For simplicity, we'll fetch branches first then sectors, or assume we have a way to query sectors by companyId if we added it
  // Since we didn't add companyId to Sector, we fetch branches first.
  const branchesRef = collection(db, 'branches');
  const qBranches = query(branchesRef, where('companyId', '==', companyId));
  
  getDocs(qBranches).then(snapshot => {
    const branchIds = snapshot.docs.map(doc => doc.id);
    if (branchIds.length === 0) {
      callback([]);
      return;
    }
    const sectorsRef = collection(db, 'sectors');
    const qSectors = query(sectorsRef, where('branchId', 'in', branchIds));
    onSnapshot(qSectors, (snap) => {
      callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sector)));
    });
  });
};
export const getUsers = (companyIds: string[], callback: (users: UserProfile[]) => void) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_users') || '[]');
    if (companyIds.length === 0) {
      callback(localData);
    } else {
      callback(localData.filter((u: any) => u.companyIds.some((id: string) => companyIds.includes(id))));
    }
    return () => {};
  }

  const path = 'users';
  let q;
  if (companyIds.length === 0) {
    q = query(collection(db, path), orderBy('createdAt', 'desc'));
  } else {
    q = query(collection(db, path), where('companyIds', 'array-contains-any', companyIds), orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
    callback(users);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, path);
  });
};

export const addUserProfile = async (profile: UserProfile) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_users') || '[]');
    localStorage.setItem('firesafe_local_users', JSON.stringify([profile, ...localData]));
    return;
  }
  await setDoc(doc(db, 'users', profile.uid), profile);
};

export const updateUserProfile = async (uid: string, profile: Partial<UserProfile>) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_users') || '[]');
    const updated = localData.map((u: any) => u.uid === uid ? { ...u, ...profile } : u);
    localStorage.setItem('firesafe_local_users', JSON.stringify(updated));
    return;
  }
  await updateDoc(doc(db, 'users', uid), profile);
};

export const deleteUserProfile = async (uid: string) => {
  if (isMockMode()) {
    const localData = JSON.parse(localStorage.getItem('firesafe_local_users') || '[]');
    const filtered = localData.filter((u: any) => u.uid !== uid);
    localStorage.setItem('firesafe_local_users', JSON.stringify(filtered));
    return;
  }
  await deleteDoc(doc(db, 'users', uid));
};
