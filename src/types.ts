import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Project {
  id: string;
  code: string;
  name: string;
  allocation: number;
  adjustment: number;
}

export interface Transaction {
  id: string;
  projectId: string;
  date: string;
  paymentDate: string | null;
  supplier: string;
  loNo: string;
  ssmIc: string;
  expenditure: number;
  commitment: number;
  details: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  username: string;
  password?: string;
}

export type TabType = 
  | 'dashboard' 
  | 'report-overall' 
  | 'report-monthly' 
  | 'report-detailed' 
  | 'add-transaction' 
  | 'project-maintenance' 
  | 'system-users' 
  | 'system-backup' 
  | 'system-upload';
