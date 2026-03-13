/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  Settings, 
  Users, 
  Database, 
  Upload, 
  LogOut, 
  Menu, 
  X,
  ChevronRight,
  PieChart as PieChartIcon,
  Calendar,
  Search,
  Download,
  Printer,
  Trash2,
  Edit,
  FileSpreadsheet,
  FileJson
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { ms } from 'date-fns/locale';
import { 
  Project, 
  Transaction, 
  User, 
  TabType 
} from './types';
import { 
  INITIAL_PROJECTS, 
  INITIAL_TRANSACTIONS, 
  INITIAL_USERS 
} from './constants';
import { cn } from './types';
import { exportToExcel, exportToPDF } from './utils/exportUtils';

// --- Components ---

const Login = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === '12345') {
      onLogin({ id: '1', name: 'Admin LPNM', email: 'admin@lpnm.gov.my', phone: '012-3456789', username: 'admin' });
    } else {
      setError('ID Pengguna atau Kata Laluan salah');
    }
  };

  const today = new Date();
  const dayName = format(today, 'EEEE', { locale: ms });
  const dateStr = format(today, 'dd MMMM yyyy', { locale: ms });

  return (
    <div className="min-h-screen flex items-center justify-center bg-yellow-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-yellow-400"
      >
        <div className="bg-yellow-400 p-8 text-center">
          <div className="w-24 h-24 bg-white rounded-full mx-auto flex items-center justify-center mb-4 shadow-inner">
            <span className="text-5xl">🍍</span>
          </div>
          <h1 className="text-2xl font-bold text-yellow-900">Selamat Datang</h1>
          <p className="text-yellow-800 font-medium">Lembaga Perindustrian Nanas Malaysia</p>
        </div>
        
        <div className="p-8">
          <div className="mb-6 text-center text-sm text-gray-500">
            <p className="font-semibold text-gray-700">{dayName}</p>
            <p>{dateStr}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ID Pengguna</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kata Laluan</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                placeholder="•••••"
              />
            </div>
            {error && <p className="text-red-500 text-xs italic">{error}</p>}
            <button 
              type="submit"
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 rounded-xl shadow-lg transform active:scale-95 transition-all"
            >
              Log Masuk
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('lpnm_projects');
    return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
  });
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('lpnm_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('lpnm_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [filterProjectId, setFilterProjectId] = useState<string>('all');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    localStorage.setItem('lpnm_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('lpnm_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('lpnm_users', JSON.stringify(users));
  }, [users]);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const filteredTransactions = filterProjectId === 'all' 
    ? transactions 
    : transactions.filter(t => t.projectId === filterProjectId);

  const getProjectSummary = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return null;

    const projectTransactions = transactions.filter(t => t.projectId === projectId);
    const totalExpenditure = projectTransactions.reduce((sum, t) => sum + t.expenditure, 0);
    const totalCommitment = projectTransactions.reduce((sum, t) => sum + t.commitment, 0);
    const totalAllocation = project.allocation + project.adjustment;
    const balance = totalAllocation - (totalExpenditure + totalCommitment);

    return {
      ...project,
      totalAllocation,
      totalExpenditure,
      totalCommitment,
      totalActual: totalExpenditure + totalCommitment,
      balance,
      expenditurePercent: (totalExpenditure / totalAllocation) * 100 || 0,
      commitmentPercent: (totalCommitment / totalAllocation) * 100 || 0,
      totalPercent: ((totalExpenditure + totalCommitment) / totalAllocation) * 100 || 0,
      balancePercent: (balance / totalAllocation) * 100 || 0
    };
  };

  const allSummaries = projects.map(p => getProjectSummary(p.id)!);
  const grandTotalAllocation = allSummaries.reduce((sum, s) => sum + s.totalAllocation, 0);
  const grandTotalExpenditure = allSummaries.reduce((sum, s) => sum + s.totalExpenditure, 0);
  const grandTotalCommitment = allSummaries.reduce((sum, s) => sum + s.totalCommitment, 0);
  const grandTotalBalance = grandTotalAllocation - (grandTotalExpenditure + grandTotalCommitment);

  const navItems = [
    { id: 'dashboard', label: 'Paparan Utama', icon: LayoutDashboard },
    { 
      label: 'Laporan', 
      icon: FileText,
      subItems: [
        { id: 'report-overall', label: 'Laporan Keseluruhan' },
        { id: 'report-monthly', label: 'Laporan Bulanan' },
        { id: 'report-detailed', label: 'Laporan Terperinci' },
      ]
    },
    { id: 'add-transaction', label: 'Tambah Transaksi', icon: PlusCircle },
    { id: 'project-maintenance', label: 'Penyelenggaraan Projek', icon: Settings },
    { 
      label: 'Penyelenggaraan Sistem', 
      icon: Database,
      subItems: [
        { id: 'system-users', label: 'Tambah User Baru' },
        { id: 'system-backup', label: 'Back-up & Restore' },
        { id: 'system-upload', label: 'Upload Data' },
      ]
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900 overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-yellow-500 text-yellow-900 flex flex-col shadow-xl z-20"
      >
        <div className="p-4 flex items-center justify-between border-b border-yellow-600/20">
          {isSidebarOpen && (
            <div className="flex items-center gap-2">
              <span className="text-2xl">🍍</span>
              <span className="font-bold text-lg leading-tight">LPNM 2026</span>
            </div>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-yellow-600 rounded-lg transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {navItems.map((item, idx) => (
            <div key={idx}>
              {item.id ? (
                <button
                  onClick={() => setActiveTab(item.id as TabType)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all",
                    activeTab === item.id 
                      ? "bg-white text-yellow-600 shadow-md font-bold" 
                      : "hover:bg-yellow-600/50"
                  )}
                >
                  <item.icon size={20} />
                  {isSidebarOpen && <span>{item.label}</span>}
                </button>
              ) : (
                <div className="space-y-1">
                  <div className={cn(
                    "flex items-center gap-3 px-3 py-2 text-yellow-900/60 text-xs font-bold uppercase tracking-wider mt-4",
                    !isSidebarOpen && "justify-center"
                  )}>
                    {isSidebarOpen ? <span>{item.label}</span> : <div className="h-px w-full bg-yellow-600/20" />}
                  </div>
                  {item.subItems?.map(sub => (
                    <button
                      key={sub.id}
                      onClick={() => setActiveTab(sub.id as TabType)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm",
                        activeTab === sub.id 
                          ? "bg-white text-yellow-600 shadow-md font-bold" 
                          : "hover:bg-yellow-600/50"
                      )}
                    >
                      <div className="w-5 flex justify-center">•</div>
                      {isSidebarOpen && <span>{sub.label}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-yellow-600/20">
          <button 
            onClick={() => setUser(null)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-red-500 hover:text-white transition-all text-sm font-medium",
              !isSidebarOpen && "justify-center"
            )}
          >
            <LogOut size={20} />
            {isSidebarOpen && <span>Log Keluar</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between shadow-sm">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            {navItems.find(n => n.id === activeTab)?.label || 
             navItems.flatMap(n => n.subItems || []).find(s => s.id === activeTab)?.label}
          </h2>
          
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-sm font-bold text-gray-700">{user.name}</span>
              <span className="text-xs text-gray-500">{format(new Date(), 'dd/MM/yyyy')}</span>
            </div>
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center border-2 border-yellow-400">
              <Users size={20} className="text-yellow-600" />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && (
                <DashboardView 
                  summaries={allSummaries} 
                  grandTotalAllocation={grandTotalAllocation}
                  grandTotalExpenditure={grandTotalExpenditure}
                  grandTotalBalance={grandTotalBalance}
                />
              )}
              
              {(activeTab === 'report-overall' || activeTab === 'report-monthly' || activeTab === 'report-detailed') && (
                <ReportsView 
                  type={activeTab} 
                  projects={projects}
                  summaries={allSummaries}
                  transactions={transactions}
                  filterProjectId={filterProjectId}
                  setFilterProjectId={setFilterProjectId}
                  grandTotalAllocation={grandTotalAllocation}
                  onDeleteTransaction={(id) => {
                    if (confirm('Adakah anda pasti ingin menghapus transaksi ini?')) {
                      setTransactions(prev => prev.filter(t => t.id !== id));
                    }
                  }}
                  onEditTransaction={(t: Transaction) => {
                    setEditingTransaction(t);
                    setActiveTab('add-transaction');
                  }}
                />
              )}

              {activeTab === 'add-transaction' && (
                <TransactionForm 
                  projects={projects}
                  editingTransaction={editingTransaction}
                  onSave={(t: any) => {
                    if (editingTransaction) {
                      setTransactions(prev => prev.map(item => item.id === editingTransaction.id ? { ...t, id: editingTransaction.id } : item));
                      setEditingTransaction(null);
                    } else {
                      setTransactions(prev => [...prev, { ...t, id: Date.now().toString() }]);
                    }
                    setActiveTab('report-detailed');
                  }}
                  onCancel={() => {
                    setEditingTransaction(null);
                    setActiveTab('report-detailed');
                  }}
                />
              )}

              {activeTab === 'project-maintenance' && (
                <ProjectMaintenance 
                  projects={projects}
                  onSave={(p) => setProjects(prev => {
                    const exists = prev.find(item => item.id === p.id);
                    if (exists) return prev.map(item => item.id === p.id ? p : item);
                    return [...prev, { ...p, id: Date.now().toString() }];
                  })}
                  onDelete={(id) => setProjects(prev => prev.filter(p => p.id !== id))}
                />
              )}

              {activeTab === 'system-users' && (
                <UserMaintenance 
                  users={users}
                  onSave={(u) => setUsers(prev => [...prev, { ...u, id: Date.now().toString() }])}
                  onDelete={(id) => setUsers(prev => prev.filter(u => u.id !== id))}
                />
              )}

              {activeTab === 'system-backup' && (
                <BackupRestore 
                  data={{ projects, transactions, users }}
                  onRestore={(data) => {
                    if (data.projects) setProjects(data.projects);
                    if (data.transactions) setTransactions(data.transactions);
                    if (data.users) setUsers(data.users);
                    alert('Data berjaya dipulihkan!');
                  }}
                />
              )}

              {activeTab === 'system-upload' && (
                <UploadData 
                  onUpload={(newTransactions) => {
                    setTransactions(prev => [...prev, ...newTransactions]);
                    alert('Data berjaya dimuat naik!');
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// --- Sub-Views ---

const DashboardView = ({ summaries, grandTotalAllocation, grandTotalExpenditure, grandTotalBalance }: any) => {
  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border-l-8 border-yellow-400">
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">Jumlah Peruntukan</p>
          <h3 className="text-3xl font-bold text-gray-800 mt-1">RM {grandTotalAllocation.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border-l-8 border-green-400">
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">Jumlah Belanja</p>
          <h3 className="text-3xl font-bold text-gray-800 mt-1">RM {grandTotalExpenditure.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border-l-8 border-blue-400">
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">Baki Peruntukan</p>
          <h3 className="text-3xl font-bold text-gray-800 mt-1">RM {grandTotalBalance.toLocaleString()}</h3>
        </div>
      </div>

      {/* Chart & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm">
          <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
            <PieChartIcon className="text-yellow-500" /> Ringkasan Projek
          </h4>
          <div className="space-y-4">
            {summaries.map((s: any) => (
              <div key={s.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">{s.name}</span>
                  <span className="text-gray-500">{s.totalPercent.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${s.totalPercent}%` }}
                    className="bg-yellow-400 h-full rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm overflow-hidden">
          <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
            <FileText className="text-yellow-500" /> Status Perbelanjaan
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="pb-3 font-bold text-gray-400 uppercase tracking-wider">Projek</th>
                  <th className="pb-3 font-bold text-gray-400 uppercase tracking-wider text-right">Belanja</th>
                  <th className="pb-3 font-bold text-gray-400 uppercase tracking-wider text-right">Baki</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {summaries.map((s: any) => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 font-medium text-gray-700">{s.code}</td>
                    <td className="py-4 text-right text-green-600 font-bold">RM {s.totalExpenditure.toLocaleString()}</td>
                    <td className="py-4 text-right text-blue-600 font-bold">RM {s.balance.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const ReportsView = ({ type, projects, summaries, transactions, filterProjectId, setFilterProjectId, grandTotalAllocation, onDeleteTransaction, onEditTransaction }: any) => {
  const filteredSummaries = filterProjectId === 'all' ? summaries : summaries.filter((s: any) => s.id === filterProjectId);
  
  // Sort transactions by date for running balance
  const sortedTransactions = useMemo(() => {
    const ts = filterProjectId === 'all' ? transactions : transactions.filter((t: any) => t.projectId === filterProjectId);
    return [...ts].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [transactions, filterProjectId]);

  // Calculate detailed report with running balance
  const detailedReportData = useMemo(() => {
    let currentBalance = filterProjectId === 'all' 
      ? grandTotalAllocation 
      : (projects.find((p: any) => p.id === filterProjectId)?.allocation || 0) + (projects.find((p: any) => p.id === filterProjectId)?.adjustment || 0);
    
    return sortedTransactions.map(t => {
      const total = t.expenditure + t.commitment;
      currentBalance -= total;
      return { ...t, runningBalance: currentBalance };
    });
  }, [sortedTransactions, filterProjectId, grandTotalAllocation, projects]);

  const monthlyReportData = useMemo(() => {
    const months = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
    let cumulativeExpenditure = 0;
    const totalAlloc = filterProjectId === 'all' 
      ? grandTotalAllocation 
      : (projects.find((p: any) => p.id === filterProjectId)?.allocation || 0) + (projects.find((p: any) => p.id === filterProjectId)?.adjustment || 0);

    return months.map((month, idx) => {
      const monthTransactions = sortedTransactions.filter((t: any) => new Date(t.date).getMonth() === idx);
      const exp = monthTransactions.reduce((a: any, b: any) => a + b.expenditure, 0);
      const comm = monthTransactions.reduce((a: any, b: any) => a + b.commitment, 0);
      const total = exp + comm;
      cumulativeExpenditure += total;
      return {
        month,
        exp,
        comm,
        total,
        balance: totalAlloc - cumulativeExpenditure
      };
    });
  }, [sortedTransactions, filterProjectId, grandTotalAllocation, projects]);

  const handleExportExcel = () => {
    let data = [];
    if (type === 'report-overall') {
      data = filteredSummaries.map((s: any) => ({
        'Kod Projek': s.code,
        'Nama Projek': s.name,
        'Peruntukan': s.allocation,
        'Pelarasan': s.adjustment,
        'Jumlah Peruntukan': s.totalAllocation,
        'Belanja': s.totalExpenditure,
        '% Belanja': s.expenditurePercent.toFixed(2),
        'Tanggungan': s.totalCommitment,
        '% Tanggungan': s.commitmentPercent.toFixed(2),
        'Jumlah Belanja': s.totalActual,
        '% Jumlah Belanja': s.totalPercent.toFixed(2),
        'Baki': s.balance,
        '% Baki': s.balancePercent.toFixed(2)
      }));
    } else if (type === 'report-detailed') {
      data = detailedReportData.map((t: any) => ({
        'Tarikh': t.date,
        'Tarikh Bayaran': t.paymentDate || '-',
        'Pembekal': t.supplier,
        'No LO': t.loNo,
        'SSM/IC': t.ssmIc,
        'Belanja': t.expenditure,
        'Tanggungan': t.commitment,
        'Jumlah': t.expenditure + t.commitment,
        'Baki': t.runningBalance,
        'Butiran': t.details
      }));
    } else if (type === 'report-monthly') {
      data = monthlyReportData.map((m: any) => ({
        'Bulan': m.month,
        'Belanja': m.exp,
        'Tanggungan': m.comm,
        'Jumlah Belanja': m.total,
        'Baki Bulanan': m.balance
      }));
    }
    exportToExcel(data, `Laporan_${type}_${format(new Date(), 'yyyyMMdd')}`);
  };

  const handleExportPDF = () => {
    let headers: string[][] = [];
    let data: any[][] = [];
    let title = "";

    if (type === 'report-overall') {
      title = "Laporan Keseluruhan Perbelanjaan Pembangunan 2026";
      headers = [['Kod', 'Projek', 'Peruntukan', 'Belanja', 'Tanggungan', 'Jumlah', 'Baki']];
      data = filteredSummaries.map((s: any) => [
        s.code, s.name, s.totalAllocation.toLocaleString(), s.totalExpenditure.toLocaleString(), 
        s.totalCommitment.toLocaleString(), s.totalActual.toLocaleString(), s.balance.toLocaleString()
      ]);
      const totalAlloc = filteredSummaries.reduce((a: number, b: any) => a + b.totalAllocation, 0);
      const totalExp = filteredSummaries.reduce((a: number, b: any) => a + b.totalExpenditure, 0);
      const totalComm = filteredSummaries.reduce((a: number, b: any) => a + b.totalCommitment, 0);
      const totalActual = filteredSummaries.reduce((a: number, b: any) => a + b.totalActual, 0);
      const totalBal = filteredSummaries.reduce((a: number, b: any) => a + b.balance, 0);
      data.push(['JUMLAH', '', totalAlloc.toLocaleString(), totalExp.toLocaleString(), totalComm.toLocaleString(), totalActual.toLocaleString(), totalBal.toLocaleString()]);
    } else if (type === 'report-detailed') {
      title = "Laporan Terperinci Perbelanjaan Pembangunan 2026";
      headers = [['Tarikh', 'Pembekal', 'No LO', 'Belanja', 'Tanggungan', 'Jumlah', 'Baki', 'Butiran']];
      data = detailedReportData.map((t: any) => [
        t.date, t.supplier, t.loNo, t.expenditure.toLocaleString(), t.commitment.toLocaleString(), 
        (t.expenditure + t.commitment).toLocaleString(), t.runningBalance.toLocaleString(), t.details
      ]);
      const totalExp = detailedReportData.reduce((a: any, b: any) => a + b.expenditure, 0);
      const totalComm = detailedReportData.reduce((a: any, b: any) => a + b.commitment, 0);
      data.push(['JUMLAH', '', '', totalExp.toLocaleString(), totalComm.toLocaleString(), (totalExp + totalComm).toLocaleString(), '', '']);
    } else if (type === 'report-monthly') {
      title = "Laporan Bulanan Perbelanjaan Pembangunan 2026";
      headers = [['Bulan', 'Belanja', 'Tanggungan', 'Jumlah Belanja', 'Baki Bulanan']];
      data = monthlyReportData.map((m: any) => [
        m.month, m.exp.toLocaleString(), m.comm.toLocaleString(), m.total.toLocaleString(), m.balance.toLocaleString()
      ]);
      const totalExp = monthlyReportData.reduce((a: any, b: any) => a + b.exp, 0);
      const totalComm = monthlyReportData.reduce((a: any, b: any) => a + b.comm, 0);
      const totalActual = monthlyReportData.reduce((a: any, b: any) => a + b.total, 0);
      data.push(['JUMLAH', totalExp.toLocaleString(), totalComm.toLocaleString(), totalActual.toLocaleString(), '']);
    }

    exportToPDF(title, headers, data, `Laporan_${type}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl shadow-sm">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <select 
              value={filterProjectId}
              onChange={(e) => setFilterProjectId(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none appearance-none"
            >
              <option value="all">Semua Projek</option>
              {projects.map((p: any) => (
                <option key={p.id} value={p.id}>{p.code} - {p.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button onClick={() => window.print()} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-medium">
            <Printer size={18} /> Cetak
          </button>
          <button onClick={handleExportExcel} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-xl transition-colors font-medium">
            <FileSpreadsheet size={18} /> Excel
          </button>
          <button onClick={handleExportPDF} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-xl transition-colors font-medium">
            <FileText size={18} /> PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {type === 'report-overall' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-yellow-50 text-yellow-900">
                <tr>
                  <th className="px-4 py-4 font-bold uppercase">Kod</th>
                  <th className="px-4 py-4 font-bold uppercase">Projek</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Peruntukan</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Pelarasan</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Jum. Peruntukan</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Belanja</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">%</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Tanggungan</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">%</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Jum. Belanja</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">%</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Baki</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSummaries.map((s: any) => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 font-bold">{s.code}</td>
                    <td className="px-4 py-4">{s.name}</td>
                    <td className="px-4 py-4 text-right">{s.allocation.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right">{s.adjustment.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right font-bold">{s.totalAllocation.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right text-green-600">{s.totalExpenditure.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right text-gray-400">{s.expenditurePercent.toFixed(1)}%</td>
                    <td className="px-4 py-4 text-right text-orange-600">{s.totalCommitment.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right text-gray-400">{s.commitmentPercent.toFixed(1)}%</td>
                    <td className="px-4 py-4 text-right font-bold">{s.totalActual.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right text-gray-400">{s.totalPercent.toFixed(1)}%</td>
                    <td className="px-4 py-4 text-right text-blue-600 font-bold">{s.balance.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right text-gray-400">{s.balancePercent.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 font-bold border-t-2 border-gray-200">
                <tr>
                  <td colSpan={2} className="px-4 py-4 text-center">JUMLAH KESELURUHAN</td>
                  <td className="px-4 py-4 text-right">{filteredSummaries.reduce((a: any, b: any) => a + b.allocation, 0).toLocaleString()}</td>
                  <td className="px-4 py-4 text-right">{filteredSummaries.reduce((a: any, b: any) => a + b.adjustment, 0).toLocaleString()}</td>
                  <td className="px-4 py-4 text-right">{filteredSummaries.reduce((a: any, b: any) => a + b.totalAllocation, 0).toLocaleString()}</td>
                  <td className="px-4 py-4 text-right text-green-600">{filteredSummaries.reduce((a: any, b: any) => a + b.totalExpenditure, 0).toLocaleString()}</td>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4 text-right text-orange-600">{filteredSummaries.reduce((a: any, b: any) => a + b.totalCommitment, 0).toLocaleString()}</td>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4 text-right">{filteredSummaries.reduce((a: any, b: any) => a + b.totalActual, 0).toLocaleString()}</td>
                  <td className="px-4 py-4"></td>
                  <td className="px-4 py-4 text-right text-blue-600">{filteredSummaries.reduce((a: any, b: any) => a + b.balance, 0).toLocaleString()}</td>
                  <td className="px-4 py-4"></td>
                </tr>
              </tfoot>
            </table>
          )}

          {type === 'report-detailed' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-yellow-50 text-yellow-900">
                <tr>
                  <th className="px-4 py-4 font-bold uppercase">Tarikh</th>
                  <th className="px-4 py-4 font-bold uppercase">Bayaran</th>
                  <th className="px-4 py-4 font-bold uppercase">Pembekal</th>
                  <th className="px-4 py-4 font-bold uppercase">No LO</th>
                  <th className="px-4 py-4 font-bold uppercase">SSM/IC</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Belanja</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Tanggungan</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Jumlah</th>
                  <th className="px-4 py-4 font-bold uppercase text-right">Baki</th>
                  <th className="px-4 py-4 font-bold uppercase">Butiran</th>
                  <th className="px-4 py-4 font-bold uppercase text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {detailedReportData.map((t: any) => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">{t.date}</td>
                    <td className="px-4 py-4">{t.paymentDate || '-'}</td>
                    <td className="px-4 py-4 font-medium">{t.supplier}</td>
                    <td className="px-4 py-4">{t.loNo}</td>
                    <td className="px-4 py-4">{t.ssmIc}</td>
                    <td className="px-4 py-4 text-right text-green-600 font-bold">{t.expenditure.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right text-orange-600 font-bold">{t.commitment.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right font-bold">{(t.expenditure + t.commitment).toLocaleString()}</td>
                    <td className="px-4 py-4 text-right text-blue-600 font-bold">{t.runningBalance.toLocaleString()}</td>
                    <td className="px-4 py-4 truncate max-w-[150px]">{t.details}</td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => onEditTransaction(t)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={14} /></button>
                        <button onClick={() => onDeleteTransaction(t.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 font-bold border-t-2 border-gray-200">
                <tr>
                  <td colSpan={5} className="px-4 py-4 text-center">JUMLAH KESELURUHAN</td>
                  <td className="px-4 py-4 text-right text-green-600">{detailedReportData.reduce((a: any, b: any) => a + b.expenditure, 0).toLocaleString()}</td>
                  <td className="px-4 py-4 text-right text-orange-600">{detailedReportData.reduce((a: any, b: any) => a + b.commitment, 0).toLocaleString()}</td>
                  <td className="px-4 py-4 text-right">{(detailedReportData.reduce((a: any, b: any) => a + b.expenditure, 0) + detailedReportData.reduce((a: any, b: any) => a + b.commitment, 0)).toLocaleString()}</td>
                  <td colSpan={3}></td>
                </tr>
              </tfoot>
            </table>
          )}

          {type === 'report-monthly' && (
            <table className="w-full text-left text-sm">
              <thead className="bg-yellow-50 text-yellow-900">
                <tr>
                  <th className="px-6 py-4 font-bold uppercase">Bulan</th>
                  <th className="px-6 py-4 font-bold uppercase text-right">Belanja (RM)</th>
                  <th className="px-6 py-4 font-bold uppercase text-right">Tanggungan (RM)</th>
                  <th className="px-6 py-4 font-bold uppercase text-right">Jumlah Belanja (RM)</th>
                  <th className="px-6 py-4 font-bold uppercase text-right">Baki Bulanan (RM)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {monthlyReportData.map((m: any) => (
                  <tr key={m.month} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium">{m.month}</td>
                    <td className="px-6 py-4 text-right text-green-600">{m.exp.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right text-orange-600">{m.comm.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right font-bold">{m.total.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right text-blue-600 font-bold">{m.balance.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 font-bold border-t-2 border-gray-200">
                <tr>
                  <td className="px-6 py-4 text-center">JUMLAH KESELURUHAN</td>
                  <td className="px-6 py-4 text-right text-green-600">{monthlyReportData.reduce((a: any, b: any) => a + b.exp, 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-right text-orange-600">{monthlyReportData.reduce((a: any, b: any) => a + b.comm, 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">{(monthlyReportData.reduce((a: any, b: any) => a + b.exp, 0) + monthlyReportData.reduce((a: any, b: any) => a + b.comm, 0)).toLocaleString()}</td>
                  <td className="px-6 py-4"></td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

const TransactionForm = ({ projects, onSave, editingTransaction, onCancel }: any) => {
  const [formData, setFormData] = useState<Partial<Transaction>>({
    projectId: projects[0]?.id || '',
    date: format(new Date(), 'yyyy-MM-dd'),
    paymentDate: '',
    supplier: '',
    loNo: '',
    ssmIc: '',
    expenditure: 0,
    commitment: 0,
    details: ''
  });

  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        ...editingTransaction,
        paymentDate: editingTransaction.paymentDate || ''
      });
    }
  }, [editingTransaction]);

  // Logic: If paymentDate is entered, move commitment to expenditure
  const handlePaymentDateChange = (val: string) => {
    if (val) {
      setFormData(prev => ({
        ...prev,
        paymentDate: val,
        expenditure: (prev.expenditure || 0) + (prev.commitment || 0),
        commitment: 0
      }));
    } else {
      setFormData(prev => ({ ...prev, paymentDate: val }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.projectId || !formData.supplier || !formData.loNo) {
      alert('Sila isi maklumat wajib');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-3xl shadow-sm">
      <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
        <PlusCircle className="text-yellow-500" /> Daftar Transaksi Baru
      </h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-sm font-bold text-gray-700 mb-2">Projek</label>
          <select 
            value={formData.projectId}
            onChange={(e) => setFormData({...formData, projectId: e.target.value})}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none"
          >
            {projects.map((p: any) => (
              <option key={p.id} value={p.id}>{p.code} - {p.name}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Tarikh Transaksi</label>
          <input 
            type="date" 
            value={formData.date}
            onChange={(e) => setFormData({...formData, date: e.target.value})}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Tarikh Bayaran (Opsional)</label>
          <input 
            type="date" 
            value={formData.paymentDate || ''}
            onChange={(e) => handlePaymentDateChange(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Nama Pembekal</label>
          <input 
            type="text" 
            value={formData.supplier}
            onChange={(e) => setFormData({...formData, supplier: e.target.value})}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none"
            placeholder="Contoh: Syarikat Nanas Jaya"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">No LO</label>
          <input 
            type="text" 
            value={formData.loNo}
            onChange={(e) => setFormData({...formData, loNo: e.target.value})}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none"
            placeholder="LO-2026-XXX"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">No SSM / No IC</label>
          <input 
            type="text" 
            value={formData.ssmIc}
            onChange={(e) => setFormData({...formData, ssmIc: e.target.value})}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Belanja (RM)</label>
            <input 
              type="number" 
              value={formData.expenditure}
              onChange={(e) => setFormData({...formData, expenditure: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Tanggungan (RM)</label>
            <input 
              type="number" 
              value={formData.commitment}
              onChange={(e) => setFormData({...formData, commitment: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-bold text-gray-700 mb-2">Butiran Perbelanjaan</label>
          <textarea 
            rows={3}
            value={formData.details}
            onChange={(e) => setFormData({...formData, details: e.target.value})}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-400 outline-none"
          />
        </div>

        <div className="md:col-span-2 pt-4 flex gap-4">
          {onCancel && (
            <button 
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-4 rounded-2xl transition-all"
            >
              Batal
            </button>
          )}
          <button 
            type="submit"
            className="flex-[2] bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-4 rounded-2xl shadow-lg transform active:scale-95 transition-all"
          >
            {editingTransaction ? 'Kemaskini Transaksi' : 'Simpan Transaksi'}
          </button>
        </div>
      </form>
    </div>
  );
};

const ProjectMaintenance = ({ projects, onSave, onDelete }: any) => {
  const [isAdding, setIsAdding] = useState(false);
  const [current, setCurrent] = useState<Partial<Project>>({ code: '', name: '', allocation: 0, adjustment: 0 });

  const handleSave = () => {
    if (!current.code || !current.name) return;
    onSave(current);
    setIsAdding(false);
    setCurrent({ code: '', name: '', allocation: 0, adjustment: 0 });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Senarai Projek</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-yellow-500 text-white px-6 py-2 rounded-xl font-bold shadow-md hover:bg-yellow-600 transition-all flex items-center gap-2"
        >
          <PlusCircle size={18} /> Tambah Projek
        </button>
      </div>

      {isAdding && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 rounded-3xl shadow-sm border-2 border-yellow-400">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input placeholder="Kod Projek" value={current.code} onChange={e => setCurrent({...current, code: e.target.value})} className="px-4 py-2 bg-gray-50 border rounded-xl" />
            <input placeholder="Nama Projek" value={current.name} onChange={e => setCurrent({...current, name: e.target.value})} className="px-4 py-2 bg-gray-50 border rounded-xl" />
            <input type="number" placeholder="Peruntukan" value={current.allocation} onChange={e => setCurrent({...current, allocation: Number(e.target.value)})} className="px-4 py-2 bg-gray-50 border rounded-xl" />
            <input type="number" placeholder="Pelarasan" value={current.adjustment} onChange={e => setCurrent({...current, adjustment: Number(e.target.value)})} className="px-4 py-2 bg-gray-50 border rounded-xl" />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-gray-500 font-bold">Batal</button>
            <button onClick={handleSave} className="px-6 py-2 bg-yellow-500 text-white rounded-xl font-bold">Simpan</button>
          </div>
        </motion.div>
      )}

      <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs">Kod</th>
              <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs">Nama Projek</th>
              <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs text-right">Peruntukan</th>
              <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs text-right">Pelarasan</th>
              <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs text-center">Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {projects.map((p: any) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-bold">{p.code}</td>
                <td className="px-6 py-4">{p.name}</td>
                <td className="px-6 py-4 text-right">RM {p.allocation.toLocaleString()}</td>
                <td className="px-6 py-4 text-right">RM {p.adjustment.toLocaleString()}</td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => { setCurrent(p); setIsAdding(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={16} /></button>
                    <button onClick={() => onDelete(p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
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

const UserMaintenance = ({ users, onSave, onDelete }: any) => {
  const [isAdding, setIsAdding] = useState(false);
  const [current, setCurrent] = useState<Partial<User>>({ name: '', email: '', phone: '', username: '', password: '' });

  const handleSave = () => {
    if (!current.username || !current.name) return;
    onSave(current);
    setIsAdding(false);
    setCurrent({ name: '', email: '', phone: '', username: '', password: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Pengurusan Pengguna</h3>
        <button onClick={() => setIsAdding(true)} className="bg-yellow-500 text-white px-6 py-2 rounded-xl font-bold shadow-md hover:bg-yellow-600 transition-all flex items-center gap-2">
          <PlusCircle size={18} /> Tambah User
        </button>
      </div>

      {isAdding && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 rounded-3xl shadow-sm border-2 border-yellow-400">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input placeholder="Nama Penuh" value={current.name} onChange={e => setCurrent({...current, name: e.target.value})} className="px-4 py-2 bg-gray-50 border rounded-xl" />
            <input placeholder="E-mel" value={current.email} onChange={e => setCurrent({...current, email: e.target.value})} className="px-4 py-2 bg-gray-50 border rounded-xl" />
            <input placeholder="No Telefon" value={current.phone} onChange={e => setCurrent({...current, phone: e.target.value})} className="px-4 py-2 bg-gray-50 border rounded-xl" />
            <input placeholder="ID Pengguna" value={current.username} onChange={e => setCurrent({...current, username: e.target.value})} className="px-4 py-2 bg-gray-50 border rounded-xl" />
            <input type="password" placeholder="Kata Laluan" value={current.password} onChange={e => setCurrent({...current, password: e.target.value})} className="px-4 py-2 bg-gray-50 border rounded-xl" />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-gray-500 font-bold">Batal</button>
            <button onClick={handleSave} className="px-6 py-2 bg-yellow-500 text-white rounded-xl font-bold">Simpan</button>
          </div>
        </motion.div>
      )}

      <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs">Nama</th>
              <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs">ID Pengguna</th>
              <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs">E-mel</th>
              <th className="px-6 py-4 font-bold text-gray-400 uppercase text-xs text-center">Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u: any) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-bold">{u.name}</td>
                <td className="px-6 py-4">{u.username}</td>
                <td className="px-6 py-4">{u.email}</td>
                <td className="px-6 py-4 text-center">
                  <button onClick={() => onDelete(u.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const BackupRestore = ({ data, onRestore }: any) => {
  const handleBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LPNM_Backup_${format(new Date(), 'yyyyMMdd_HHmm')}.json`;
    link.click();
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        onRestore(parsed);
      } catch (err) {
        alert('Format fail tidak sah');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm text-center">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Download size={32} />
        </div>
        <h4 className="text-xl font-bold mb-2">Backup Data</h4>
        <p className="text-gray-500 mb-6 text-sm">Muat turun semua data sistem dalam format JSON untuk simpanan selamat.</p>
        <button onClick={handleBackup} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2">
          <FileJson size={20} /> Muat Turun Backup
        </button>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm text-center">
        <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Upload size={32} />
        </div>
        <h4 className="text-xl font-bold mb-2">Restore Data</h4>
        <p className="text-gray-500 mb-6 text-sm">Muat naik fail backup (.json) untuk memulihkan data sistem.</p>
        <label className="w-full bg-orange-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer">
          <Database size={20} /> Pilih Fail Backup
          <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
        </label>
      </div>
    </div>
  );
};

const UploadData = ({ onUpload }: any) => {
  const downloadTemplate = () => {
    const headers = [['Tarikh', 'Tarikh Bayaran', 'Pembekal', 'No LO', 'SSM/IC', 'Belanja', 'Tanggungan', 'Butiran']];
    const ws = XLSX.utils.aoa_to_sheet(headers);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'Template_Muat_Naik_LPNM.xlsx');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      // Map excel data to Transaction type
      const mapped = data.map((row: any) => ({
        projectId: '1', // Default to first project for now
        date: row['Tarikh'] || format(new Date(), 'yyyy-MM-dd'),
        paymentDate: row['Tarikh Bayaran'] || null,
        supplier: row['Pembekal'] || 'Unknown',
        loNo: row['No LO'] || 'N/A',
        ssmIc: row['SSM/IC'] || '',
        expenditure: Number(row['Belanja']) || 0,
        commitment: Number(row['Tanggungan']) || 0,
        details: row['Butiran'] || '',
        id: Math.random().toString(36).substr(2, 9)
      }));
      
      onUpload(mapped);
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl shadow-sm text-center">
      <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
        <Upload size={40} />
      </div>
      <h4 className="text-2xl font-bold mb-4">Muat Naik Butiran Perbelanjaan</h4>
      <p className="text-gray-500 mb-8">Sila gunakan templat yang disediakan untuk memastikan format data adalah betul.</p>
      
      <div className="flex flex-col gap-4">
        <button onClick={downloadTemplate} className="flex items-center justify-center gap-2 text-yellow-600 font-bold hover:underline">
          <Download size={18} /> Muat Turun Templat (.xlsx)
        </button>
        
        <label className="mt-4 w-full bg-green-600 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-green-700 transition-all cursor-pointer flex items-center justify-center gap-2">
          <FileSpreadsheet size={24} /> Pilih Fail Excel (.xlsx)
          <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>
    </div>
  );
};

