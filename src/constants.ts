import { Project, Transaction, User } from './types';

export const INITIAL_PROJECTS: Project[] = [
  { id: '1', code: 'P01', name: 'Pembangunan Ladang Nanas', allocation: 1000000, adjustment: 0 },
  { id: '2', code: 'P02', name: 'Penyelidikan & Pembangunan', allocation: 500000, adjustment: 50000 },
  { id: '3', code: 'P03', name: 'Pemasaran & Promosi', allocation: 300000, adjustment: -20000 },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't1',
    projectId: '1',
    date: '2026-01-15',
    paymentDate: '2026-01-20',
    supplier: 'Syarikat Baja Maju',
    loNo: 'LO-2026-001',
    ssmIc: '123456-W',
    expenditure: 5000,
    commitment: 0,
    details: 'Pembelian baja organik',
  },
  {
    id: 't2',
    projectId: '1',
    date: '2026-02-10',
    paymentDate: null,
    supplier: 'Peralatan Tani Sdn Bhd',
    loNo: 'LO-2026-002',
    ssmIc: '789012-K',
    expenditure: 0,
    commitment: 12000,
    details: 'Pembelian traktor mini',
  },
];

export const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    name: 'Administrator',
    email: 'admin@lpnm.gov.my',
    phone: '012-3456789',
    username: 'admin',
    password: '123', // In a real app, this would be hashed
  },
];
