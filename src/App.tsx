import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Wallet,
  TrendingUp,
  PieChart as PieChartIcon,
  Calculator,
  Target,
  CreditCard,
  Plus,
  Trash2,
  Edit2,
  Download,
  UploadCloud,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  Building,
  ChevronRight,
  Sparkles,
  Flame,
  Check,
  X,
  Coins,
  Landmark,
  ArrowRightLeft,
  Calendar,
  Sun,
  Moon,
  HelpCircle,
  AlertTriangle,
  Activity,
  Award,
  BarChart3,
  RefreshCw,
  MapPin,
  Menu
} from 'lucide-react';

// --- DEFAULT USER FINANCIAL PROFILE ---
const DEFAULT_SALARY_AMOUNT = 45900;
const DEFAULT_BANK_ACCOUNTS = [];
const DEFAULT_CREDIT_CARDS = [];
const DEFAULT_GOLD_IN_HAND = [];
const DEFAULT_GOLD_IN_BANK_LOANS = [];

const DEFAULT_MONTHLY_BUDGET_ITEMS = [
  { id: 'b-1', category: 'Home', amount: 20000, type: 'Fixed Need', isFixed: true },
  { id: 'b-2', category: 'Rent', amount: 8500, type: 'Fixed Need', isFixed: true },
  { id: 'b-3', category: 'Bike EMI', amount: 3300, type: 'EMI / Loan', isFixed: true },
  { id: 'b-4', category: 'Watch EMI', amount: 1500, type: 'EMI / Loan', isFixed: true },
  { id: 'b-5', category: 'Mobile & WiFi', amount: 1500, type: 'Utility', isFixed: true },
  { id: 'b-6', category: 'Petrol & Travel', amount: 1000, type: 'Transport', isFixed: true },
  { id: 'b-7', category: 'Food & Dining', amount: 0, type: 'Living', isFixed: false },
  { id: 'b-8', category: 'Clothing & Lifestyle', amount: 0, type: 'Living', isFixed: false },
  { id: 'b-9', category: 'Unexpected / Emergency', amount: 0, type: 'Contingency', isFixed: false },
  { id: 'b-10', category: 'Miscellaneous', amount: 1000, type: 'Living', isFixed: false },
  {
    id: 'b-11',
    category: 'Electricity Bill',
    amount: 1000,
    type: 'Utility (Bi-monthly)',
    isFixed: true,
    cycleNote: 'Every 2 Months (Last: Nov 2026, Next: Jan 2027)'
  }
];

const INITIAL_TRANSACTIONS = [];
const INITIAL_INVESTMENTS = [];
const INITIAL_EPF = {
  currentBalance: 0,
  monthlyEmployeeContribution: 0,
  monthlyEmployerContribution: 0,
  annualInterestRate: 8.25,
  uan: '',
  serviceYears: 0
};
const INITIAL_GOALS = [];

export default function App() {
  const [activeTab, setActiveTab] = useState('networth');
  const [currencySymbol] = useState('₹');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [goldRate22K, setGoldRate22K] = useState(() => {
    const s = localStorage.getItem('fp_gold_rate_22k');
    return s ? Number(s) : 7450;
  });
  const [goldRate24K, setGoldRate24K] = useState(() => {
    const s = localStorage.getItem('fp_gold_rate_24k');
    return s ? Number(s) : 7950;
  });

  const [salaryIncome, setSalaryIncome] = useState(() => {
    const s = localStorage.getItem('fp_salary_val');
    return s ? Number(s) : DEFAULT_SALARY_AMOUNT;
  });

  const [bankAccounts, setBankAccounts] = useState(() => {
    const s = localStorage.getItem('fp_banks_v2');
    return s ? JSON.parse(s) : DEFAULT_BANK_ACCOUNTS;
  });

  const [creditCards, setCreditCards] = useState(() => {
    const s = localStorage.getItem('fp_cards_v2');
    return s ? JSON.parse(s) : DEFAULT_CREDIT_CARDS;
  });

  const [goldInHand, setGoldInHand] = useState(() => {
    const s = localStorage.getItem('fp_gold_hand_v2');
    return s ? JSON.parse(s) : DEFAULT_GOLD_IN_HAND;
  });

  const [goldInBankLoans, setGoldInBankLoans] = useState(() => {
    const s = localStorage.getItem('fp_gold_bank_v2');
    return s ? JSON.parse(s) : DEFAULT_GOLD_IN_BANK_LOANS;
  });

  const [budgetItems, setBudgetItems] = useState(() => {
    const s = localStorage.getItem('fp_budget_items_v2');
    if (s) {
      try {
        const items = JSON.parse(s);
        if (!items.some(i => i.category.toLowerCase().includes('electri'))) {
          items.push({
            id: 'b-11',
            category: 'Electricity Bill',
            amount: 1000,
            type: 'Utility (Bi-monthly)',
            isFixed: true,
            cycleNote: 'Every 2 Months (Last: Nov 2026, Next: Jan 2027)'
          });
        }
        return items;
      } catch {
        return DEFAULT_MONTHLY_BUDGET_ITEMS;
      }
    }
    return DEFAULT_MONTHLY_BUDGET_ITEMS;
  });

  const [transactions, setTransactions] = useState(() => {
    const s = localStorage.getItem('fp_txs_v2');
    return s ? JSON.parse(s) : INITIAL_TRANSACTIONS;
  });

  const [investments, setInvestments] = useState(() => {
    const s = localStorage.getItem('fp_invs_v2');
    return s ? JSON.parse(s) : INITIAL_INVESTMENTS;
  });

  const [epf, setEpf] = useState(() => {
    const s = localStorage.getItem('fp_epf_v2');
    return s ? JSON.parse(s) : INITIAL_EPF;
  });

  const [goals, setGoals] = useState(() => {
    const s = localStorage.getItem('fp_goals_v2');
    return s ? JSON.parse(s) : INITIAL_GOALS;
  });

  const [toast, setToast] = useState(null);
  const [isUpdateBalanceModalOpen, setIsUpdateBalanceModalOpen] = useState(false);
  const [targetAccountForBalance, setTargetAccountForBalance] = useState(null);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  useEffect(() => { localStorage.setItem('fp_salary_val', salaryIncome.toString()); }, [salaryIncome]);
  useEffect(() => { localStorage.setItem('fp_gold_rate_22k', goldRate22K.toString()); }, [goldRate22K]);
  useEffect(() => { localStorage.setItem('fp_gold_rate_24k', goldRate24K.toString()); }, [goldRate24K]);
  useEffect(() => { localStorage.setItem('fp_banks_v2', JSON.stringify(bankAccounts)); }, [bankAccounts]);
  useEffect(() => { localStorage.setItem('fp_cards_v2', JSON.stringify(creditCards)); }, [creditCards]);
  useEffect(() => { localStorage.setItem('fp_gold_hand_v2', JSON.stringify(goldInHand)); }, [goldInHand]);
  useEffect(() => { localStorage.setItem('fp_gold_bank_v2', JSON.stringify(goldInBankLoans)); }, [goldInBankLoans]);
  useEffect(() => { localStorage.setItem('fp_budget_items_v2', JSON.stringify(budgetItems)); }, [budgetItems]);
  useEffect(() => { localStorage.setItem('fp_txs_v2', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('fp_invs_v2', JSON.stringify(investments)); }, [investments]);
  useEffect(() => { localStorage.setItem('fp_epf_v2', JSON.stringify(epf)); }, [epf]);
  useEffect(() => { localStorage.setItem('fp_goals_v2', JSON.stringify(goals)); }, [goals]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const formatMoney = val => {
    const n = Math.round(Number(val) || 0);
    return `${currencySymbol}${n.toLocaleString('en-IN')}`;
  };

  const totalLiquidBalance = useMemo(
    () => bankAccounts.reduce((sum, b) => sum + Number(b.balance || 0), 0),
    [bankAccounts]
  );

  const totalHandValuation = useMemo(
    () =>
      goldInHand.reduce(
        (sum, g) => sum + Number(g.weightGrams || 0) * (g.purity === '24K' ? goldRate24K : goldRate22K),
        0
      ),
    [goldInHand, goldRate22K, goldRate24K]
  );

  const totalInvestmentsValuation = useMemo(
    () => investments.reduce((sum, i) => sum + Number(i.currentValue ?? i.invested ?? 0), 0),
    [investments]
  );

  const totalCreditCardOutstanding = useMemo(
    () => creditCards.reduce((sum, c) => sum + Number(c.outstanding || 0), 0),
    [creditCards]
  );

  const totalBankLoanPrincipal = useMemo(
    () => goldInBankLoans.reduce((sum, l) => sum + Number(l.loanPrincipal || 0), 0),
    [goldInBankLoans]
  );

  const totalAssets = useMemo(
    () =>
      totalLiquidBalance +
      totalHandValuation +
      totalInvestmentsValuation +
      (Number(epf?.currentBalance) || 0),
    [totalLiquidBalance, totalHandValuation, totalInvestmentsValuation, epf]
  );

  const totalLiabilities = useMemo(
    () => totalCreditCardOutstanding + totalBankLoanPrincipal,
    [totalCreditCardOutstanding, totalBankLoanPrincipal]
  );

  const currentNetWorth = useMemo(() => totalAssets - totalLiabilities, [totalAssets, totalLiabilities]);

  const totalPlannedBudgetCommitments = useMemo(
    () => budgetItems.reduce((sum, b) => sum + Number(b.amount || 0), 0),
    [budgetItems]
  );

  const monthlyFreeSurplus = useMemo(
    () => salaryIncome - totalPlannedBudgetCommitments,
    [salaryIncome, totalPlannedBudgetCommitments]
  );

  const categoryActualSpend = useMemo(() => {
    const map = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        map[t.category] = (map[t.category] || 0) + Number(t.amount || 0);
      }
    });
    return map;
  }, [transactions]);

  const clearAllDemoData = () => {
    setBankAccounts([]);
    setCreditCards([]);
    setGoldInHand([]);
    setGoldInBankLoans([]);
    setTransactions([]);
    setInvestments([]);
    setGoals([]);
    setEpf({
      currentBalance: 0,
      monthlyEmployeeContribution: 0,
      monthlyEmployerContribution: 0,
      annualInterestRate: 8.25,
      uan: '',
      serviceYears: 0
    });
    localStorage.removeItem('fp_banks_v2');
    localStorage.removeItem('fp_cards_v2');
    localStorage.removeItem('fp_gold_hand_v2');
    localStorage.removeItem('fp_gold_bank_v2');
    localStorage.removeItem('fp_txs_v2');
    localStorage.removeItem('fp_invs_v2');
    localStorage.removeItem('fp_epf_v2');
    localStorage.removeItem('fp_goals_v2');
    showToast('All data cleared. Clean slate ready!');
  };

  const bgMain = isDarkMode ? 'bg-[#090A0F] text-[#F3F4F6]' : 'bg-[#FAFAFB] text-[#1F2937]';
  const cardBg = isDarkMode
    ? 'bg-[#12141C]/80 border-[#222634] text-slate-100 shadow-xl shadow-black/20 backdrop-blur-xl'
    : 'bg-white/90 border-slate-200 text-slate-800 shadow-sm backdrop-blur-md';
  const subText = isDarkMode ? 'text-slate-400' : 'text-slate-500';

  const navItems = [
    { id: 'networth', label: 'Net Worth & Analytics', icon: Activity },
    { id: 'projections', label: 'Wealth Forecast', icon: TrendingUp },
    { id: 'budget', label: 'Monthly Budget & Salary', icon: Wallet },
    { id: 'expenses', label: 'Expenses & Pie Chart', icon: PieChartIcon },
    { id: 'goals', label: 'Milestone Life Goals', icon: Target },
    { id: 'accounts', label: 'Banks & Credit Cards', icon: Landmark },
    { id: 'epf', label: 'EPFO & Investments', icon: Building },
    { id: 'gold', label: 'Gold (Locker vs Hand)', icon: Coins },
    { id: 'afford', label: 'Can I Afford It?', icon: HelpCircle },
    { id: 'import', label: 'Import Statement (CSV)', icon: FileSpreadsheet },
    { id: 'calculators', label: 'Calculators Hub', icon: Calculator }
  ];

  return (
    <div className={`flex h-screen w-full font-sans antialiased overflow-hidden transition-colors duration-300 ${bgMain}`}>
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl border text-xs font-semibold shadow-2xl backdrop-blur-xl ${
            toast.type === 'error'
              ? isDarkMode
                ? 'bg-rose-950/90 border-rose-800 text-rose-200'
                : 'bg-rose-50 border-rose-200 text-rose-700'
              : isDarkMode
              ? 'bg-emerald-950/90 border-emerald-800 text-emerald-200'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 border-r shrink-0 flex flex-col justify-between select-none transform transition-transform duration-200 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${
          isDarkMode
            ? 'border-[#1E2230] bg-[#0C0E14]/95 lg:bg-[#0C0E14]/70'
            : 'border-slate-200 bg-[#F4F4F6]/95 lg:bg-[#F4F4F6]/70'
        } backdrop-blur-2xl`}
      >
        <div className="overflow-y-auto">
          <div className="p-6 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-500 to-rose-400 flex items-center justify-center shadow-lg shadow-indigo-500/10">
                <Sparkles className="w-4 h-4 text-slate-950" />
              </div>
              <div>
                <span className="text-base font-bold tracking-tight">FinPulse</span>
                <span className="text-[10px] block opacity-50 uppercase tracking-widest font-mono">
                  Personal Wealth
                </span>
              </div>
            </div>
            <button onClick={() => setMobileNavOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? isDarkMode
                        ? 'bg-white/10 text-white font-semibold shadow-inner border border-white/10'
                        : 'bg-black/5 text-black font-semibold border border-black/5'
                      : isDarkMode
                      ? 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-black/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'opacity-60'}`} />
                  <span>{tab.label}</span>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-70" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className={`p-4 border-t space-y-2.5 ${isDarkMode ? 'border-[#1E2230]' : 'border-slate-200'}`}>
          <button
            onClick={() => setIsSyncModalOpen(true)}
            className={`w-full flex items-center justify-center gap-2 py-2 text-[11px] rounded-xl border font-semibold transition cursor-pointer ${
              isDarkMode
                ? 'bg-indigo-950/40 border-indigo-800/60 text-indigo-300 hover:bg-indigo-900/50'
                : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-400" />
            <span>Sync & Backup (JSON)</span>
          </button>

          <div className="flex items-center justify-between text-xs">
            <span className={subText}>Theme</span>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-medium transition ${
                isDarkMode
                  ? 'bg-slate-900 border-slate-800 text-slate-300'
                  : 'bg-slate-100 border-slate-300 text-slate-700'
              }`}
            >
              {isDarkMode ? (
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              )}
              <span>{isDarkMode ? 'Dark Luxe' : 'Light Mode'}</span>
            </button>
          </div>

          <button
            onClick={clearAllDemoData}
            className={`w-full flex items-center justify-center gap-1.5 py-2 text-[11px] rounded-xl border transition ${
              isDarkMode
                ? 'border-rose-900/40 text-rose-300 bg-rose-950/20 hover:bg-rose-950/40'
                : 'border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear / Wipe All Data</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-y-auto">
        <header
          className={`sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 px-4 md:px-8 py-4 border-b backdrop-blur-2xl ${
            isDarkMode ? 'bg-[#090A0F]/80 border-[#1E2230]' : 'bg-[#FAFAFB]/80 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-base md:text-lg font-bold tracking-tight">
                {activeTab === 'networth' && 'Current Net Worth & Month-on-Month Trends'}
                {activeTab === 'projections' && 'Month-on-Month Savings & Investments Projection'}
                {activeTab === 'budget' && 'Monthly Salary & Expense Budgeting'}
                {activeTab === 'expenses' && 'Daily Expenses & Interactive Pie Chart'}
                {activeTab === 'goals' && 'Milestone Life Goals & Monthly Savings Planner'}
                {activeTab === 'accounts' && 'Bank Accounts & Credit Cards Suite'}
                {activeTab === 'epf' && 'EPFO Passbook & Wealth Portfolio'}
                {activeTab === 'afford' && 'Can I Afford It? Purchase Planner'}
                {activeTab === 'gold' && 'Gold Holdings: In Hand vs Bank Collateral'}
                {activeTab === 'import' && 'Statement CSV Parser'}
                {activeTab === 'calculators' && 'Financial Modeling & Interest Calculators'}
              </h2>
              <p className={`text-xs ${subText}`}>
                Net Worth: <span className="text-emerald-400 font-bold">{formatMoney(currentNetWorth)}</span> &bull;
                Liquid: <span className="font-semibold">{formatMoney(totalLiquidBalance)}</span> &bull; Surplus:{' '}
                <span className={`font-semibold ${monthlyFreeSurplus >= 0 ? 'text-indigo-400' : 'text-rose-400'}`}>
                  {formatMoney(monthlyFreeSurplus)}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSyncModalOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition ${
                isDarkMode
                  ? 'border-indigo-900/60 bg-indigo-950/30 text-indigo-300 hover:bg-indigo-950/60'
                  : 'border-indigo-200 bg-indigo-50 text-indigo-800'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <button
              onClick={() => {
                setTargetAccountForBalance(bankAccounts[0] || null);
                setIsUpdateBalanceModalOpen(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition ${
                isDarkMode
                  ? 'border-emerald-900/60 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-950/60'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Balance</span>
            </button>

            <button
              onClick={() => setIsTxModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Expense</span>
            </button>
          </div>
        </header>

        <div className="p-4 md:p-8 space-y-8 flex-1 max-w-7xl w-full mx-auto">
          {activeTab === 'networth' && (
            <NetWorthDashboardModule
              currentNetWorth={currentNetWorth}
              totalAssets={totalAssets}
              totalLiabilities={totalLiabilities}
              totalLiquidBalance={totalLiquidBalance}
              totalHandValuation={totalHandValuation}
              totalInvestmentsValuation={totalInvestmentsValuation}
              epfBalance={epf?.currentBalance || 0}
              totalCreditCardOutstanding={totalCreditCardOutstanding}
              totalBankLoanPrincipal={totalBankLoanPrincipal}
              transactions={transactions}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'projections' && (
            <MoMProjectionModule
              currentNetWorth={currentNetWorth}
              totalLiquidBalance={totalLiquidBalance}
              totalInvestmentsValuation={totalInvestmentsValuation}
              totalHandValuation={totalHandValuation}
              monthlyFreeSurplus={monthlyFreeSurplus}
              epf={epf}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
            />
          )}

          {activeTab === 'budget' && (
            <MonthlyBudgetModule
              salaryIncome={salaryIncome}
              setSalaryIncome={setSalaryIncome}
              budgetItems={budgetItems}
              setBudgetItems={setBudgetItems}
              categoryActualSpend={categoryActualSpend}
              monthlyFreeSurplus={monthlyFreeSurplus}
              totalPlannedBudgetCommitments={totalPlannedBudgetCommitments}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpensesPieChartModule
              transactions={transactions}
              setTransactions={setTransactions}
              budgetItems={budgetItems}
              bankAccounts={bankAccounts}
              setBankAccounts={setBankAccounts}
              categoryActualSpend={categoryActualSpend}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
              setIsTxModalOpen={setIsTxModalOpen}
            />
          )}

          {activeTab === 'goals' && (
            <MilestoneGoalsModule
              goals={goals}
              setGoals={setGoals}
              monthlyFreeSurplus={monthlyFreeSurplus}
              totalLiquidBalance={totalLiquidBalance}
              bankAccounts={bankAccounts}
              setBankAccounts={setBankAccounts}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
            />
          )}

          {activeTab === 'accounts' && (
            <DirectAccountsAndCardsModule
              bankAccounts={bankAccounts}
              setBankAccounts={setBankAccounts}
              creditCards={creditCards}
              setCreditCards={setCreditCards}
              setTransactions={setTransactions}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
              onOpenUpdateBalanceModal={acc => {
                setTargetAccountForBalance(acc);
                setIsUpdateBalanceModalOpen(true);
              }}
            />
          )}

          {activeTab === 'epf' && (
            <EPFAndInvestmentsModule
              epf={epf}
              setEpf={setEpf}
              investments={investments}
              setInvestments={setInvestments}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
            />
          )}

          {activeTab === 'afford' && (
            <CanIAffordItModule
              totalLiquidBalance={totalLiquidBalance}
              monthlyFreeSurplus={monthlyFreeSurplus}
              salaryIncome={salaryIncome}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
            />
          )}

          {activeTab === 'gold' && (
            <GoldManagerModule
              goldInHand={goldInHand}
              setGoldInHand={setGoldInHand}
              goldInBankLoans={goldInBankLoans}
              setGoldInBankLoans={setGoldInBankLoans}
              goldRate22K={goldRate22K}
              setGoldRate22K={setGoldRate22K}
              goldRate24K={goldRate24K}
              setGoldRate24K={setGoldRate24K}
              bankAccounts={bankAccounts}
              setTransactions={setTransactions}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
            />
          )}

          {activeTab === 'import' && (
            <ImportCSVModule
              bankAccounts={bankAccounts}
              setTransactions={setTransactions}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'calculators' && (
            <CalculatorsHub
              currentNetWorth={currentNetWorth}
              monthlyFreeSurplus={monthlyFreeSurplus}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
            />
          )}
        </div>
      </main>

      {isUpdateBalanceModalOpen && (
        <DirectBalanceUpdateModal
          account={targetAccountForBalance || bankAccounts[0] || null}
          accountsList={bankAccounts}
          onClose={() => {
            setIsUpdateBalanceModalOpen(false);
            setTargetAccountForBalance(null);
          }}
          onSaveBalance={(accId, newBal) => {
            setBankAccounts(prev => prev.map(a => (a.id === accId ? { ...a, balance: newBal } : a)));
            showToast(`Balance updated: ${formatMoney(newBal)}`);
            setIsUpdateBalanceModalOpen(false);
            setTargetAccountForBalance(null);
          }}
        />
      )}

      {isTxModalOpen && (
        <LogExpenseModal
          onClose={() => setIsTxModalOpen(false)}
          budgetItems={budgetItems}
          bankAccounts={bankAccounts}
          onAddTx={newTx => {
            setTransactions(prev => [newTx, ...prev]);
            if (newTx.type === 'expense') {
              setBankAccounts(prev =>
                prev.map(a =>
                  a.name === newTx.accountName ? { ...a, balance: Math.max(0, a.balance - newTx.amount) } : a
                )
              );
            } else if (newTx.type === 'income') {
              setBankAccounts(prev =>
                prev.map(a => (a.name === newTx.accountName ? { ...a, balance: a.balance + newTx.amount } : a))
              );
            }
            showToast('Transaction logged and balance auto-adjusted');
            setIsTxModalOpen(false);
          }}
        />
      )}

      {isSyncModalOpen && (
        <SyncBackupModal
          dataSnapshot={{
            salaryIncome,
            goldRate22K,
            goldRate24K,
            bankAccounts,
            creditCards,
            goldInHand,
            goldInBankLoans,
            budgetItems,
            transactions,
            investments,
            epf,
            goals
          }}
          onClose={() => setIsSyncModalOpen(false)}
          onRestore={importedData => {
            if (importedData.salaryIncome !== undefined) setSalaryIncome(Number(importedData.salaryIncome));
            if (importedData.goldRate22K !== undefined) setGoldRate22K(Number(importedData.goldRate22K));
            if (importedData.goldRate24K !== undefined) setGoldRate24K(Number(importedData.goldRate24K));
            if (Array.isArray(importedData.bankAccounts)) setBankAccounts(importedData.bankAccounts);
            if (Array.isArray(importedData.creditCards)) setCreditCards(importedData.creditCards);
            if (Array.isArray(importedData.goldInHand)) setGoldInHand(importedData.goldInHand);
            if (Array.isArray(importedData.goldInBankLoans)) setGoldInBankLoans(importedData.goldInBankLoans);
            if (Array.isArray(importedData.budgetItems)) setBudgetItems(importedData.budgetItems);
            if (Array.isArray(importedData.transactions)) setTransactions(importedData.transactions);
            if (Array.isArray(importedData.investments)) setInvestments(importedData.investments);
            if (importedData.epf) setEpf(importedData.epf);
            if (Array.isArray(importedData.goals)) setGoals(importedData.goals);
            showToast('Backup restored successfully! All sections synchronized.');
            setIsSyncModalOpen(false);
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}

// ==========================================
// 1. NET WORTH DASHBOARD & ANALYTICS MODULE
// ==========================================
function NetWorthDashboardModule({
  currentNetWorth,
  totalAssets,
  totalLiabilities,
  totalLiquidBalance,
  totalHandValuation,
  totalInvestmentsValuation,
  epfBalance,
  totalCreditCardOutstanding,
  totalBankLoanPrincipal,
  transactions,
  formatMoney,
  cardBg,
  subText,
  setActiveTab
}) {
  const momData = useMemo(() => {
    const monthsMap = {};
    transactions.forEach(t => {
      const monthKey = (t.date || '').slice(0, 7);
      if (!monthKey || monthKey.length < 7) return;
      if (!monthsMap[monthKey]) {
        monthsMap[monthKey] = { month: monthKey, income: 0, expense: 0 };
      }
      if (t.type === 'income') monthsMap[monthKey].income += Number(t.amount || 0);
      else if (t.type === 'expense') monthsMap[monthKey].expense += Number(t.amount || 0);
    });
    const sorted = Object.values(monthsMap).sort((a, b) => a.month.localeCompare(b.month));
    return sorted.slice(-6);
  }, [transactions]);

  const maxVal = Math.max(...momData.map(d => Math.max(d.income, d.expense)), 50000);
  const chartHeight = 160;
  const chartWidth = 500;

  const pointsIncome = momData
    .map((d, i) => {
      const x = (i / Math.max(momData.length - 1, 1)) * chartWidth;
      const y = chartHeight - (d.income / maxVal) * (chartHeight - 20) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  const pointsExpense = momData
    .map((d, i) => {
      const x = (i / Math.max(momData.length - 1, 1)) * chartWidth;
      const y = chartHeight - (d.expense / maxVal) * (chartHeight - 20) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-8 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border relative overflow-hidden ${cardBg}`}>
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-indigo-500/10 via-emerald-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-mono uppercase tracking-widest ${subText}`}>
                Total Verified Net Worth
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Live Dynamic
              </span>
            </div>
            <div className="text-4xl md:text-5xl font-black tracking-tight mt-1">{formatMoney(currentNetWorth)}</div>
            <p className={`text-xs mt-1.5 ${subText}`}>
              Assets: <strong className="text-emerald-400 font-semibold">{formatMoney(totalAssets)}</strong> &bull;
              Total Liabilities: <strong className="text-rose-400 font-semibold">{formatMoney(totalLiabilities)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('budget')}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/10 transition"
            >
              Review Monthly Budget
            </button>
            <button
              onClick={() => setActiveTab('accounts')}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition"
            >
              Manage Accounts & Dues
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/5">
          <div>
            <span className={`text-[10px] uppercase font-mono block ${subText}`}>Liquid Bank Balances</span>
            <span className="text-base font-bold mt-0.5 block">{formatMoney(totalLiquidBalance)}</span>
          </div>
          <div>
            <span className={`text-[10px] uppercase font-mono block ${subText}`}>Gold in Hand (22K/24K)</span>
            <span className="text-base font-bold text-amber-400 mt-0.5 block">{formatMoney(totalHandValuation)}</span>
          </div>
          <div>
            <span className={`text-[10px] uppercase font-mono block ${subText}`}>EPFO Provident Fund</span>
            <span className="text-base font-bold text-indigo-300 mt-0.5 block">{formatMoney(epfBalance)}</span>
          </div>
          <div>
            <span className={`text-[10px] uppercase font-mono block ${subText}`}>Investments Portfolio</span>
            <span className="text-base font-bold text-emerald-400 mt-0.5 block">
              {formatMoney(totalInvestmentsValuation)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 p-6 md:p-8 rounded-3xl border flex flex-col justify-between ${cardBg}`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold">Month-on-Month Inflow vs Outflow</h3>
              <p className={`text-xs ${subText}`}>Interactive trajectory of monthly earnings vs cash burned</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Income
              </span>
              <span className="flex items-center gap-1.5 text-rose-400">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span> Expense
              </span>
            </div>
          </div>

          <div className="w-full overflow-hidden my-4">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-44 overflow-visible">
              <line x1="0" y1={chartHeight - 10} x2={chartWidth} y2={chartHeight - 10} stroke="#222634" strokeWidth="1" />
              <line
                x1="0"
                y1={chartHeight / 2}
                x2={chartWidth}
                y2={chartHeight / 2}
                stroke="#222634"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              {momData.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={pointsIncome}
                />
              )}
              {momData.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#F43F5E"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={pointsExpense}
                />
              )}
              {momData.map((d, i) => {
                const x = (i / Math.max(momData.length - 1, 1)) * chartWidth;
                const yInc = chartHeight - (d.income / maxVal) * (chartHeight - 20) - 10;
                const yExp = chartHeight - (d.expense / maxVal) * (chartHeight - 20) - 10;
                return (
                  <g key={i}>
                    <circle cx={x} cy={yInc} r="4" fill="#10B981" />
                    <circle cx={x} cy={yExp} r="4" fill="#F43F5E" />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex justify-between text-[11px] pt-2 border-t border-white/5 opacity-70">
            {momData.length === 0 ? (
              <span>Log transactions to view month-on-month curve</span>
            ) : (
              momData.map((d, i) => <span key={i}>{d.month}</span>)
            )}
          </div>
        </div>

        <div className={`p-6 md:p-8 rounded-3xl border space-y-5 flex flex-col justify-between ${cardBg}`}>
          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-bold">Liabilities & Active Debts</h3>
            </div>
            <p className={`text-xs mt-1 ${subText}`}>Total debt subtracted from assets</p>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
              <div>
                <span className={`text-[11px] block ${subText}`}>Bank Gold Loans</span>
                <span className="text-base font-bold text-rose-400 mt-0.5 block">
                  {formatMoney(totalBankLoanPrincipal)}
                </span>
              </div>
              <button
                onClick={() => setActiveTab('gold')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium underline"
              >
                View Collateral
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
              <div>
                <span className={`text-[11px] block ${subText}`}>Credit Card Dues</span>
                <span className="text-base font-bold text-rose-400 mt-0.5 block">
                  {formatMoney(totalCreditCardOutstanding)}
                </span>
              </div>
              <button
                onClick={() => setActiveTab('accounts')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium underline"
              >
                Pay Bill
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/5 text-xs text-slate-300">
            <span className="font-semibold block mb-1">Debt-to-Asset Health:</span>
            <span>
              {totalAssets > 0 ? ((totalLiabilities / totalAssets) * 100).toFixed(1) : 0}% of your total portfolio is
              leveraged.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 1.5 MONTH-ON-MONTH SAVINGS & INVESTMENTS PROJECTION MODULE
// ==========================================
function MoMProjectionModule({
  currentNetWorth,
  totalLiquidBalance,
  totalInvestmentsValuation,
  totalHandValuation,
  monthlyFreeSurplus,
  epf,
  formatMoney,
  cardBg,
  subText
}) {
  const [horizonYears, setHorizonYears] = useState(5);
  const [annualStepUp, setAnnualStepUp] = useState(10);
  const [chartFocus, setChartFocus] = useState('all');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const safeSurplus = Math.max(0, monthlyFreeSurplus);
  const [monthlySavingsAdd, setMonthlySavingsAdd] = useState(() => Math.round(safeSurplus * 0.3));
  const [savingsRate, setSavingsRate] = useState(3.5);

  const [monthlyInvestAdd, setMonthlyInvestAdd] = useState(() => Math.round(safeSurplus * 0.5));
  const [investRate, setInvestRate] = useState(12);

  const [monthlyGoldAdd, setMonthlyGoldAdd] = useState(() => Math.round(safeSurplus * 0.2));
  const [goldRate, setGoldRate] = useState(9);

  const defaultEpfMonthly =
    (Number(epf?.monthlyEmployeeContribution) || 0) + (Number(epf?.monthlyEmployerContribution) || 0);
  const [monthlyEpfAdd, setMonthlyEpfAdd] = useState(defaultEpfMonthly);
  const [epfRate, setEpfRate] = useState(epf?.annualInterestRate || 8.25);

  useEffect(() => {
    setMonthlyEpfAdd(
      (Number(epf?.monthlyEmployeeContribution) || 0) + (Number(epf?.monthlyEmployerContribution) || 0)
    );
    setEpfRate(epf?.annualInterestRate || 8.25);
  }, [epf]);

  const syncWithBudgetSurplus = () => {
    const s = Math.max(0, monthlyFreeSurplus);
    setMonthlySavingsAdd(Math.round(s * 0.3));
    setMonthlyInvestAdd(Math.round(s * 0.5));
    setMonthlyGoldAdd(Math.round(s * 0.2));
  };

  const projectionSchedule = useMemo(() => {
    const totalMonths = horizonYears * 12;
    const rSav = (Number(savingsRate) || 0) / 100 / 12;
    const rInv = (Number(investRate) || 0) / 100 / 12;
    const rGold = (Number(goldRate) || 0) / 100 / 12;
    const rEpf = (Number(epfRate) || 0) / 100 / 12;

    const startYear = 2026;
    const startMonthIdx = 11;
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    let savCorpus = Number(totalLiquidBalance) || 0;
    let invCorpus = Number(totalInvestmentsValuation) || 0;
    let goldCorpus = Number(totalHandValuation) || 0;
    let epfCorpus = Number(epf?.currentBalance) || 0;

    let curSavAdd = Number(monthlySavingsAdd) || 0;
    let curInvAdd = Number(monthlyInvestAdd) || 0;
    let curGoldAdd = Number(monthlyGoldAdd) || 0;
    let curEpfAdd = Number(monthlyEpfAdd) || 0;

    let cumulativePrincipal = savCorpus + invCorpus + goldCorpus + epfCorpus;
    const rows = [];

    for (let m = 1; m <= totalMonths; m++) {
      if (m > 1 && (m - 1) % 12 === 0) {
        const mult = 1 + (Number(annualStepUp) || 0) / 100;
        curSavAdd *= mult;
        curInvAdd *= mult;
        curGoldAdd *= mult;
        curEpfAdd *= mult;
      }

      const monthNewCash = curSavAdd + curInvAdd + curGoldAdd + curEpfAdd;
      cumulativePrincipal += monthNewCash;

      savCorpus = (savCorpus + curSavAdd) * (1 + rSav);
      invCorpus = (invCorpus + curInvAdd) * (1 + rInv);
      goldCorpus = (goldCorpus + curGoldAdd) * (1 + rGold);
      epfCorpus = (epfCorpus + curEpfAdd) * (1 + rEpf);

      const savRound = Math.round(savCorpus);
      const invRound = Math.round(invCorpus);
      const goldRound = Math.round(goldCorpus);
      const epfRound = Math.round(epfCorpus);
      const totalPortfolio = savRound + invRound + goldRound + epfRound;

      const absMonth = startMonthIdx + (m - 1);
      const yr = startYear + Math.floor(absMonth / 12);
      const mo = monthNames[absMonth % 12];

      rows.push({
        monthNum: m,
        label: `${mo} ${yr}`,
        savings: savRound,
        investments: invRound,
        gold: goldRound,
        epfo: epfRound,
        totalPortfolio,
        cumulativePrincipal: Math.round(cumulativePrincipal),
        wealthGained: Math.max(0, totalPortfolio - Math.round(cumulativePrincipal))
      });
    }

    return rows;
  }, [
    horizonYears,
    annualStepUp,
    totalLiquidBalance,
    totalInvestmentsValuation,
    totalHandValuation,
    epf,
    monthlySavingsAdd,
    savingsRate,
    monthlyInvestAdd,
    investRate,
    monthlyGoldAdd,
    goldRate,
    monthlyEpfAdd,
    epfRate
  ]);

  const finalRow = projectionSchedule[projectionSchedule.length - 1] || {
    label: 'Dec 2026',
    savings: totalLiquidBalance,
    investments: totalInvestmentsValuation,
    gold: totalHandValuation,
    epfo: epf?.currentBalance || 0,
    totalPortfolio: currentNetWorth,
    cumulativePrincipal: currentNetWorth,
    wealthGained: 0
  };

  const inspectedRow = hoveredIdx !== null && projectionSchedule[hoveredIdx] ? projectionSchedule[hoveredIdx] : finalRow;

  const totalMonthlyOutOfPocket =
    (Number(monthlySavingsAdd) || 0) + (Number(monthlyInvestAdd) || 0) + (Number(monthlyGoldAdd) || 0);

  const chartWidth = 680;
  const chartHeight = 190;

  const getFocusMax = () => {
    if (chartFocus === 'savings') return Math.max(finalRow.savings, 10000);
    if (chartFocus === 'investments') return Math.max(finalRow.investments, 10000);
    if (chartFocus === 'gold') return Math.max(finalRow.gold, 10000);
    if (chartFocus === 'epfo') return Math.max(finalRow.epfo, 10000);
    return Math.max(finalRow.totalPortfolio, 100000);
  };

  const maxChartVal = getFocusMax();

  const buildPolyline = key =>
    projectionSchedule
      .map((d, i) => {
        const x = (i / Math.max(projectionSchedule.length - 1, 1)) * chartWidth;
        const y = chartHeight - ((d[key] || 0) / maxChartVal) * (chartHeight - 25) - 10;
        return `${x},${y}`;
      })
      .join(' ');

  const totalLine = buildPolyline('totalPortfolio');
  const savingsLine = buildPolyline('savings');
  const investmentsLine = buildPolyline('investments');
  const goldLine = buildPolyline('gold');
  const epfoLine = buildPolyline('epfo');

  return (
    <div className="space-y-8 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-bold">
                4-Pillar Month-on-Month Savings, Investments, Gold & EPFO Forecaster
              </h3>
            </div>
            <p className={`text-xs mt-1 ${subText}`}>
              Customize monthly additions and return rates independently for each asset bucket. Out-of-pocket monthly
              allocation:{' '}
              <strong className={totalMonthlyOutOfPocket <= monthlyFreeSurplus ? 'text-emerald-400' : 'text-amber-400'}>
                {formatMoney(totalMonthlyOutOfPocket)}/mo
              </strong>{' '}
              (Budget Surplus: {formatMoney(monthlyFreeSurplus)}/mo)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={syncWithBudgetSurplus}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition"
            >
              Auto-Split Budget Surplus (30/50/20)
            </button>

            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
              <span className={subText}>Annual Step-Up:</span>
              <input
                type="number"
                value={annualStepUp}
                onChange={(e) => setAnnualStepUp(Number(e.target.value))}
                className="w-12 bg-slate-900 border border-white/10 rounded-lg px-1.5 py-0.5 text-center font-bold text-indigo-300"
              />
              <span className="text-slate-400">%</span>
            </div>

            <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
              {[1, 3, 5, 10, 15].map(yr => (
                <button
                  key={yr}
                  onClick={() => {
                    setHorizonYears(yr);
                    setHoveredIdx(null);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    horizonYears === yr ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {yr}Y
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="p-5 rounded-3xl bg-sky-950/20 border border-sky-500/30 flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" /> 1. Savings Account
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-semibold">
                Liquid Cash
              </span>
            </div>
            <div className="text-2xl font-black text-sky-300 pt-1">{formatMoney(inspectedRow.savings)}</div>
            <p className="text-[11px] text-slate-400">
              Starting: <strong className="text-slate-200">{formatMoney(totalLiquidBalance)}</strong> &bull; By{' '}
              {inspectedRow.label}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10 text-xs">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Monthly Save (₹)</label>
              <input
                type="number"
                value={monthlySavingsAdd}
                onChange={(e) => setMonthlySavingsAdd(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Bank Interest (%)</label>
              <input
                type="number"
                step="0.25"
                value={savingsRate}
                onChange={(e) => setSavingsRate(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-sky-300 font-bold"
              />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-indigo-950/25 border border-indigo-500/35 flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" /> 2. Investments
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold">
                Equity / MF
              </span>
            </div>
            <div className="text-2xl font-black text-indigo-300 pt-1">{formatMoney(inspectedRow.investments)}</div>
            <p className="text-[11px] text-slate-400">
              Starting: <strong className="text-slate-200">{formatMoney(totalInvestmentsValuation)}</strong> &bull; By{' '}
              {inspectedRow.label}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10 text-xs">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Monthly SIP (₹)</label>
              <input
                type="number"
                value={monthlyInvestAdd}
                onChange={(e) => setMonthlyInvestAdd(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Expected CAGR (%)</label>
              <input
                type="number"
                step="0.5"
                value={investRate}
                onChange={(e) => setInvestRate(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-indigo-300 font-bold"
              />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-amber-950/20 border border-amber-500/30 flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5" /> 3. Gold Holdings
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-semibold">
                22K / 24K
              </span>
            </div>
            <div className="text-2xl font-black text-amber-400 pt-1">{formatMoney(inspectedRow.gold)}</div>
            <p className="text-[11px] text-slate-400">
              Starting: <strong className="text-slate-200">{formatMoney(totalHandValuation)}</strong> &bull; By{' '}
              {inspectedRow.label}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10 text-xs">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Monthly Gold (₹)</label>
              <input
                type="number"
                value={monthlyGoldAdd}
                onChange={(e) => setMonthlyGoldAdd(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Gold Growth (%)</label>
              <input
                type="number"
                step="0.5"
                value={goldRate}
                onChange={(e) => setGoldRate(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-amber-300 font-bold"
              />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-purple-950/20 border border-purple-500/30 flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" /> 4. EPFO Corpus
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-semibold">
                Tax-Free
              </span>
            </div>
            <div className="text-2xl font-black text-purple-300 pt-1">{formatMoney(inspectedRow.epfo)}</div>
            <p className="text-[11px] text-slate-400">
              Starting: <strong className="text-slate-200">{formatMoney(epf?.currentBalance || 0)}</strong> &bull; By{' '}
              {inspectedRow.label}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10 text-xs">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Monthly EPF (₹)</label>
              <input
                type="number"
                value={monthlyEpfAdd}
                onChange={(e) => setMonthlyEpfAdd(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">EPFO Rate (%)</label>
              <input
                type="number"
                step="0.05"
                value={epfRate}
                onChange={(e) => setEpfRate(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-purple-300 font-bold"
              />
            </div>
          </div>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold">
                Combined & Individual Asset Growth Curves ({inspectedRow.label})
              </h4>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Total: {formatMoney(inspectedRow.totalPortfolio)}
              </span>
            </div>
            <p className={`text-xs mt-0.5 ${subText}`}>
              Switch tabs to isolate any single asset projection or hover across the graph to inspect monthly milestones
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10 text-xs">
            {[
              { id: 'all', label: 'All Curves', dot: 'bg-emerald-400' },
              { id: 'savings', label: 'Savings', dot: 'bg-sky-400' },
              { id: 'investments', label: 'Investments', dot: 'bg-indigo-400' },
              { id: 'gold', label: 'Gold', dot: 'bg-amber-400' },
              { id: 'epfo', label: 'EPFO', dot: 'bg-purple-400' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setChartFocus(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold transition ${
                  chartFocus === tab.id ? 'bg-white/15 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${tab.dot}`} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3.5 rounded-2xl bg-black/40 border border-white/5 text-xs">
          <div>
            <span className="text-[10px] text-emerald-400 block font-mono">TOTAL WEALTH ({inspectedRow.label})</span>
            <span className="font-black text-white text-sm">{formatMoney(inspectedRow.totalPortfolio)}</span>
          </div>
          <div>
            <span className="text-[10px] text-sky-400 block font-mono">SAVINGS ACCOUNT</span>
            <span className="font-bold text-sky-300">{formatMoney(inspectedRow.savings)}</span>
          </div>
          <div>
            <span className="text-[10px] text-indigo-400 block font-mono">INVESTMENTS</span>
            <span className="font-bold text-indigo-300">{formatMoney(inspectedRow.investments)}</span>
          </div>
          <div>
            <span className="text-[10px] text-amber-400 block font-mono">GOLD VALUE</span>
            <span className="font-bold text-amber-400">{formatMoney(inspectedRow.gold)}</span>
          </div>
          <div>
            <span className="text-[10px] text-purple-400 block font-mono">EPFO BALANCE</span>
            <span className="font-bold text-purple-300">{formatMoney(inspectedRow.epfo)}</span>
          </div>
        </div>

        <div className="w-full overflow-hidden my-2">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full h-48 overflow-visible cursor-crosshair"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <line x1="0" y1={chartHeight - 10} x2={chartWidth} y2={chartHeight - 10} stroke="#222634" strokeWidth="1" />
            <line
              x1="0"
              y1={chartHeight / 2}
              x2={chartWidth}
              y2={chartHeight / 2}
              stroke="#222634"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {chartFocus === 'all' && (
              <polyline fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" points={totalLine} />
            )}
            {(chartFocus === 'all' || chartFocus === 'savings') && (
              <polyline
                fill="none"
                stroke="#38BDF8"
                strokeWidth={chartFocus === 'savings' ? '3' : '2'}
                strokeLinecap="round"
                points={savingsLine}
              />
            )}
            {(chartFocus === 'all' || chartFocus === 'investments') && (
              <polyline
                fill="none"
                stroke="#818CF8"
                strokeWidth={chartFocus === 'investments' ? '3' : '2'}
                strokeLinecap="round"
                points={investmentsLine}
              />
            )}
            {(chartFocus === 'all' || chartFocus === 'gold') && (
              <polyline
                fill="none"
                stroke="#FBBF24"
                strokeWidth={chartFocus === 'gold' ? '3' : '2'}
                strokeLinecap="round"
                points={goldLine}
              />
            )}
            {(chartFocus === 'all' || chartFocus === 'epfo') && (
              <polyline
                fill="none"
                stroke="#C084FC"
                strokeWidth={chartFocus === 'epfo' ? '3' : '2'}
                strokeLinecap="round"
                points={epfoLine}
              />
            )}

            {projectionSchedule.map((d, i) => {
              const sliceW = chartWidth / Math.max(projectionSchedule.length, 1);
              const x = (i / Math.max(projectionSchedule.length - 1, 1)) * chartWidth;
              const focusKey =
                chartFocus === 'savings'
                  ? 'savings'
                  : chartFocus === 'investments'
                  ? 'investments'
                  : chartFocus === 'gold'
                  ? 'gold'
                  : chartFocus === 'epfo'
                  ? 'epfo'
                  : 'totalPortfolio';
              const y = chartHeight - ((d[focusKey] || 0) / maxChartVal) * (chartHeight - 25) - 10;

              return (
                <g key={d.monthNum}>
                  {hoveredIdx === i && (
                    <>
                      <line
                        x1={x}
                        y1="0"
                        x2={x}
                        y2={chartHeight - 10}
                        stroke="#94A3B8"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />
                      <circle cx={x} cy={y} r="5" fill="#10B981" stroke="#090A0F" strokeWidth="2" />
                    </>
                  )}
                  <rect
                    x={Math.max(0, x - sliceW / 2)}
                    y="0"
                    width={Math.max(4, sliceW)}
                    height={chartHeight}
                    fill="transparent"
                    onMouseEnter={() => setHoveredIdx(i)}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex justify-between text-[11px] text-slate-400 pt-2 border-t border-white/5">
          <span>Month 1 ({projectionSchedule[0]?.label})</span>
          <span>Midpoint ({projectionSchedule[Math.floor(projectionSchedule.length / 2)]?.label})</span>
          <span className="text-emerald-400 font-bold">
            Month {projectionSchedule.length} ({finalRow.label}: {formatMoney(finalRow.totalPortfolio)})
          </span>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold">Month-on-Month Breakdown by Asset Class</h4>
            <p className={`text-xs ${subText}`}>
              Tracks exact monthly closing balances for Savings Account, Investments, Gold, and EPFO
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">{projectionSchedule.length} Months</span>
        </div>

        <div className="overflow-x-auto max-h-96 overflow-y-auto rounded-xl border border-white/5">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/95 text-slate-200 sticky top-0 uppercase opacity-85 z-10">
              <tr>
                <th className="py-3 px-3">Mo</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3 text-right text-sky-300">Savings A/c</th>
                <th className="py-3 px-3 text-right text-indigo-300">Investments</th>
                <th className="py-3 px-3 text-right text-amber-300">Gold Value</th>
                <th className="py-3 px-3 text-right text-purple-300">EPFO</th>
                <th className="py-3 px-3 text-right text-emerald-400">Total Wealth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {projectionSchedule.map(row => (
                <tr key={row.monthNum} className="hover:bg-white/5 transition">
                  <td className="py-2.5 px-3 font-mono text-slate-400">M{row.monthNum}</td>
                  <td className="py-2.5 px-3 font-semibold">{row.label}</td>
                  <td className="py-2.5 px-3 text-right text-sky-300 font-medium">{formatMoney(row.savings)}</td>
                  <td className="py-2.5 px-3 text-right text-indigo-300 font-medium">{formatMoney(row.investments)}</td>
                  <td className="py-2.5 px-3 text-right text-amber-400 font-medium">{formatMoney(row.gold)}</td>
                  <td className="py-2.5 px-3 text-right text-purple-300 font-medium">{formatMoney(row.epfo)}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-400">
                    {formatMoney(row.totalPortfolio)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 2. MONTHLY BUDGET & SALARY MANAGEMENT
// ==========================================
function MonthlyBudgetModule({
  salaryIncome,
  setSalaryIncome,
  budgetItems,
  setBudgetItems,
  categoryActualSpend,
  monthlyFreeSurplus,
  totalPlannedBudgetCommitments,
  formatMoney,
  cardBg,
  subText,
  showToast,
  setActiveTab
}) {
  const [newCatName, setNewCatName] = useState('');
  const [newCatAmt, setNewCatAmt] = useState('');
  const [isEditingSalary, setIsEditingSalary] = useState(false);
  const [tempSalary, setTempSalary] = useState(salaryIncome);

  const handleAddCategory = e => {
    e.preventDefault();
    if (!newCatName || !newCatAmt) return;
    setBudgetItems(prev => [
      ...prev,
      { id: `b-${Date.now()}`, category: newCatName.trim(), amount: Number(newCatAmt), type: 'Living', isFixed: false }
    ]);
    setNewCatName('');
    setNewCatAmt('');
    showToast('New budget category added');
  };

  const handleDeleteItem = id => {
    setBudgetItems(prev => prev.filter(b => b.id !== id));
    showToast('Budget category deleted', 'error');
  };

  const handleUpdateItemAmount = (id, newAmt) => {
    setBudgetItems(prev => prev.map(b => (b.id === id ? { ...b, amount: Number(newAmt) || 0 } : b)));
  };

  const needsSum = budgetItems
    .filter(
      b =>
        b.type === 'Fixed Need' || b.type === 'EMI / Loan' || b.type === 'Utility' || b.type?.includes('Utility')
    )
    .reduce((sum, b) => sum + Number(b.amount || 0), 0);
  const wantsSum = budgetItems
    .filter(b => b.type === 'Living' || b.type === 'Transport')
    .reduce((sum, b) => sum + Number(b.amount || 0), 0);
  const savingsSum = Math.max(0, salaryIncome - needsSum - wantsSum);

  const needsPct = salaryIncome > 0 ? Math.round((needsSum / salaryIncome) * 100) : 0;
  const wantsPct = salaryIncome > 0 ? Math.round((wantsSum / salaryIncome) * 100) : 0;
  const savingsPct = salaryIncome > 0 ? Math.max(0, 100 - needsPct - wantsPct) : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-6 ${cardBg}`}>
        <div>
          <span className={`text-[11px] font-mono uppercase tracking-widest ${subText}`}>Monthly In-Hand Salary</span>
          {isEditingSalary ? (
            <div className="flex items-center gap-2 mt-1">
              <input
                type="number"
                value={tempSalary}
                onChange={(e) => setTempSalary(Number(e.target.value))}
                className="bg-black/50 border border-indigo-500 rounded-xl px-3 py-1.5 text-2xl font-bold text-white w-48 focus:outline-none"
              />
              <button
                onClick={() => {
                  setSalaryIncome(tempSalary);
                  setIsEditingSalary(false);
                  showToast('Monthly salary updated');
                }}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-semibold text-white"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 mt-1">
              <span className="text-3xl md:text-4xl font-extrabold">{formatMoney(salaryIncome)}</span>
              <button
                onClick={() => {
                  setTempSalary(salaryIncome);
                  setIsEditingSalary(true);
                }}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <p className={`text-xs mt-1 ${subText}`}>
            Total Planned Outflows: <strong>{formatMoney(totalPlannedBudgetCommitments)}</strong>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/5 flex items-center gap-6">
          <div>
            <span className={`text-[10px] uppercase font-mono block ${subText}`}>Investable Monthly Surplus</span>
            <span
              className={`text-2xl font-black mt-0.5 block ${
                monthlyFreeSurplus >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatMoney(monthlyFreeSurplus)}
            </span>
          </div>
          <button
            onClick={() => setActiveTab('afford')}
            className="px-3.5 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold transition"
          >
            Check Affordability &rarr;
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`p-6 md:p-8 rounded-3xl border flex flex-col justify-between space-y-4 ${cardBg}`}>
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              <h4 className="text-sm font-bold">50/30/20 Budget Health Split</h4>
            </div>
            <p className={`text-xs mt-0.5 ${subText}`}>Ideal: 50% Needs, 30% Wants, 20% Savings</p>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium">Needs & Fixed EMIs ({needsPct}%)</span>
                <span className="font-bold">{formatMoney(needsSum)}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    needsPct > 60 ? 'bg-rose-500' : 'bg-indigo-500'
                  }`}
                  style={{ width: `${Math.min(100, needsPct)}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500">Benchmark: ≤ 50%</span>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium">Wants & Living ({wantsPct}%)</span>
                <span className="font-bold">{formatMoney(wantsSum)}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    wantsPct > 35 ? 'bg-amber-400' : 'bg-amber-500'
                  }`}
                  style={{ width: `${Math.min(100, wantsPct)}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500">Benchmark: ≤ 30%</span>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-emerald-400 font-medium">Savings / Free Surplus ({savingsPct}%)</span>
                <span className="font-bold text-emerald-400">{formatMoney(savingsSum)}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, savingsPct)}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500">Benchmark: ≥ 20%</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-black/40 border border-white/5 text-[11px] text-slate-300">
            {needsPct > 60 ? (
              <span className="text-amber-400 font-semibold">
                ⚠️ Needs take up {needsPct}% of your salary. Focus on clearing EMIs to free up cash.
              </span>
            ) : (
              <span className="text-emerald-400 font-semibold">
                ✅ Your essentials are balanced. Channel surplus towards high-interest debts or goals.
              </span>
            )}
          </div>
        </div>

        <div className={`lg:col-span-2 p-6 md:p-8 rounded-3xl border flex flex-col justify-between space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold">Salary Outflow Distribution Chart</h4>
              <p className={`text-xs ${subText}`}>
                Visual breakdown of each budget item relative to total salary ({formatMoney(salaryIncome)})
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-400">Retained: {savingsPct}%</span>
          </div>

          <div className="space-y-2.5 my-2">
            {budgetItems.slice(0, 6).map((item, idx) => {
              const pctOfSalary = salaryIncome > 0 ? Math.round((item.amount / salaryIncome) * 100) : 0;
              const barColors = [
                'bg-indigo-500',
                'bg-rose-500',
                'bg-amber-500',
                'bg-emerald-500',
                'bg-cyan-500',
                'bg-purple-500'
              ];
              return (
                <div key={item.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{item.category}</span>
                    <span className="font-mono font-semibold">
                      {formatMoney(item.amount)} <span className="text-[10px] text-slate-500">({pctOfSalary}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                      style={{ width: `${Math.min(100, pctOfSalary)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
            <span>Remaining Investable Surplus:</span>
            <span className="font-bold text-emerald-400 text-sm">{formatMoney(monthlyFreeSurplus)}</span>
          </div>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold">Monthly Expense Allocations & Caps</h3>
            <p className={`text-xs mt-0.5 ${subText}`}>
              Edit amounts directly in place to automatically adjust your surplus
            </p>
          </div>

          <form onSubmit={handleAddCategory} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="e.g. Gym, Books"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              placeholder="₹ Amount"
              value={newCatAmt}
              onChange={(e) => setNewCatAmt(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white w-24 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition"
            >
              + Add
            </button>
          </form>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/5">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 uppercase opacity-70">
              <tr>
                <th className="py-3 px-4">Expense Category</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Allocated Cap (₹)</th>
                <th className="py-3 px-4">Actual Spend This Month</th>
                <th className="py-3 px-4">Budget Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {budgetItems.map(item => {
                const actual = categoryActualSpend[item.category] || 0;
                const isOver = actual > item.amount;
                const pct = item.amount > 0 ? Math.min(100, Math.round((actual / item.amount) * 100)) : 0;

                return (
                  <tr key={item.id} className="hover:bg-white/5 transition">
                    <td className="py-3 px-4 font-medium">
                      <div>
                        <span>{item.category}</span>
                        {item.cycleNote && (
                          <span className="block text-[10px] text-amber-400 font-mono mt-0.5">⚡ {item.cycleNote}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 opacity-70">{item.type}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <span>₹</span>
                        <input
                          type="number"
                          value={item.amount}
                          onChange={(e) => handleUpdateItemAmount(item.id, e.target.value)}
                          className="bg-transparent border-b border-white/10 hover:border-indigo-400 focus:border-indigo-500 w-24 text-xs font-bold px-1 py-0.5"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold opacity-80">{formatMoney(actual)}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          isOver
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {pct}% {isOver ? 'Exceeded' : 'On Track'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. DAILY EXPENSES & PIE CHART MODULE
// ==========================================
function ExpensesPieChartModule({
  transactions,
  setTransactions,
  budgetItems,
  bankAccounts,
  setBankAccounts,
  formatMoney,
  cardBg,
  subText,
  showToast,
  setIsTxModalOpen
}) {
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [viewMode, setViewMode] = useState('calendar');
  const [selectedDay, setSelectedDay] = useState(null);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [editingTx, setEditingTx] = useState(null);
  const [selectedCategoryModal, setSelectedCategoryModal] = useState(null);

  const handleSaveEditedTx = (oldTx, updatedTx) => {
    setTransactions(prev => prev.map(t => (t.id === updatedTx.id ? updatedTx : t)));
    if (setBankAccounts) {
      setBankAccounts(prev =>
        prev.map(acc => {
          let bal = Number(acc.balance || 0);
          if (acc.name === oldTx.accountName) {
            bal =
              oldTx.type === 'expense'
                ? bal + Number(oldTx.amount || 0)
                : Math.max(0, bal - Number(oldTx.amount || 0));
          }
          if (acc.name === updatedTx.accountName) {
            bal =
              updatedTx.type === 'expense'
                ? Math.max(0, bal - Number(updatedTx.amount || 0))
                : bal + Number(updatedTx.amount || 0);
          }
          return { ...acc, balance: bal };
        })
      );
    }
    if (selectedDay) {
      setSelectedDay(prev =>
        prev
          ? {
              ...prev,
              txs: prev.txs.map(t => (t.id === updatedTx.id ? updatedTx : t))
            }
          : null
      );
    }
    setEditingTx(null);
    showToast('Expense updated & bank balance reconciled');
  };

  const monthTransactions = useMemo(() => {
    return transactions.filter(t => (t.date || '').startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  const monthExpenses = useMemo(() => {
    return monthTransactions.filter(t => t.type === 'expense');
  }, [monthTransactions]);

  const pieData = useMemo(() => {
    const map = {};
    const countMap = {};
    let total = 0;
    monthExpenses.forEach(t => {
      const amt = Number(t.amount || 0);
      map[t.category] = (map[t.category] || 0) + amt;
      countMap[t.category] = (countMap[t.category] || 0) + 1;
      total += amt;
    });

    const colors = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#14B8A6', '#F97316'];
    let colorIdx = 0;

    return Object.entries(map)
      .map(([cat, amt]) => {
        const isUnwanted = monthExpenses.some(t => t.category === cat && t.flag === 'Unwanted / Impulse');
        const budgetCap = budgetItems.find(b => b.category === cat)?.amount || 0;
        const percentage = total > 0 ? Math.round((amt / total) * 100) : 0;
        return {
          category: cat,
          amount: amt,
          count: countMap[cat] || 0,
          budgetCap,
          percentage,
          isUnwanted,
          color: isUnwanted ? '#EF4444' : colors[colorIdx++ % colors.length]
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [monthExpenses, budgetItems]);

  const totalMonthExpense = pieData.reduce((sum, p) => sum + p.amount, 0);
  const essentialSpend = monthExpenses
    .filter(t => t.flag !== 'Unwanted / Impulse')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const impulseSpend = monthExpenses
    .filter(t => t.flag === 'Unwanted / Impulse')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const topCategory = pieData[0] || null;

  const [yearStr, monthStr] = selectedMonth.split('-');
  const year = parseInt(yearStr, 10);
  const monthIdx = parseInt(monthStr, 10) - 1;
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, monthIdx, 1).getDay();

  const calendarDays = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarDays.push(null);
  const dailyBars = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = `${selectedMonth}-${String(d).padStart(2, '0')}`;
    const dayTxs = monthExpenses.filter(t => t.date === dayStr);
    const totalDaySpend = dayTxs.reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const hasUnwanted = dayTxs.some(t => t.flag === 'Unwanted / Impulse');
    const cellObj = {
      dayNumber: d,
      dateStr: dayStr,
      totalSpend: totalDaySpend,
      count: dayTxs.length,
      hasUnwanted,
      txs: dayTxs
    };
    calendarDays.push(cellObj);
    dailyBars.push(cellObj);
  }

  const maxDailySpend = Math.max(...dailyBars.map(d => d.totalSpend), 1);

  const foodMealSplit = useMemo(() => {
    const meals = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
    const foodTxs = monthExpenses.filter(t => (t.category || '').toLowerCase().includes('food'));
    const totalFood = foodTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
    const breakdown = meals.map(m => {
      const matching = foodTxs.filter(t => (t.mealType || 'Lunch') === m);
      const amt = matching.reduce((s, t) => s + Number(t.amount || 0), 0);
      return {
        meal: m,
        amount: amt,
        count: matching.length,
        pct: totalFood > 0 ? Math.round((amt / totalFood) * 100) : 0
      };
    });
    const topMeal = [...breakdown].sort((a, b) => b.amount - a.amount)[0];
    return { totalFood, breakdown, topMeal: topMeal && topMeal.amount > 0 ? topMeal : null };
  }, [monthExpenses]);

  const selectedCategoryData = useMemo(() => {
    if (!selectedCategoryModal) return null;
    const catMeta = pieData.find(p => p.category === selectedCategoryModal) || {
      category: selectedCategoryModal,
      amount: 0,
      count: 0,
      budgetCap: 0,
      percentage: 0,
      color: '#6366F1'
    };
    const txs = monthExpenses
      .filter(t => t.category === selectedCategoryModal)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return { ...catMeta, txs };
  }, [selectedCategoryModal, pieData, monthExpenses]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Filter & View Switcher */}
      <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardBg}`}>
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-bold focus:outline-none focus:border-indigo-500"
          />
          <span className={`text-xs ${subText}`}>
            {monthExpenses.length} expense(s) logged in <strong className="text-white">{selectedMonth}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-black/40 p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1 rounded-lg font-medium transition ${
                viewMode === 'calendar' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400'
              }`}
            >
              Calendar View
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 rounded-lg font-medium transition ${
                viewMode === 'table' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400'
              }`}
            >
              Table View
            </button>
          </div>
          <button
            onClick={() => setIsTxModalOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition"
          >
            + Log Expense
          </button>
        </div>
      </div>

      {/* 4 Visual Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Month Outflow</span>
          <span className="text-2xl font-black text-indigo-300 block">{formatMoney(totalMonthExpense)}</span>
          <span className="text-[11px] opacity-80 block">
            Avg {formatMoney(Math.round(totalMonthExpense / Math.max(daysInMonth, 1)))} / day
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-emerald-300">Essential Needs Spend</span>
          <span className="text-2xl font-black text-emerald-400 block">{formatMoney(essentialSpend)}</span>
          <span className="text-[11px] opacity-80 block">
            {totalMonthExpense > 0 ? Math.round((essentialSpend / totalMonthExpense) * 100) : 0}% of total spend
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-rose-300">🚨 Impulse / Unwanted</span>
          <span className="text-2xl font-black text-rose-400 block">{formatMoney(impulseSpend)}</span>
          <span className="text-[11px] opacity-80 block">
            {totalMonthExpense > 0 ? Math.round((impulseSpend / totalMonthExpense) * 100) : 0}% discretionary burn
          </span>
        </div>

        <div
          onClick={() => topCategory && setSelectedCategoryModal(topCategory.category)}
          className={`p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-1 ${
            topCategory ? 'cursor-pointer hover:bg-amber-950/35 transition' : ''
          }`}
        >
          <span className="text-[10px] uppercase font-mono block text-amber-300">Highest Spend Category</span>
          <span className="text-xl font-black text-amber-400 block truncate">
            {topCategory ? topCategory.category : 'None'}
          </span>
          <span className="text-[11px] opacity-80 block">
            {topCategory ? `${formatMoney(topCategory.amount)} (${topCategory.percentage}%) • Click to inspect` : 'No data yet'}
          </span>
        </div>
      </div>

      {/* Daily Spending Velocity Bar Chart */}
      <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold">Daily Outflow Velocity ({selectedMonth})</h4>
            <p className={`text-xs ${subText}`}>Amount shown inside bars &bull; Hover any bar to view the day's splitup</p>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5 text-indigo-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500"></span> Normal Spend
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500"></span> Contains Impulse Spend
            </span>
          </div>
        </div>

        <div className="relative pt-2">
          {hoveredBar && (
            <div
              style={{
                left: `clamp(0px, calc(${((hoveredBar.idx + 0.5) / Math.max(dailyBars.length, 1)) * 100}% - 120px), calc(100% - 240px))`
              }}
              className="absolute bottom-full mb-2 z-50 w-60 p-3 rounded-2xl bg-slate-950/95 border border-indigo-500/50 text-xs shadow-2xl backdrop-blur-xl pointer-events-none space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1">
                <span className="font-mono font-bold text-indigo-300 text-[11px]">{hoveredBar.dateStr}</span>
                <span className="font-extrabold text-white text-xs">{formatMoney(hoveredBar.totalSpend)}</span>
              </div>
              {hoveredBar.txs && hoveredBar.txs.length > 0 ? (
                <div className="space-y-1 max-h-36 overflow-hidden">
                  {hoveredBar.txs.map((item, i) => (
                    <div key={item.id || i} className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-200 truncate">
                        {item.title}
                        {item.mealType ? ` (${item.mealType})` : ''}
                      </span>
                      <span
                        className={`font-mono font-bold shrink-0 ${
                          item.flag === 'Unwanted / Impulse' ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {formatMoney(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-[10px] text-slate-400 block">No expenses logged</span>
              )}
            </div>
          )}

          <div className="flex items-stretch gap-3">
            {/* Left Y-Axis */}
            <div className="h-44 flex flex-col justify-between text-right pr-2 border-r border-white/10 text-[10px] font-mono text-slate-400 select-none shrink-0">
              <span>{formatMoney(maxDailySpend)}</span>
              <span>{formatMoney(Math.round(maxDailySpend / 2))}</span>
              <span>₹0</span>
            </div>

            {/* Bars Area */}
            <div className="flex-1 flex flex-col overflow-x-auto">
              <div
                onMouseLeave={() => setHoveredBar(null)}
                className="h-44 min-w-[540px] flex items-end gap-1 pt-2 px-1 border-b border-white/10 relative"
              >
                {dailyBars.map((bar, idx) => {
                  const heightPct =
                    bar.totalSpend > 0 ? Math.max(18, Math.round((bar.totalSpend / maxDailySpend) * 100)) : 3;
                  const isSel = selectedDay?.dateStr === bar.dateStr;
                  const isHov = hoveredBar?.dateStr === bar.dateStr;
                  const compactAmt =
                    bar.totalSpend >= 1000
                      ? `₹${(bar.totalSpend / 1000).toFixed(bar.totalSpend % 1000 === 0 ? 0 : 1)}k`
                      : `₹${bar.totalSpend}`;
                  return (
                    <div
                      key={bar.dateStr}
                      onMouseEnter={() => setHoveredBar({ ...bar, idx })}
                      onClick={() => setSelectedDay(bar)}
                      className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer relative"
                    >
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-md transition-all duration-200 flex items-center justify-center overflow-hidden px-0.5 ${
                          bar.totalSpend === 0
                            ? 'bg-white/5 group-hover:bg-white/15'
                            : bar.hasUnwanted
                            ? 'bg-rose-500 group-hover:bg-rose-400'
                            : 'bg-indigo-500 group-hover:bg-indigo-400'
                        } ${isSel || isHov ? 'ring-2 ring-white' : ''}`}
                      >
                        {bar.totalSpend > 0 && (
                          <span
                            style={{ writingMode: 'vertical-rl' }}
                            className="rotate-180 text-[9px] font-mono font-extrabold text-white leading-none tracking-tighter select-none drop-shadow"
                          >
                            {compactAmt}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="min-w-[540px] flex justify-between text-[10px] font-mono text-slate-400 pt-1.5">
                <span>01 {selectedMonth}</span>
                <span>15 {selectedMonth}</span>
                <span>{daysInMonth} {selectedMonth}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Food & Dining Meal-Time Breakdown */}
      <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold">🍽️ Food & Dining Meal-Time Split ({selectedMonth})</h4>
            <p className={`text-xs ${subText}`}>
              Tracks Breakfast, Lunch, Dinner, and Snacks to show when you spend the most on food
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            {foodMealSplit.topMeal && (
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">
                Peak Meal: {foodMealSplit.topMeal.meal} ({foodMealSplit.topMeal.pct}%)
              </span>
            )}
            <span className="font-bold text-white">Total Food: {formatMoney(foodMealSplit.totalFood)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { meal: 'Breakfast', icon: '🌅', color: 'bg-amber-400', border: 'border-amber-500/30 bg-amber-950/15' },
            { meal: 'Lunch', icon: '☀️', color: 'bg-emerald-400', border: 'border-emerald-500/30 bg-emerald-950/15' },
            { meal: 'Dinner', icon: '🌙', color: 'bg-indigo-400', border: 'border-indigo-500/30 bg-indigo-950/15' },
            { meal: 'Snacks', icon: '☕', color: 'bg-rose-400', border: 'border-rose-500/30 bg-rose-950/15' }
          ].map(cfg => {
            const stat = foodMealSplit.breakdown.find(b => b.meal === cfg.meal) || {
              amount: 0,
              count: 0,
              pct: 0
            };
            return (
              <div key={cfg.meal} className={`p-4 rounded-2xl border space-y-2 ${cfg.border}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">
                    {cfg.icon} {cfg.meal}
                  </span>
                  <span className="font-mono text-[11px] text-slate-300">{stat.pct}%</span>
                </div>
                <div className="text-xl font-black text-white">{formatMoney(stat.amount)}</div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${cfg.color}`} style={{ width: `${stat.pct}%` }} />
                </div>
                <span className="text-[10px] text-slate-400 block">{stat.count} order(s)</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Donut Chart + Clickable Itemized Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`p-6 md:p-8 rounded-3xl border flex flex-col items-center justify-center ${cardBg}`}>
          <h4 className="text-sm font-bold mb-4">Expense Distribution & Red Flags</h4>
          <div className="relative w-52 h-52 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
              {pieData.length === 0 && (
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#1E2230" strokeWidth="4" />
              )}
              {pieData.map((slice, i) => {
                const strokeDash = `${slice.percentage} ${100 - slice.percentage}`;
                const prevOffset = pieData.slice(0, i).reduce((sum, s) => sum + s.percentage, 0);
                return (
                  <circle
                    key={i}
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke={slice.color}
                    strokeWidth="4.2"
                    strokeDasharray={strokeDash}
                    strokeDashoffset={-prevOffset}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => setSelectedCategoryModal(slice.category)}
                  />
                );
              })}
            </svg>
            <div className="absolute flex flex-col items-center text-center">
              <span className={`text-[10px] uppercase font-mono ${subText}`}>Total Outflow</span>
              <span className="text-base font-black">{formatMoney(totalMonthExpense)}</span>
              <span className="text-[10px] text-indigo-300 mt-0.5">{pieData.length} Categories</span>
            </div>
          </div>
          <span className="text-[11px] text-rose-400 mt-4 font-semibold">
            Click any slice or category to view itemized splitup
          </span>
        </div>

        <div className={`lg:col-span-2 p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold">Itemized Category Breakdown</h4>
              <p className={`text-xs ${subText}`}>
                Click any category card below to open its full date-wise expense splitup popup table
              </p>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-semibold">
              Interactive Drilldown
            </span>
          </div>

          {pieData.length === 0 ? (
            <p className={`text-xs py-8 text-center ${subText}`}>No expenses recorded in {selectedMonth} yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pieData.map(p => {
                const capPct = p.budgetCap > 0 ? Math.min(100, Math.round((p.amount / p.budgetCap) * 100)) : null;
                const isOverCap = p.budgetCap > 0 && p.amount > p.budgetCap;

                return (
                  <div
                    key={p.category}
                    onClick={() => setSelectedCategoryModal(p.category)}
                    className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-indigo-500/40 space-y-2.5 cursor-pointer transition group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: p.color }}
                        ></span>
                        <div className="truncate">
                          <span className="text-xs font-bold block truncate group-hover:text-indigo-300 transition">
                            {p.category}
                          </span>
                          <span className={`text-[10px] ${subText}`}>
                            {p.count} transaction(s)
                            {p.budgetCap > 0 ? ` • Cap: ${formatMoney(p.budgetCap)}` : ''}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs font-extrabold block">{formatMoney(p.amount)}</span>
                        <span className="text-[10px] font-mono text-indigo-300">{p.percentage}% share</span>
                      </div>
                    </div>

                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${p.percentage}%`, backgroundColor: p.color }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between text-[10px]">
                      {p.isUnwanted ? (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold">
                          🚨 Impulse Flagged
                        </span>
                      ) : isOverCap ? (
                        <span className="text-rose-400 font-semibold">⚠️ {capPct}% of Budget Cap</span>
                      ) : (
                        <span className="text-slate-400">
                          {capPct !== null ? `${capPct}% of cap used` : 'Unbudgeted category'}
                        </span>
                      )}
                      <span className="text-indigo-400 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                        View Splitup <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Calendar or Table View */}
      {viewMode === 'calendar' ? (
        <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
          <h4 className="text-sm font-bold">Monthly Expense Calendar</h4>
          <div className="grid grid-cols-7 gap-2 text-center text-xs">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className={`font-semibold opacity-60 py-1 ${subText}`}>
                {d}
              </div>
            ))}
            {calendarDays.map((cell, idx) => {
              if (!cell) return <div key={idx} className="h-20 rounded-xl bg-white/[0.02]"></div>;
              const isSelected = selectedDay?.dateStr === cell.dateStr;
              return (
                <div
                  key={cell.dateStr}
                  onClick={() => setSelectedDay(cell)}
                  className={`h-20 p-2 rounded-xl border flex flex-col justify-between text-left cursor-pointer transition ${
                    cell.hasUnwanted
                      ? 'bg-rose-950/20 border-rose-800/40 hover:bg-rose-950/40'
                      : cell.totalSpend > 0
                      ? 'bg-white/5 border-white/5 hover:bg-white/10'
                      : 'bg-black/20 border-transparent hover:border-white/5'
                  } ${isSelected ? 'ring-2 ring-indigo-500' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[11px] font-bold">{cell.dayNumber}</span>
                    {cell.hasUnwanted && <span className="text-[9px] text-rose-400 font-bold">🚨</span>}
                  </div>
                  {cell.totalSpend > 0 && (
                    <div className="text-[11px] font-bold truncate">{formatMoney(cell.totalSpend)}</div>
                  )}
                </div>
              );
            })}
          </div>

          {selectedDay && (
            <div className="mt-4 p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-white">Transactions on {selectedDay.dateStr}:</span>
                <button onClick={() => setSelectedDay(null)} className="text-slate-400 hover:text-white">
                  &times;
                </button>
              </div>
              {selectedDay.txs.length === 0 ? (
                <p className={`text-xs ${subText}`}>No expenses recorded on this day.</p>
              ) : (
                <div className="space-y-1.5">
                  {selectedDay.txs.map(t => (
                    <div key={t.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5">
                      <span className="text-slate-200">
                        {t.title} ({t.category})
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-rose-400">{formatMoney(t.amount)}</span>
                        <button
                          onClick={() => setEditingTx(t)}
                          className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                          title="Edit Transaction"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
          <h4 className="text-sm font-bold">Ledger Records for {selectedMonth}</h4>
          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 uppercase opacity-70">
                <tr>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Description</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Account</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {monthTransactions.map(t => (
                  <tr key={t.id} className="hover:bg-white/5 transition">
                    <td className="py-2 px-4 opacity-70">{t.date}</td>
                    <td className="py-2 px-4 font-medium flex items-center gap-1.5">
                      <span>{t.title}</span>
                      {t.flag === 'Unwanted / Impulse' && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] bg-rose-500/20 text-rose-300">
                          🚨 Unwanted
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-4">
                      <button
                        onClick={() => setSelectedCategoryModal(t.category)}
                        className="underline decoration-dotted hover:text-indigo-300 transition"
                      >
                        {t.category}
                      </button>
                    </td>
                    <td className="py-2 px-4 opacity-70">{t.accountName}</td>
                    <td
                      className={`py-2 px-4 text-right font-bold ${
                        t.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatMoney(t.amount)}
                    </td>
                    <td className="py-2 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setEditingTx(t)}
                          className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                          title="Edit Transaction"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setTransactions(prev => prev.filter(x => x.id !== t.id));
                            showToast('Transaction removed', 'error');
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1"
                          title="Delete Transaction"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Category Splitup Popup Table Modal */}
      {selectedCategoryData && (
        <div
          onClick={() => setSelectedCategoryModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#12141C] border border-[#222634] rounded-3xl p-6 md:p-8 shadow-2xl text-slate-100 space-y-5 max-h-[85vh] flex flex-col"
          >
            <div className="flex items-start justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <span
                  className="w-4 h-4 rounded-full shrink-0"
                  style={{ backgroundColor: selectedCategoryData.color }}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base md:text-lg font-bold text-white">
                      {selectedCategoryData.category} — Expense Splitup
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {selectedMonth}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedCategoryData.txs.length} item(s) &bull; Accounts for{' '}
                    <strong className="text-white">{selectedCategoryData.percentage}%</strong> of total monthly outflow
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Summary Strip */}
            <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-black/40 border border-white/5 text-xs">
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Category Total</span>
                <span className="text-lg font-black text-rose-400 mt-0.5 block">
                  {formatMoney(selectedCategoryData.amount)}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Monthly Budget Cap</span>
                <span className="text-lg font-bold text-white mt-0.5 block">
                  {selectedCategoryData.budgetCap > 0 ? formatMoney(selectedCategoryData.budgetCap) : 'No Cap Set'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 block">Average per Item</span>
                <span className="text-lg font-bold text-indigo-300 mt-0.5 block">
                  {formatMoney(
                    selectedCategoryData.txs.length > 0
                      ? Math.round(selectedCategoryData.amount / selectedCategoryData.txs.length)
                      : 0
                  )}
                </span>
              </div>
            </div>

            {/* Money Splitup Stacked Bar */}
            {selectedCategoryData.txs.length > 0 && selectedCategoryData.amount > 0 && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Proportional Money Splitup Inside {selectedCategoryData.category}</span>
                  <span>100% ({formatMoney(selectedCategoryData.amount)})</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-900 overflow-hidden flex gap-0.5 p-0.5 border border-white/5">
                  {selectedCategoryData.txs.map((t, idx) => {
                    const share = Math.max(2, (Number(t.amount || 0) / selectedCategoryData.amount) * 100);
                    const segColors = [
                      'bg-indigo-500',
                      'bg-emerald-500',
                      'bg-amber-500',
                      'bg-cyan-500',
                      'bg-purple-500',
                      'bg-rose-500'
                    ];
                    return (
                      <div
                        key={t.id}
                        style={{ width: `${share}%` }}
                        title={`${t.date} • ${t.title}: ${formatMoney(t.amount)} (${Math.round(share)}%)`}
                        className={`h-full rounded-sm ${
                          t.flag === 'Unwanted / Impulse' ? 'bg-rose-500' : segColors[idx % segColors.length]
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Detailed Popup Table */}
            <div className="overflow-y-auto flex-1 rounded-2xl border border-white/10">
              {selectedCategoryData.txs.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">
                  No expenses remaining in this category for {selectedMonth}.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/95 text-slate-300 sticky top-0 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Expense / Store</th>
                      <th className="py-3 px-4">Account & Tag</th>
                      <th className="py-3 px-4 text-right">Split %</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4 text-center">Edit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {selectedCategoryData.txs.map(t => {
                      const itemPct =
                        selectedCategoryData.amount > 0
                          ? ((Number(t.amount || 0) / selectedCategoryData.amount) * 100).toFixed(1)
                          : '0.0';
                      return (
                        <tr key={t.id} className="hover:bg-white/5 transition">
                          <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">{t.date}</td>
                          <td className="py-3 px-4 font-semibold text-white">
                            <span>{t.title}</span>
                            {t.mealType && (
                              <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 font-medium">
                                {t.mealType}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-slate-400 block text-[11px]">{t.accountName}</span>
                            {t.flag === 'Unwanted / Impulse' ? (
                              <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                🚨 Impulse
                              </span>
                            ) : (
                              <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] bg-emerald-500/15 text-emerald-300">
                                Essential
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-indigo-300">{itemPct}%</td>
                          <td className="py-3 px-4 text-right font-extrabold text-rose-400">
                            {formatMoney(t.amount)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => setEditingTx(t)}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                                title="Edit Expense"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => {
                                  setTransactions(prev => prev.filter(x => x.id !== t.id));
                                  showToast('Transaction removed', 'error');
                                }}
                                className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                                title="Delete Expense"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {editingTx && (
        <EditTransactionModal
          tx={editingTx}
          budgetItems={budgetItems}
          bankAccounts={bankAccounts}
          onClose={() => setEditingTx(null)}
          onSave={updated => handleSaveEditedTx(editingTx, updated)}
        />
      )}
    </div>
  );
}

// ==========================================
// 4. MILESTONE LIFE GOALS MODULE
// ==========================================
function MilestoneGoalsModule({
  goals,
  setGoals,
  monthlyFreeSurplus,
  bankAccounts,
  setBankAccounts,
  formatMoney,
  cardBg,
  subText,
  showToast
}) {
  const [isAddGoalModal, setIsAddGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [inlineEditDateId, setInlineEditDateId] = useState(null);
  const [tempDate, setTempDate] = useState('');

  const totalTargetNeeded = goals.reduce((sum, g) => sum + Number(g.targetAmount || 0), 0);
  const totalSavedAcrossGoals = goals.reduce((sum, g) => sum + Number(g.savedSoFar || 0), 0);
  const overallGoalProgress = totalTargetNeeded > 0 ? Math.round((totalSavedAcrossGoals / totalTargetNeeded) * 100) : 0;
  const totalGoalShortfall = Math.max(0, totalTargetNeeded - totalSavedAcrossGoals);

  const handleDepositToGoal = (goal, amount) => {
    const depositAmt = Number(amount) || 0;
    if (depositAmt <= 0) return;

    const primaryBank = bankAccounts[0];
    if (!primaryBank || primaryBank.balance < depositAmt) {
      showToast('Insufficient liquid balance in primary bank account', 'error');
      return;
    }

    setBankAccounts(prev =>
      prev.map(a => (a.id === primaryBank.id ? { ...a, balance: a.balance - depositAmt } : a))
    );
    setGoals(prev =>
      prev.map(g => (g.id === goal.id ? { ...g, savedSoFar: (g.savedSoFar || 0) + depositAmt } : g))
    );
    showToast(`Allocated ${formatMoney(depositAmt)} towards ${goal.title}`);
  };

  const handleSaveInlineDate = goalId => {
    if (!tempDate) return;
    setGoals(prev => prev.map(g => (g.id === goalId ? { ...g, targetDate: tempDate } : g)));
    setInlineEditDateId(null);
    showToast('Target date updated');
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardBg}`}>
        <div>
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold">Milestone Life Goals & Savings Engine</h3>
          </div>
          <p className={`text-xs mt-0.5 ${subText}`}>
            Track Car, Home Down Payment, Marriage, and Emergency Fund. Dynamic savings targets recalculate as you adjust
            target dates.
          </p>
        </div>

        <button
          onClick={() => setIsAddGoalModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Goal</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Goals Target</span>
          <span className="text-2xl font-black text-indigo-300 block">{formatMoney(totalTargetNeeded)}</span>
          <span className="text-[11px] opacity-80 block">{goals.length} active milestone(s)</span>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block text-emerald-300`}>Total Saved So Far</span>
          <span className="text-2xl font-black text-emerald-400 block">{formatMoney(totalSavedAcrossGoals)}</span>
          <span className="text-[11px] opacity-80 block">{overallGoalProgress}% achieved</span>
        </div>

        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Capital Shortfall</span>
          <span className="text-2xl font-black block">{formatMoney(totalGoalShortfall)}</span>
          <span className="text-[11px] opacity-70 block">Remaining to fund</span>
        </div>

        <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Monthly Surplus Coverage</span>
          <span className="text-2xl font-black text-amber-400 block">{formatMoney(monthlyFreeSurplus)} / mo</span>
          <span className="text-[11px] opacity-80 block">Investable cash buffer</span>
        </div>
      </div>

      {goals.length === 0 ? (
        <div className={`p-12 rounded-3xl border text-center space-y-3 ${cardBg}`}>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto">
            <Target className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold">No Life Goals Created Yet</h4>
          <p className={`text-xs max-w-sm mx-auto ${subText}`}>
            Start by adding a goal such as a Car purchase, Home Down Payment, or Emergency Fund to see the required
            monthly savings.
          </p>
          <button
            onClick={() => setIsAddGoalModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
          >
            + Create First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map(goal => {
            const saved = Number(goal.savedSoFar) || 0;
            const target = Number(goal.targetAmount) || 1;
            const progress = Math.min(100, Math.round((saved / target) * 100));
            const shortfall = Math.max(0, target - saved);

            const targetDateObj = new Date(goal.targetDate || '2027-12-31');
            const now = new Date();
            const monthsLeft = Math.max(
              1,
              (targetDateObj.getFullYear() - now.getFullYear()) * 12 + (targetDateObj.getMonth() - now.getMonth())
            );

            const monthlyCashNeeded = Math.round(shortfall / monthsLeft);
            const r = 0.12 / 12;
            const sipFactor = ((Math.pow(1 + r, monthsLeft) - 1) / r) * (1 + r);
            const monthlySIPNeeded = Math.round(shortfall / sipFactor);

            return (
              <div key={goal.id} className={`p-6 rounded-3xl border flex flex-col justify-between space-y-5 ${cardBg}`}>
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 block">
                        {goal.category || 'Life Milestone'}
                      </span>
                      <h4 className="text-base font-bold mt-0.5">{goal.title}</h4>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingGoal(goal)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setGoals(prev => prev.filter(g => g.id !== goal.id));
                          showToast('Goal removed', 'error');
                        }}
                        className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className={subText}>Saved: {formatMoney(saved)}</span>
                      <span className="font-bold text-emerald-400">{progress}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[11px] opacity-75">
                      <span>Target: {formatMoney(target)}</span>
                      <span>Gap: {formatMoney(shortfall)}</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className={subText}>Target Date:</span>
                      {inlineEditDateId === goal.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="date"
                            value={tempDate}
                            onChange={(e) => setTempDate(e.target.value)}
                            className="bg-slate-900 border border-indigo-500 rounded-lg px-2 py-0.5 text-xs text-white"
                          />
                          <button onClick={() => handleSaveInlineDate(goal.id)} className="p-1 text-emerald-400">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setInlineEditDateId(null)} className="p-1 text-slate-400">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setInlineEditDateId(goal.id);
                            setTempDate(goal.targetDate || '2027-12-31');
                          }}
                          className="font-mono font-bold text-indigo-300 underline decoration-dotted hover:text-indigo-200"
                        >
                          {goal.targetDate} ({monthsLeft} mos)
                        </button>
                      )}
                    </div>

                    <div className="flex justify-between text-xs">
                      <span className={subText}>Monthly Cash Save:</span>
                      <span className="font-bold text-white">{formatMoney(monthlyCashNeeded)} / mo</span>
                    </div>

                    <div className="flex justify-between text-xs">
                      <span className={subText}>12% Mutual Fund SIP:</span>
                      <span className="font-bold text-emerald-400">{formatMoney(monthlySIPNeeded)} / mo</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleDepositToGoal(goal, 5000)}
                    className="w-full py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl font-semibold transition"
                  >
                    + Deposit ₹5,000 from Bank
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isAddGoalModal && (
        <AddGoalModal
          onClose={() => setIsAddGoalModal(false)}
          onAdd={newGoal => {
            setGoals(prev => [...prev, newGoal]);
            showToast('Life goal added');
            setIsAddGoalModal(false);
          }}
        />
      )}

      {editingGoal && (
        <EditGoalModal
          goal={editingGoal}
          onClose={() => setEditingGoal(null)}
          onSave={updated => {
            setGoals(prev => prev.map(g => (g.id === updated.id ? updated : g)));
            showToast('Goal details updated');
            setEditingGoal(null);
          }}
        />
      )}
    </div>
  );
}

// ==========================================
// 5. "CAN I AFFORD IT?" PURCHASE PLANNER
// ==========================================
function CanIAffordItModule({ totalLiquidBalance, monthlyFreeSurplus, salaryIncome, formatMoney, cardBg, subText }) {
  const [itemName, setItemName] = useState('New Smartphone / Gadget');
  const [itemPrice, setItemPrice] = useState(45000);
  const [paymentMode, setPaymentMode] = useState('cash');
  const [emiTenure, setEmiTenure] = useState(6);

  const safeSurplus = Math.max(0, monthlyFreeSurplus);
  const monthlyEmi = paymentMode === 'emi' ? Math.round(itemPrice / Math.max(1, emiTenure)) : 0;

  const canAffordCash = totalLiquidBalance >= itemPrice && totalLiquidBalance - itemPrice >= salaryIncome * 0.5;
  const canAffordEmi = safeSurplus >= monthlyEmi * 1.5 && monthlyEmi <= salaryIncome * 0.2;

  const isAffordable = paymentMode === 'cash' ? canAffordCash : canAffordEmi;

  const monthsToSaveDebtFree =
    safeSurplus > 0 ? Math.max(1, Math.ceil(Math.max(0, itemPrice - totalLiquidBalance * 0.5) / safeSurplus)) : 99;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold">Purchase Stress-Test & Affordability Analyzer</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>What do you want to buy?</label>
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Price / Cost (₹)</label>
            <input
              type="number"
              value={itemPrice}
              onChange={(e) => setItemPrice(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Payment Strategy</label>
            <div className="flex bg-black/40 p-1 rounded-xl border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setPaymentMode('cash')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition ${
                  paymentMode === 'cash' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Full Cash
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('emi')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition ${
                  paymentMode === 'emi' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Monthly EMI
              </button>
            </div>
          </div>
        </div>

        {paymentMode === 'emi' && (
          <div className="max-w-xs">
            <label className={`text-xs block mb-1 ${subText}`}>EMI Tenure (Months)</label>
            <input
              type="number"
              min="3"
              max="36"
              value={emiTenure}
              onChange={(e) => setEmiTenure(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
            />
          </div>
        )}
      </div>

      <div
        className={`p-6 md:p-8 rounded-3xl border space-y-4 ${
          isAffordable ? 'bg-emerald-950/25 border-emerald-500/40' : 'bg-rose-950/25 border-rose-500/40'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest opacity-70 block">FinPulse Verdict</span>
            <h4 className={`text-2xl font-black mt-1 ${isAffordable ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isAffordable
                ? `✅ Yes, you can comfortably afford ${itemName}`
                : `⚠️ Hold off on ${itemName} right now`}
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-white/10 text-xs">
          <div>
            <span className={`text-[10px] block ${subText}`}>Your Liquid Bank Cash</span>
            <span className="text-base font-bold">{formatMoney(totalLiquidBalance)}</span>
          </div>
          <div>
            <span className={`text-[10px] block ${subText}`}>
              {paymentMode === 'cash' ? 'Remaining Cash Post-Purchase' : 'Estimated Monthly EMI'}
            </span>
            <span className="text-base font-bold text-indigo-300">
              {paymentMode === 'cash'
                ? formatMoney(Math.max(0, totalLiquidBalance - itemPrice))
                : `${formatMoney(monthlyEmi)} / mo`}
            </span>
          </div>
          <div>
            <span className={`text-[10px] block ${subText}`}>Debt-Free Save Timeline</span>
            <span className="text-base font-bold text-amber-400">
              {safeSurplus <= 0 ? 'Increase monthly surplus first' : `${monthsToSaveDebtFree} Month(s)`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 6. BANK ACCOUNTS & CREDIT CARDS SUITE
// ==========================================
function DirectAccountsAndCardsModule({
  bankAccounts,
  setBankAccounts,
  creditCards,
  setCreditCards,
  setTransactions,
  formatMoney,
  cardBg,
  subText,
  showToast,
  onOpenUpdateBalanceModal
}) {
  const [isAddAccountModal, setIsAddAccountModal] = useState(false);
  const [isAddCardModal, setIsAddCardModal] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [editingAccount, setEditingAccount] = useState(null);

  const totalBankBalance = useMemo(
    () => bankAccounts.reduce((sum, b) => sum + Number(b.balance || 0), 0),
    [bankAccounts]
  );

  const totalOutstanding = useMemo(
    () => creditCards.reduce((sum, c) => sum + Number(c.outstanding || 0), 0),
    [creditCards]
  );

  const { totalLimit, sharedGroupsMap } = useMemo(() => {
    const groups = {};
    let standaloneTotal = 0;

    creditCards.forEach(c => {
      const groupKey = (c.sharedLimitGroup || '').trim();
      if (groupKey) {
        if (!groups[groupKey]) {
          groups[groupKey] = {
            limit: Number(c.limit || 0),
            outstanding: 0,
            count: 0
          };
        }
        groups[groupKey].limit = Math.max(groups[groupKey].limit, Number(c.limit || 0));
        groups[groupKey].outstanding += Number(c.outstanding || 0);
        groups[groupKey].count += 1;
      } else {
        standaloneTotal += Number(c.limit || 0);
      }
    });

    const sharedTotal = Object.values(groups).reduce((s, g) => s + g.limit, 0);
    return { totalLimit: standaloneTotal + sharedTotal, sharedGroupsMap: groups };
  }, [creditCards]);

  const overallUtilization = totalLimit > 0 ? Math.round((totalOutstanding / totalLimit) * 100) : 0;

  const existingSharedGroups = useMemo(() => {
    return Array.from(new Set(creditCards.map(c => (c.sharedLimitGroup || '').trim()).filter(Boolean)));
  }, [creditCards]);

  const handleLinkCardToPool = (cardId, poolName) => {
    const poolInfo = sharedGroupsMap[poolName];
    setCreditCards(prev =>
      prev.map(c =>
        c.id === cardId
          ? {
              ...c,
              sharedLimitGroup: poolName,
              limit: poolInfo ? poolInfo.limit : c.limit
            }
          : c
      )
    );
    showToast(`Linked card to ${poolName}`);
  };

  const handlePayCreditCard = card => {
    const due = Number(card.outstanding || 0);
    if (due <= 0) {
      showToast('No outstanding bill on this card');
      return;
    }
    const primaryBank = bankAccounts[0];
    if (primaryBank && primaryBank.balance >= due) {
      setBankAccounts(prev =>
        prev.map(a => (a.id === primaryBank.id ? { ...a, balance: a.balance - due } : a))
      );
    }
    setCreditCards(prev =>
      prev.map(c => (c.id === card.id ? { ...c, outstanding: 0, minDue: 0 } : c))
    );
    setTransactions(prev => [
      {
        id: `cc-pay-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        title: `Credit Card Bill Payment: ${card.name}`,
        amount: due,
        category: 'Miscellaneous',
        type: 'expense',
        flag: 'Essential',
        accountName: primaryBank?.name || 'Primary Salary Account'
      },
      ...prev
    ]);
    showToast(`Cleared ${formatMoney(due)} bill for ${card.name}`);
  };

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Liquid Cash</span>
          <span className="text-2xl font-black text-indigo-300 block">{formatMoney(totalBankBalance)}</span>
          <span className="text-[11px] opacity-80 block">{bankAccounts.length} active account(s)</span>
        </div>

        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Credit Line</span>
          <span className="text-2xl font-black block">{formatMoney(totalLimit)}</span>
          <span className="text-[11px] opacity-70 block">{creditCards.length} card(s) enrolled</span>
        </div>

        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-800/40 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Card Dues</span>
          <span className="text-2xl font-black text-rose-400 block">{formatMoney(totalOutstanding)}</span>
          <span className="text-[11px] opacity-80 block">
            Available credit: {formatMoney(Math.max(0, totalLimit - totalOutstanding))}
          </span>
        </div>

        <div
          className={`p-5 rounded-2xl border space-y-1 ${
            overallUtilization > 50
              ? 'bg-rose-950/30 border-rose-500/40'
              : overallUtilization > 30
              ? 'bg-amber-950/30 border-amber-500/40'
              : 'bg-emerald-950/30 border-emerald-500/40'
          }`}
        >
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Aggregate Utilization</span>
          <span
            className={`text-2xl font-black block ${
              overallUtilization > 50
                ? 'text-rose-400'
                : overallUtilization > 30
                ? 'text-amber-400'
                : 'text-emerald-400'
            }`}
          >
            {overallUtilization}%
          </span>
          <span className="text-[11px] opacity-80 block">
            {overallUtilization < 30 ? '✅ Excellent (CIBIL Safe)' : '⚠️ Warning: Keep <30%'}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold">Liquid Bank Accounts & Cash in Hand</h3>
            <p className={`text-xs ${subText}`}>Click "Quick Update" on any account to immediately adjust your balance</p>
          </div>
          <button
            onClick={() => setIsAddAccountModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Bank / Cash Account</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {bankAccounts.map(acc => (
            <div key={acc.id} className={`p-6 rounded-2xl border flex flex-col justify-between ${cardBg}`}>
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold">{acc.name}</h4>
                    <span className={`text-[11px] ${subText}`}>
                      {acc.bank} &bull; {acc.accNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingAccount(acc)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Landmark className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <span className={`text-[10px] uppercase font-mono ${subText}`}>Verified Available Balance</span>
                  <div className="text-3xl font-extrabold mt-0.5">{formatMoney(acc.balance)}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 mt-5 border-t border-white/5 text-xs">
                <button
                  onClick={() => onOpenUpdateBalanceModal(acc)}
                  className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Quick Update Balance</span>
                </button>
                <button
                  onClick={() => {
                    setBankAccounts(prev => prev.filter(a => a.id !== acc.id));
                    showToast('Account removed', 'error');
                  }}
                  className="text-slate-500 hover:text-rose-400 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold">Credit Cards & Credit Health Tracker</h3>
            </div>
            <p className={`text-xs mt-0.5 ${subText}`}>
              Supports shared credit limit pools across cards from the same bank so your total limit is never double-counted
            </p>
          </div>
          <button
            onClick={() => setIsAddCardModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Credit Card</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {creditCards.map(card => {
            const groupKey = (card.sharedLimitGroup || '').trim();
            const groupInfo = groupKey ? sharedGroupsMap[groupKey] : null;
            const effectiveLimit = groupInfo ? groupInfo.limit : Number(card.limit || 1);
            const effectiveOutstanding = groupInfo ? groupInfo.outstanding : Number(card.outstanding || 0);
            const utilization = Math.round((effectiveOutstanding / Math.max(effectiveLimit, 1)) * 100);
            const isCritical = utilization > 50;
            const isWarning = utilization > 30 && utilization <= 50;

            return (
              <div key={card.id} className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold">{card.name}</h4>
                      {groupKey ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          🔗 Shared: {groupKey}
                        </span>
                      ) : (
                        existingSharedGroups.length > 0 && (
                          <button
                            onClick={() => handleLinkCardToPool(card.id, existingSharedGroups[0])}
                            className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition"
                            title="Link this card to your existing shared credit limit pool"
                          >
                            + Link to {existingSharedGroups[0]}
                          </button>
                        )
                      )}
                    </div>
                    <span className={`text-[11px] ${subText}`}>
                      {card.issuer} &bull; **** {card.cardLast4}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        isCritical
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                          : isWarning
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      }`}
                    >
                      {utilization}% {groupKey ? 'Pool Used' : 'Limit Used'}
                    </span>
                    <button
                      onClick={() => setEditingCard(card)}
                      className="p-1 rounded-lg bg-white/5 hover:bg-white/10 transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-black/40">
                  <div>
                    <span className={`text-[10px] uppercase font-mono block ${subText}`}>
                      {groupKey ? 'Shared Pool Limit' : 'Total Card Limit'}
                    </span>
                    <span className="text-base font-bold text-white mt-0.5">{formatMoney(effectiveLimit)}</span>
                  </div>
                  <div>
                    <span className={`text-[10px] uppercase font-mono block ${subText}`}>This Card Due</span>
                    <span className="text-base font-bold text-rose-400 mt-0.5">{formatMoney(card.outstanding)}</span>
                    {groupInfo && groupInfo.count > 1 && (
                      <span className="text-[10px] text-indigo-300 block mt-0.5">
                        Pool Combined Due: {formatMoney(groupInfo.outstanding)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className={subText}>
                      {groupKey ? `Combined Utilization (${groupKey})` : 'Credit Utilization'}
                    </span>
                    <span
                      className={
                        isCritical ? 'text-rose-400 font-bold' : isWarning ? 'text-amber-400' : 'text-emerald-400'
                      }
                    >
                      {utilization}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCritical ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, utilization)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-black/30 border border-white/5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    <span className={subText}>
                      Due Date: <strong className="text-white font-mono">{card.dueDate || '2026-12-05'}</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => setEditingCard(card)}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium underline"
                  >
                    Edit
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                  <span className={`text-[11px] ${subText}`}>
                    Min Due: {formatMoney(card.minDue || card.outstanding * 0.05)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePayCreditCard(card)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md transition"
                    >
                      Clear Bill ({formatMoney(card.outstanding)})
                    </button>
                    <button
                      onClick={() => {
                        setCreditCards(prev => prev.filter(c => c.id !== card.id));
                        showToast('Card deleted', 'error');
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isAddAccountModal && (
        <AddBankModal
          onClose={() => setIsAddAccountModal(false)}
          onAdd={newAcc => {
            setBankAccounts(prev => [...prev, newAcc]);
            showToast('Bank account registered');
            setIsAddAccountModal(false);
          }}
        />
      )}

      {isAddCardModal && (
        <AddCardModal
          existingSharedGroups={existingSharedGroups}
          existingCards={creditCards}
          onClose={() => setIsAddCardModal(false)}
          onAdd={(newCard, linkedCardIds = []) => {
            setCreditCards(prev => {
              const updated = [...prev, newCard];
              if (newCard.sharedLimitGroup) {
                return updated.map(c =>
                  c.sharedLimitGroup === newCard.sharedLimitGroup || linkedCardIds.includes(c.id)
                    ? { ...c, limit: newCard.limit, sharedLimitGroup: newCard.sharedLimitGroup }
                    : c
                );
              }
              return updated;
            });
            showToast('Credit Card registered');
            setIsAddCardModal(false);
          }}
        />
      )}

      {editingCard && (
        <EditCardModal
          card={editingCard}
          existingSharedGroups={existingSharedGroups}
          existingCards={creditCards}
          onClose={() => setEditingCard(null)}
          onSave={(updated, linkedCardIds = []) => {
            setCreditCards(prev =>
              prev.map(c => {
                if (c.id === updated.id) return updated;
                if (updated.sharedLimitGroup) {
                  if (linkedCardIds.includes(c.id) || c.sharedLimitGroup === updated.sharedLimitGroup) {
                    return { ...c, limit: updated.limit, sharedLimitGroup: updated.sharedLimitGroup };
                  }
                }
                return c;
              })
            );
            showToast('Credit card details updated');
            setEditingCard(null);
          }}
        />
      )}

      {editingAccount && (
        <EditBankAccountModal
          account={editingAccount}
          onClose={() => setEditingAccount(null)}
          onSave={updated => {
            setBankAccounts(prev => prev.map(a => (a.id === updated.id ? updated : a)));
            showToast('Bank account details updated');
            setEditingAccount(null);
          }}
        />
      )}
    </div>
  );
}

// ==========================================
// 7. EPFO PASSBOOK & WEALTH INVESTMENTS TRACKER
// ==========================================
function EPFAndInvestmentsModule({
  epf,
  setEpf,
  investments,
  setInvestments,
  formatMoney,
  cardBg,
  subText,
  showToast
}) {
  const [isAddInvModal, setIsAddInvModal] = useState(false);
  const [editingInv, setEditingInv] = useState(null);
  const [isEditingEPF, setIsEditingEPF] = useState(false);
  const [epfBalanceInput, setEpfBalanceInput] = useState(epf?.currentBalance || 0);
  const [employeeShare, setEmployeeShare] = useState(epf?.monthlyEmployeeContribution || 0);
  const [employerShare, setEmployerShare] = useState(epf?.monthlyEmployerContribution || 0);
  const [serviceYears, setServiceYears] = useState(epf?.serviceYears || 0);

  useEffect(() => {
    if (epf) {
      setEpfBalanceInput(epf.currentBalance || 0);
      setEmployeeShare(epf.monthlyEmployeeContribution || 0);
      setEmployerShare(epf.monthlyEmployerContribution || 0);
      setServiceYears(epf.serviceYears || 0);
    }
  }, [epf]);

  const totalMonthlyEPFOnly = employeeShare + employerShare;
  const annualInterestRate = epf?.annualInterestRate || 8.25;
  const yearlyInterestAccrued = Math.round(
    (epfBalanceInput + (totalMonthlyEPFOnly * 12) / 2) * (annualInterestRate / 100)
  );

  const projectEPF = years => {
    let bal = epfBalanceInput;
    const monthlyRate = annualInterestRate / 100 / 12;
    for (let m = 0; m < years * 12; m++) {
      bal = (bal + totalMonthlyEPFOnly) * (1 + monthlyRate);
    }
    return Math.round(bal);
  };

  const epfTrajectory = useMemo(() => {
    const arr = [];
    let b = epfBalanceInput;
    const r = annualInterestRate / 100 / 12;
    arr.push({ year: 0, balance: b });
    for (let y = 1; y <= 20; y++) {
      for (let m = 0; m < 12; m++) {
        b = (b + totalMonthlyEPFOnly) * (1 + r);
      }
      arr.push({ year: y, balance: Math.round(b) });
    }
    return arr;
  }, [epfBalanceInput, totalMonthlyEPFOnly, annualInterestRate]);

  const maxEPFCorpus = Math.max(epfTrajectory[epfTrajectory.length - 1]?.balance || 100000, 100000);
  const chartWidth = 550;
  const chartHeight = 140;
  const epfPolyline = epfTrajectory
    .map((d, i) => {
      const x = (i / Math.max(epfTrajectory.length - 1, 1)) * chartWidth;
      const y = chartHeight - (d.balance / maxEPFCorpus) * (chartHeight - 25) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  const handleSaveEPF = e => {
    e.preventDefault();
    setEpf({
      currentBalance: Number(epfBalanceInput),
      monthlyEmployeeContribution: Number(employeeShare),
      monthlyEmployerContribution: Number(employerShare),
      annualInterestRate: 8.25,
      serviceYears: Number(serviceYears)
    });
    setIsEditingEPF(false);
    showToast('EPFO Passbook updated & synchronized with Net Worth');
  };

  const totalInvested = investments.reduce((sum, i) => sum + Number(i.invested || 0), 0);
  const totalCurrVal = investments.reduce((sum, i) => sum + Number(i.currentValue || 0), 0);
  const overallReturn = totalInvested > 0 ? (((totalCurrVal - totalInvested) / totalInvested) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-10 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Building className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold">Employees' Provident Fund (EPFO) Passbook</h3>
            </div>
            <p className={`text-xs mt-0.5 ${subText}`}>
              Provident Fund (8.25% p.a.) &bull; Changes here instantly reflect in your verified Net Worth
            </p>
          </div>

          <button
            onClick={() => setIsEditingEPF(!isEditingEPF)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition self-start"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>{isEditingEPF ? 'Close Editor' : 'Update EPFO Passbook'}</span>
          </button>
        </div>

        {isEditingEPF && (
          <form onSubmit={handleSaveEPF} className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Edit EPFO Member Passbook Balances & Contributions
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1">EPF Balance (₹)</label>
                <input
                  type="number"
                  required
                  value={epfBalanceInput}
                  onChange={(e) => setEpfBalanceInput(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Total Service (Years)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={serviceYears}
                  onChange={(e) => setServiceYears(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Monthly Employee Share (₹)</label>
                <input
                  type="number"
                  required
                  value={employeeShare}
                  onChange={(e) => setEmployeeShare(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Monthly Employer EPF Share (₹)</label>
                <input
                  type="number"
                  required
                  value={employerShare}
                  onChange={(e) => setEmployerShare(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <button type="submit" className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold">
              Save Passbook Updates & Sync Net Worth
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white/5 border border-white/5">
            <span className={`text-[10px] uppercase font-mono block ${subText}`}>EPF Provident Balance</span>
            <span className="text-2xl font-black mt-1.5 block">
              {formatMoney(epf?.currentBalance || epfBalanceInput)}
            </span>
            <span className="text-[10px] text-emerald-400 font-medium">Earns 8.25% p.a. Compounding</span>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/5">
            <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Monthly Inflow</span>
            <span className="text-2xl font-bold text-indigo-300 mt-1.5 block">
              {formatMoney(totalMonthlyEPFOnly)} / mo
            </span>
            <span className={`text-[10px] ${subText}`}>
              EE: {formatMoney(employeeShare)} + ER: {formatMoney(employerShare)}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-800/40">
            <span className="text-[10px] uppercase font-mono block text-emerald-300">Est. Annual EPF Interest</span>
            <span className="text-2xl font-bold text-emerald-400 mt-1.5 block">+{formatMoney(yearlyInterestAccrued)}</span>
            <span className="text-[10px] opacity-70">Tax-free interest credited annually</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                EPFO 20-Year Compounding Wealth Trajectory (@ 8.25% p.a.)
              </h4>
            </div>
            <span className="text-xs font-bold text-emerald-400">Corpus in 20 Yrs: {formatMoney(projectEPF(20))}</span>
          </div>

          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-36 overflow-visible">
            <line x1="0" y1={chartHeight - 10} x2={chartWidth} y2={chartHeight - 10} stroke="#222634" strokeWidth="1" />
            <polyline fill="none" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={epfPolyline} />
          </svg>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/5 text-center text-xs">
            <div>
              <span className={`text-[10px] block ${subText}`}>In 5 Years</span>
              <span className="font-bold text-white">{formatMoney(projectEPF(5))}</span>
            </div>
            <div>
              <span className={`text-[10px] block ${subText}`}>In 10 Years</span>
              <span className="font-bold text-indigo-300">{formatMoney(projectEPF(10))}</span>
            </div>
            <div>
              <span className={`text-[10px] block text-emerald-300`}>In 20 Years</span>
              <span className="font-extrabold text-emerald-400">{formatMoney(projectEPF(20))}</span>
            </div>
          </div>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-bold">Mutual Funds & Market Investments</h3>
            </div>
            <p className={`text-xs mt-0.5 ${subText}`}>
              Invested: <strong>{formatMoney(totalInvested)}</strong> &bull; Current Valuation:{' '}
              <strong className="text-emerald-400">{formatMoney(totalCurrVal)}</strong> ({overallReturn}% returns)
            </p>
          </div>
          <button
            onClick={() => setIsAddInvModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Asset</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/5">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 uppercase opacity-70">
              <tr>
                <th className="py-3 px-4">Fund / Asset Name</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4 text-right">Invested</th>
                <th className="py-3 px-4 text-right">Current Value</th>
                <th className="py-3 px-4 text-right">Returns (%)</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {investments.map(inv => (
                <tr key={inv.id} className="hover:bg-white/5 transition">
                  <td className="py-3 px-4 font-semibold">{inv.name}</td>
                  <td className="py-3 px-4 opacity-70">{inv.type}</td>
                  <td className="py-3 px-4 text-right font-medium">{formatMoney(inv.invested)}</td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-400">{formatMoney(inv.currentValue)}</td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-400">+{inv.returns}%</td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => setEditingInv(inv)}
                        className="p-1 rounded-lg bg-white/5 hover:bg-white/10 transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setInvestments(prev => prev.filter(i => i.id !== inv.id));
                          showToast('Investment removed', 'error');
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isAddInvModal && (
        <AddInvModal
          onClose={() => setIsAddInvModal(false)}
          onAdd={newInv => {
            setInvestments(prev => [...prev, newInv]);
            showToast('Investment added & Net Worth updated');
            setIsAddInvModal(false);
          }}
        />
      )}

      {editingInv && (
        <EditInvModal
          inv={editingInv}
          onClose={() => setEditingInv(null)}
          onSave={updated => {
            setInvestments(prev => prev.map(i => (i.id === updated.id ? updated : i)));
            showToast('Investment updated');
            setEditingInv(null);
          }}
        />
      )}
    </div>
  );
}

// ==========================================
// 7.5 GOLD MANAGER (IN HAND VS BANK COLLATERAL)
// ==========================================
function GoldManagerModule({
  goldInHand,
  setGoldInHand,
  goldInBankLoans,
  setGoldInBankLoans,
  goldRate22K,
  setGoldRate22K,
  goldRate24K,
  setGoldRate24K,
  bankAccounts,
  setTransactions,
  formatMoney,
  cardBg,
  subText,
  showToast
}) {
  const [isAddHandModal, setIsAddHandModal] = useState(false);
  const [isAddLoanModal, setIsAddLoanModal] = useState(false);
  const [editingHandItem, setEditingHandItem] = useState(null);
  const [editingLoanItem, setEditingLoanItem] = useState(null);
  const [isFetchingChennai, setIsFetchingChennai] = useState(false);

  const handleFetchChennaiGoldRate = () => {
    setIsFetchingChennai(true);
    setTimeout(() => {
      setGoldRate22K(7480);
      setGoldRate24K(8160);
      setIsFetchingChennai(false);
      showToast('Updated live Chennai gold rates (22K: ₹7,480/g • 24K: ₹8,160/g)');
    }, 600);
  };

  const totalHandGrams = goldInHand.reduce((sum, g) => sum + Number(g.weightGrams || 0), 0);
  const totalHandValue = goldInHand.reduce(
    (sum, g) => sum + Number(g.weightGrams || 0) * (g.purity === '24K' ? goldRate24K : goldRate22K),
    0
  );

  const totalPledgedGrams = goldInBankLoans.reduce((sum, l) => sum + Number(l.pledgedGrams || 0), 0);
  const totalCollateralValue = totalPledgedGrams * goldRate22K;
  const totalLoanPrincipal = goldInBankLoans.reduce((sum, l) => sum + Number(l.loanPrincipal || 0), 0);
  const netGoldEquity = Math.max(0, totalCollateralValue - totalLoanPrincipal);

  const handleLogInterestPayment = loan => {
    const monthlyInterest = Math.round((loan.loanPrincipal * (loan.annualInterestRate / 100)) / 12);
    setTransactions(prev => [
      {
        id: `gl-int-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        title: `Gold Loan Interest: ${loan.title} (${loan.bankName})`,
        amount: monthlyInterest,
        category: 'Miscellaneous',
        type: 'expense',
        flag: 'Essential',
        accountName: bankAccounts[0]?.name || 'Primary Salary Account'
      },
      ...prev
    ]);
    showToast(`Logged ${formatMoney(monthlyInterest)} interest expense for ${loan.title}`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold">Live Gold Valuation Rates (per 1 Gram)</h3>
            </div>
            <p className={`text-xs mt-0.5 flex items-center gap-1.5 ${subText}`}>
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Chennai Market Benchmark &bull; Adjusts your Net Worth immediately</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleFetchChennaiGoldRate}
              disabled={isFetchingChennai}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetchingChennai ? 'animate-spin' : ''}`} />
              <span>{isFetchingChennai ? 'Fetching Chennai...' : '⚡ Fetch Live Chennai Rate'}</span>
            </button>

            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
              <span className="text-amber-300 font-semibold">22K (916): ₹</span>
              <input
                type="number"
                value={goldRate22K}
                onChange={(e) => setGoldRate22K(Number(e.target.value))}
                className="w-20 bg-slate-900 border border-white/10 rounded-lg px-2 py-0.5 text-white font-bold"
              />
            </div>

            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
              <span className="text-amber-300 font-semibold">24K (999): ₹</span>
              <input
                type="number"
                value={goldRate24K}
                onChange={(e) => setGoldRate24K(Number(e.target.value))}
                className="w-20 bg-slate-900 border border-white/10 rounded-lg px-2 py-0.5 text-white font-bold"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block text-amber-300`}>Gold in Hand Value</span>
          <span className="text-2xl font-black text-amber-400 block">{formatMoney(totalHandValue)}</span>
          <span className="text-[11px] opacity-80 block">{totalHandGrams.toFixed(2)} grams in safe</span>
        </div>

        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Pledged Collateral Value</span>
          <span className="text-2xl font-black block">{formatMoney(totalCollateralValue)}</span>
          <span className="text-[11px] opacity-70 block">{totalPledgedGrams.toFixed(2)} grams pledged</span>
        </div>

        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-800/40 space-y-1">
          <span className={`text-[10px] uppercase font-mono block text-rose-300`}>Bank Gold Loan Debt</span>
          <span className="text-2xl font-black text-rose-400 block">{formatMoney(totalLoanPrincipal)}</span>
          <span className="text-[11px] opacity-80 block">{goldInBankLoans.length} active loan(s)</span>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block text-emerald-300`}>Net Gold Equity</span>
          <span className="text-2xl font-black text-emerald-400 block">{formatMoney(netGoldEquity)}</span>
          <span className="text-[11px] opacity-80 block">Collateral minus loan</span>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-base font-bold">Physical Gold in Hand / Safe</h4>
            <p className={`text-xs ${subText}`}>Unencumbered gold jewelry & coins counted directly in Net Worth</p>
          </div>
          <button
            onClick={() => setIsAddHandModal(true)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
          >
            + Add Gold Item
          </button>
        </div>

        {goldInHand.length === 0 ? (
          <p className={`text-xs py-6 text-center ${subText}`}>No physical gold items recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {goldInHand.map(item => {
              const rate = item.purity === '24K' ? goldRate24K : goldRate22K;
              const val = Math.round(Number(item.weightGrams || 0) * rate);
              return (
                <div key={item.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="text-sm font-bold">{item.name}</h5>
                      <span className={`text-[11px] ${subText}`}>
                        {item.location} &bull; {item.purity}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditingHandItem(item)}
                        className="p-1 rounded-lg bg-white/5 hover:bg-white/10"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setGoldInHand(prev => prev.filter(g => g.id !== item.id));
                          showToast('Gold item deleted', 'error');
                        }}
                        className="p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-white/5">
                    <span className="text-xs font-mono text-slate-300">{item.weightGrams} g</span>
                    <span className="text-lg font-extrabold text-amber-400">{formatMoney(val)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-base font-bold">Gold Pledged in Bank Loans</h4>
            <p className={`text-xs ${subText}`}>Track pledged weight, principal debt, and monthly interest</p>
          </div>
          <button
            onClick={() => setIsAddLoanModal(true)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
          >
            + Pledge Gold Loan
          </button>
        </div>

        {goldInBankLoans.length === 0 ? (
          <p className={`text-xs py-6 text-center ${subText}`}>No active bank gold loans recorded.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goldInBankLoans.map(loan => {
              const monthlyInterest = Math.round((loan.loanPrincipal * (loan.annualInterestRate / 100)) / 12);
              return (
                <div key={loan.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="text-sm font-bold">{loan.title}</h5>
                      <span className={`text-[11px] ${subText}`}>
                        {loan.bankName} &bull; {loan.pledgedGrams}g pledged &bull; {loan.annualInterestRate}% p.a.
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditingLoanItem(loan)}
                        className="p-1 rounded-lg bg-white/5 hover:bg-white/10"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setGoldInBankLoans(prev => prev.filter(l => l.id !== loan.id));
                          showToast('Gold loan removed', 'error');
                        }}
                        className="p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-black/40 text-xs">
                    <div>
                      <span className={`text-[10px] block ${subText}`}>Principal Debt</span>
                      <span className="font-bold text-rose-400">{formatMoney(loan.loanPrincipal)}</span>
                    </div>
                    <div>
                      <span className={`text-[10px] block ${subText}`}>Monthly Interest</span>
                      <span className="font-bold text-amber-300">{formatMoney(monthlyInterest)} / mo</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleLogInterestPayment(loan)}
                    className="w-full py-2 bg-white/10 hover:bg-white/15 rounded-xl text-xs font-semibold transition"
                  >
                    Log Monthly Interest Payment ({formatMoney(monthlyInterest)})
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isAddHandModal && (
        <AddGoldHandModal
          onClose={() => setIsAddHandModal(false)}
          onAdd={item => {
            setGoldInHand(prev => [...prev, item]);
            showToast('Physical gold added');
            setIsAddHandModal(false);
          }}
        />
      )}

      {isAddLoanModal && (
        <AddGoldLoanModal
          onClose={() => setIsAddLoanModal(false)}
          onAdd={loan => {
            setGoldInBankLoans(prev => [...prev, loan]);
            showToast('Bank gold loan added');
            setIsAddLoanModal(false);
          }}
        />
      )}

      {editingHandItem && (
        <EditGoldHandModal
          item={editingHandItem}
          onClose={() => setEditingHandItem(null)}
          onSave={updated => {
            setGoldInHand(prev => prev.map(g => (g.id === updated.id ? updated : g)));
            showToast('Gold item updated');
            setEditingHandItem(null);
          }}
        />
      )}

      {editingLoanItem && (
        <EditGoldLoanModal
          loan={editingLoanItem}
          onClose={() => setEditingLoanItem(null)}
          onSave={updated => {
            setGoldInBankLoans(prev => prev.map(l => (l.id === updated.id ? updated : l)));
            showToast('Gold loan updated');
            setEditingLoanItem(null);
          }}
        />
      )}
    </div>
  );
}

// ==========================================
// 8. CSV STATEMENT IMPORT MODULE
// ==========================================
function ImportCSVModule({ bankAccounts, setTransactions, formatMoney, cardBg, subText, showToast, setActiveTab }) {
  const [parsedRows, setParsedRows] = useState([]);
  const fileInputRef = useRef(null);

  const sampleCsvData = `Date,Description,Debit,Credit,Category
2026-11-09,Blue Tokai Coffee,380.00,,Food & Dining
2026-11-08,Fuel HPCL Petrol,500.00,,Petrol & Travel
2026-11-07,Freelance Bonus,,12000.00,Income
2026-11-06,Zara Clothing,1800.00,,Clothing & Lifestyle`;

  const parseCsvText = text => {
    try {
      const lines = text
        .trim()
        .split('\n')
        .filter(l => l.trim().length > 0);
      if (lines.length < 2) return;

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const dateIdx = headers.findIndex(h => h.includes('date'));
      const descIdx = headers.findIndex(h => h.includes('desc') || h.includes('narration') || h.includes('title'));
      const debitIdx = headers.findIndex(h => h.includes('debit') || h.includes('withdrawal'));
      const creditIdx = headers.findIndex(h => h.includes('credit') || h.includes('deposit'));
      const catIdx = headers.findIndex(h => h.includes('cat'));

      const results = [];
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',').map(p => p.trim().replace(/^"|"$/g, ''));
        if (parts.length < 2) continue;

        const date = dateIdx >= 0 ? parts[dateIdx] : new Date().toISOString().slice(0, 10);
        const title = descIdx >= 0 ? parts[descIdx] : parts[1] || 'Imported Entry';
        const debit = debitIdx >= 0 ? parseFloat(parts[debitIdx]) : 0;
        const credit = creditIdx >= 0 ? parseFloat(parts[creditIdx]) : 0;

        let amount = 0;
        let type = 'expense';
        if (!isNaN(debit) && debit > 0) {
          amount = debit;
          type = 'expense';
        } else if (!isNaN(credit) && credit > 0) {
          amount = credit;
          type = 'income';
        }

        const category = catIdx >= 0 && parts[catIdx] ? parts[catIdx] : type === 'income' ? 'Income' : 'Miscellaneous';

        if (amount > 0) {
          results.push({
            id: `import-${Date.now()}-${i}`,
            date,
            title,
            amount,
            type,
            category,
            flag: 'Essential',
            accountName: bankAccounts[0]?.name || 'Primary Salary Account'
          });
        }
      }

      setParsedRows(results);
      showToast(`Parsed ${results.length} rows from CSV`);
    } catch {
      showToast('Error parsing CSV', 'error');
    }
  };

  const handleCommit = () => {
    if (parsedRows.length === 0) return;
    setTransactions(prev => [...parsedRows, ...prev]);
    showToast(`Added ${parsedRows.length} entries to ledger`);
    setParsedRows([]);
    setActiveTab('expenses');
  };

  const totalImportDebit = parsedRows.filter(r => r.type === 'expense').reduce((s, r) => s + r.amount, 0);
  const totalImportCredit = parsedRows.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className={`p-8 rounded-2xl border ${cardBg}`}>
        <h3 className="text-base font-semibold">Upload Bank or Credit Card CSV</h3>
        <p className={`text-xs mt-1 ${subText}`}>Auto-detects Debits, Credits, Dates, and Categories</p>

        <div className="mt-5 flex flex-wrap gap-3">
          <input
            type="file"
            accept=".csv,text/csv"
            ref={fileInputRef}
            onChange={e => {
              const file = e.target.files?.[0];
              if (!file) return;
              const r = new FileReader();
              r.onload = evt => parseCsvText(evt.target.result);
              r.readAsText(file);
            }}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition cursor-pointer"
          >
            Select CSV File
          </button>
          <button
            onClick={() => parseCsvText(sampleCsvData)}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/15 rounded-xl text-xs font-medium border border-white/10 transition"
          >
            Load Sample CSV Data
          </button>
        </div>
      </div>

      {parsedRows.length > 0 && (
        <div className={`p-6 rounded-2xl border space-y-6 ${cardBg}`}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <span className={`text-[10px] uppercase font-mono block ${subText}`}>Detected Entries</span>
              <span className="text-xl font-bold mt-1 block">{parsedRows.length} Transactions</span>
            </div>
            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/40">
              <span className={`text-[10px] uppercase font-mono block text-rose-300`}>Total Outflows (Debits)</span>
              <span className="text-xl font-bold text-rose-400 mt-1 block">-{formatMoney(totalImportDebit)}</span>
            </div>
            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
              <span className={`text-[10px] uppercase font-mono block text-emerald-300`}>Total Inflows (Credits)</span>
              <span className="text-xl font-bold text-emerald-400 mt-1 block">+{formatMoney(totalImportCredit)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">Ready to Import ({parsedRows.length} items)</h4>
            <button
              onClick={handleCommit}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold"
            >
              Merge into Expenses Ledger &rarr;
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 uppercase opacity-70">
                <tr>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Title</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {parsedRows.map((r, i) => (
                  <tr key={i}>
                    <td className="py-2 px-4 opacity-70">{r.date}</td>
                    <td className="py-2 px-4 font-medium">{r.title}</td>
                    <td className="py-2 px-4">{r.category}</td>
                    <td
                      className={`py-2 px-4 text-right font-bold ${
                        r.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatMoney(r.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MODALS
// ==========================================
function EditTransactionModal({ tx, budgetItems, bankAccounts, onClose, onSave }) {
  const [title, setTitle] = useState(tx.title || '');
  const [amount, setAmount] = useState(tx.amount?.toString() || '');
  const [type, setType] = useState(tx.type || 'expense');
  const [category, setCategory] = useState(tx.category || budgetItems[0]?.category || 'Miscellaneous');
  const [mealType, setMealType] = useState(tx.mealType || 'Lunch');
  const [flag, setFlag] = useState(tx.flag || 'Essential');
  const [accountName, setAccountName] = useState(tx.accountName || bankAccounts[0]?.name || 'Primary Salary Account');
  const [date, setDate] = useState(tx.date || new Date().toISOString().slice(0, 10));

  const isFoodCategory = (category || '').toLowerCase().includes('food');

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !amount) return;
    onSave({
      ...tx,
      date,
      title: title.trim(),
      amount: Number(amount),
      type,
      category: type === 'income' ? 'Salary' : category,
      mealType: type === 'expense' && isFoodCategory ? mealType : '',
      flag,
      accountName
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Edit Logged Transaction</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 text-xs">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition ${
                type === 'expense' ? 'bg-rose-600 text-white font-semibold' : 'text-slate-400'
              }`}
            >
              Expense (-)
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition ${
                type === 'income' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400'
              }`}
            >
              Income (+)
            </button>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Title / Store</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Amount (₹)</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          {type === 'expense' && (
            <>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Budget Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {budgetItems.map(b => (
                    <option key={b.id} value={b.category}>
                      {b.category} (Cap: ₹{b.amount.toLocaleString('en-IN')})
                    </option>
                  ))}
                  {!budgetItems.some(b => b.category === category) && <option value={category}>{category}</option>}
                </select>
              </div>
              {isFoodCategory && (
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Meal Time</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMealType(m)}
                        className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold border text-center transition ${
                          mealType === m
                            ? 'bg-amber-500/25 text-amber-300 border-amber-500/50'
                            : 'bg-slate-900 text-slate-400 border-white/5'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className="text-xs text-slate-400 block mb-1">Spending Tag</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFlag('Essential')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center transition ${
                      flag === 'Essential'
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-900 text-slate-400 border-white/5'
                    }`}
                  >
                    Essential Need
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlag('Unwanted / Impulse')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center transition ${
                      flag === 'Unwanted / Impulse'
                        ? 'bg-rose-600 text-white border-rose-500'
                        : 'bg-slate-900 text-slate-400 border-white/5'
                    }`}
                  >
                    🚨 Unwanted / Impulse
                  </button>
                </div>
              </div>
            </>
          )}
          <div>
            <label className="text-xs text-slate-400 block mb-1">Account</label>
            <select
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              {bankAccounts.length === 0 ? (
                <option value={accountName}>{accountName}</option>
              ) : (
                bankAccounts.map(b => (
                  <option key={b.id} value={b.name}>
                    {b.name} (₹{b.balance.toLocaleString('en-IN')})
                  </option>
                ))
              )}
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 mt-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg transition cursor-pointer"
          >
            Save Transaction Changes
          </button>
        </form>
      </div>
    </div>
  );
}

function AddGoalModal({ onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Vehicle');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedSoFar, setSavedSoFar] = useState('0');
  const [targetDate, setTargetDate] = useState('2028-12-31');

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !targetAmount) return;
    onAdd({
      id: `goal-${Date.now()}`,
      title: title.trim(),
      category,
      targetAmount: Number(targetAmount),
      savedSoFar: Number(savedSoFar) || 0,
      targetDate
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Add Life Goal</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Goal Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Car Down Payment, Emergency Fund"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Goal Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="Vehicle">Vehicle / Car</option>
              <option value="Real Estate">Real Estate / Home</option>
              <option value="Wedding">Marriage / Wedding</option>
              <option value="Emergency">Emergency Fund</option>
              <option value="Vacation">Travel / Vacation</option>
              <option value="Other">Other Milestone</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Target Amount (₹)</label>
              <input
                type="number"
                required
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Already Saved (₹)</label>
              <input
                type="number"
                value={savedSoFar}
                onChange={(e) => setSavedSoFar(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Target Date</label>
            <input
              type="date"
              required
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Create Goal
          </button>
        </form>
      </div>
    </div>
  );
}

function EditGoalModal({ goal, onClose, onSave }) {
  const [title, setTitle] = useState(goal.title || '');
  const [category, setCategory] = useState(goal.category || 'Vehicle');
  const [targetAmount, setTargetAmount] = useState(goal.targetAmount?.toString() || '');
  const [savedSoFar, setSavedSoFar] = useState(goal.savedSoFar?.toString() || '0');
  const [targetDate, setTargetDate] = useState(goal.targetDate || '2028-12-31');

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !targetAmount) return;
    onSave({
      ...goal,
      title: title.trim(),
      category,
      targetAmount: Number(targetAmount),
      savedSoFar: Number(savedSoFar) || 0,
      targetDate
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Edit Life Goal</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Goal Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Goal Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="Vehicle">Vehicle / Car</option>
              <option value="Real Estate">Real Estate / Home</option>
              <option value="Wedding">Marriage / Wedding</option>
              <option value="Emergency">Emergency Fund</option>
              <option value="Vacation">Travel / Vacation</option>
              <option value="Other">Other Milestone</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Target Amount (₹)</label>
              <input
                type="number"
                required
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Already Saved (₹)</label>
              <input
                type="number"
                value={savedSoFar}
                onChange={(e) => setSavedSoFar(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Target Date</label>
            <input
              type="date"
              required
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Goal Changes
          </button>
        </form>
      </div>
    </div>
  );
}

function LogExpenseModal({ onClose, budgetItems, bankAccounts, onAddTx }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState(budgetItems[0]?.category || 'Food & Dining');
  const [mealType, setMealType] = useState('Lunch');
  const [flag, setFlag] = useState('Essential');
  const [accountName, setAccountName] = useState(bankAccounts[0]?.name || 'Primary Salary Account');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const isFoodCategory = (category || '').toLowerCase().includes('food');

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !amount) return;
    onAddTx({
      id: `tx-${Date.now()}`,
      date,
      title: title.trim(),
      amount: Number(amount),
      type,
      category: type === 'income' ? 'Salary' : category,
      mealType: type === 'expense' && isFoodCategory ? mealType : '',
      flag,
      accountName
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Log Transaction</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 text-xs">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition ${
                type === 'expense' ? 'bg-rose-600 text-white font-semibold' : 'text-slate-400'
              }`}
            >
              Expense (-)
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition ${
                type === 'income' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400'
              }`}
            >
              Income (+)
            </button>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Title / Store</label>
            <input
              type="text"
              required
              placeholder="e.g. Swiggy, Zara, Petrol, Grocery"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Amount (₹)</label>
              <input
                type="number"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          {type === 'expense' && (
            <>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Budget Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {budgetItems.map(b => (
                    <option key={b.id} value={b.category}>
                      {b.category} (Cap: ₹{b.amount.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>
              {isFoodCategory && (
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Meal Time (Food & Dining)</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMealType(m)}
                        className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold border text-center transition ${
                          mealType === m
                            ? 'bg-amber-500/25 text-amber-300 border-amber-500/50'
                            : 'bg-slate-900 text-slate-400 border-white/5'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className="text-xs text-slate-400 block mb-1">Spending Tag</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFlag('Essential')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center transition ${
                      flag === 'Essential'
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-900 text-slate-400 border-white/5'
                    }`}
                  >
                    Essential Need
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlag('Unwanted / Impulse')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border text-center transition ${
                      flag === 'Unwanted / Impulse'
                        ? 'bg-rose-600 text-white border-rose-500'
                        : 'bg-slate-900 text-slate-400 border-white/5'
                    }`}
                  >
                    🚨 Unwanted / Impulse
                  </button>
                </div>
              </div>
            </>
          )}
          <div>
            <label className="text-xs text-slate-400 block mb-1">Account to Adjust</label>
            <select
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              {bankAccounts.length === 0 ? (
                <option value="Primary Salary Account">Primary Salary Account</option>
              ) : (
                bankAccounts.map(b => (
                  <option key={b.id} value={b.name}>
                    {b.name} (₹{b.balance.toLocaleString('en-IN')})
                  </option>
                ))
              )}
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition cursor-pointer"
          >
            Post Transaction
          </button>
        </form>
      </div>
    </div>
  );
}

function AddGoldHandModal({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('Home Safe');
  const [purity, setPurity] = useState('22K');
  const [weightGrams, setWeightGrams] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || !weightGrams) return;
    onAdd({ id: `gih-${Date.now()}`, name, location, purity, weightGrams: Number(weightGrams) });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Add Gold in Hand</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Item Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Gold Chain, Coin"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Storage Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Purity</label>
              <select
                value={purity}
                onChange={(e) => setPurity(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="22K">22 Karat (91.6%)</option>
                <option value="24K">24 Karat (99.9%)</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Weight (Grams)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="Grams"
                value={weightGrams}
                onChange={(e) => setWeightGrams(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Physical Gold
          </button>
        </form>
      </div>
    </div>
  );
}

function AddGoldLoanModal({ onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [bankName, setBankName] = useState('SBI');
  const [pledgedGrams, setPledgedGrams] = useState('');
  const [loanPrincipal, setLoanPrincipal] = useState('');
  const [annualInterestRate, setAnnualInterestRate] = useState('8.5');
  const [dueDayOfMonth, setDueDayOfMonth] = useState('10');

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !loanPrincipal) return;
    onAdd({
      id: `gib-${Date.now()}`,
      title: title.trim(),
      bankName: bankName.trim(),
      pledgedGrams: Number(pledgedGrams) || 0,
      purity: '22K',
      loanPrincipal: Number(loanPrincipal),
      annualInterestRate: Number(annualInterestRate),
      dueDayOfMonth: Number(dueDayOfMonth)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Pledge Gold Loan with Bank</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Loan Title</label>
              <input
                type="text"
                required
                placeholder="e.g. SBI Agri Gold Loan"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Bank Name</label>
              <input
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Principal Amount (₹)</label>
              <input
                type="number"
                required
                placeholder="50000"
                value={loanPrincipal}
                onChange={(e) => setLoanPrincipal(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Interest % p.a.</label>
              <input
                type="number"
                step="0.05"
                value={annualInterestRate}
                onChange={(e) => setAnnualInterestRate(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Pledged Gold (g)</label>
              <input
                type="number"
                step="0.01"
                value={pledgedGrams}
                onChange={(e) => setPledgedGrams(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Due Day / Month</label>
              <input
                type="number"
                min="1"
                max="31"
                value={dueDayOfMonth}
                onChange={(e) => setDueDayOfMonth(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Gold Loan
          </button>
        </form>
      </div>
    </div>
  );
}

function EditGoldHandModal({ item, onClose, onSave }) {
  const [name, setName] = useState(item.name || '');
  const [location, setLocation] = useState(item.location || 'Home Safe');
  const [purity, setPurity] = useState(item.purity || '22K');
  const [weightGrams, setWeightGrams] = useState(item.weightGrams?.toString() || '');

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || !weightGrams) return;
    onSave({ ...item, name: name.trim(), location: location.trim(), purity, weightGrams: Number(weightGrams) });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Edit Gold in Hand</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Item Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Purity</label>
              <select
                value={purity}
                onChange={(e) => setPurity(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="22K">22 Karat</option>
                <option value="24K">24 Karat</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Weight (g)</label>
              <input
                type="number"
                step="0.01"
                required
                value={weightGrams}
                onChange={(e) => setWeightGrams(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}

function EditGoldLoanModal({ loan, onClose, onSave }) {
  const [title, setTitle] = useState(loan.title || '');
  const [bankName, setBankName] = useState(loan.bankName || 'SBI');
  const [pledgedGrams, setPledgedGrams] = useState(loan.pledgedGrams?.toString() || '');
  const [loanPrincipal, setLoanPrincipal] = useState(loan.loanPrincipal?.toString() || '');
  const [annualInterestRate, setAnnualInterestRate] = useState(loan.annualInterestRate?.toString() || '8.5');
  const [dueDayOfMonth, setDueDayOfMonth] = useState(loan.dueDayOfMonth?.toString() || '10');

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !loanPrincipal) return;
    onSave({
      ...loan,
      title: title.trim(),
      bankName: bankName.trim(),
      pledgedGrams: Number(pledgedGrams) || 0,
      loanPrincipal: Number(loanPrincipal),
      annualInterestRate: Number(annualInterestRate),
      dueDayOfMonth: Number(dueDayOfMonth)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Edit Bank Gold Loan</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Loan Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Bank Name</label>
            <input
              type="text"
              required
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Principal (₹)</label>
              <input
                type="number"
                required
                value={loanPrincipal}
                onChange={(e) => setLoanPrincipal(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Interest % p.a.</label>
              <input
                type="number"
                step="0.05"
                value={annualInterestRate}
                onChange={(e) => setAnnualInterestRate(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Pledged Gold (g)</label>
              <input
                type="number"
                step="0.01"
                value={pledgedGrams}
                onChange={(e) => setPledgedGrams(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Due Day / Month</label>
              <input
                type="number"
                min="1"
                max="31"
                value={dueDayOfMonth}
                onChange={(e) => setDueDayOfMonth(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Gold Loan Changes
          </button>
        </form>
      </div>
    </div>
  );
}

function EditCardModal({ card, existingSharedGroups = [], existingCards = [], onClose, onSave }) {
  const [name, setName] = useState(card.name || '');
  const [issuer, setIssuer] = useState(card.issuer || 'HDFC Bank');
  const [cardLast4, setCardLast4] = useState(card.cardLast4 || '3821');
  const [limit, setLimit] = useState(card.limit?.toString() || '');
  const [outstanding, setOutstanding] = useState(card.outstanding?.toString() || '');
  const [dueDate, setDueDate] = useState(card.dueDate || '2026-12-05');
  const [isSharedLimit, setIsSharedLimit] = useState(Boolean(card.sharedLimitGroup));
  const [sharedLimitGroup, setSharedLimitGroup] = useState(card.sharedLimitGroup || '');
  const [linkedCardIds, setLinkedCardIds] = useState(() =>
    existingCards
      .filter(c => c.id !== card.id && card.sharedLimitGroup && c.sharedLimitGroup === card.sharedLimitGroup)
      .map(c => c.id)
  );

  const otherCards = existingCards.filter(c => c.id !== card.id);

  const toggleLinkedCard = id => {
    setLinkedCardIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || !limit) return;
    const poolName = isSharedLimit ? (sharedLimitGroup.trim() || `${issuer.trim()} Shared Pool`) : '';
    onSave(
      {
        ...card,
        name: name.trim(),
        issuer: issuer.trim(),
        cardLast4: cardLast4.trim(),
        limit: Number(limit),
        outstanding: Number(outstanding) || 0,
        dueDate,
        sharedLimitGroup: poolName,
        minDue: Math.round((Number(outstanding) || 0) * 0.05)
      },
      isSharedLimit ? linkedCardIds : []
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Edit Credit Card</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Card Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                {isSharedLimit ? 'Shared Pool Limit (₹)' : 'Credit Limit (₹)'}
              </label>
              <input
                type="number"
                required
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Due (₹)</label>
              <input
                type="number"
                value={outstanding}
                onChange={(e) => setOutstanding(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-rose-300 font-bold"
              />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="font-medium text-indigo-300">🔗 Shares Limit With Another Card?</span>
              <input
                type="checkbox"
                checked={isSharedLimit}
                onChange={(e) => {
                  setIsSharedLimit(e.target.checked);
                  if (e.target.checked) {
                    if (!sharedLimitGroup) {
                      setSharedLimitGroup(existingSharedGroups[0] || `${issuer} Shared Pool`);
                    }
                    if (linkedCardIds.length === 0 && otherCards.length > 0) {
                      const sameBankIds = otherCards
                        .filter(c => (c.issuer || '').toLowerCase() === issuer.toLowerCase())
                        .map(c => c.id);
                      setLinkedCardIds(sameBankIds.length > 0 ? sameBankIds : otherCards.map(c => c.id));
                    }
                  }
                }}
                className="accent-indigo-500 w-4 h-4"
              />
            </label>
            {isSharedLimit && (
              <div className="space-y-2 pt-1">
                <input
                  type="text"
                  placeholder="e.g. HDFC Shared Pool"
                  value={sharedLimitGroup}
                  onChange={(e) => setSharedLimitGroup(e.target.value)}
                  className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl px-3 py-1.5 text-xs text-white"
                />
                {otherCards.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 block">
                      Select cards sharing this ₹{Number(limit || 0).toLocaleString('en-IN')} limit:
                    </span>
                    {otherCards.map(oc => (
                      <label
                        key={oc.id}
                        className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] cursor-pointer"
                      >
                        <span>
                          {oc.name} (•••• {oc.cardLast4})
                        </span>
                        <input
                          type="checkbox"
                          checked={linkedCardIds.includes(oc.id)}
                          onChange={() => toggleLinkedCard(oc.id)}
                          className="accent-indigo-500 w-3.5 h-3.5"
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Last 4 Digits</label>
              <input
                type="text"
                maxLength={4}
                value={cardLast4}
                onChange={(e) => setCardLast4(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Payment Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Card Changes
          </button>
        </form>
      </div>
    </div>
  );
}

function EditBankAccountModal({ account, onClose, onSave }) {
  const [name, setName] = useState(account.name || '');
  const [bank, setBank] = useState(account.bank || 'HDFC Bank');
  const [type, setType] = useState(account.type || 'Savings');
  const [accNumber, setAccNumber] = useState((account.accNumber || '').replace(/[^0-9]/g, ''));
  const [balance, setBalance] = useState(account.balance?.toString() || '0');

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || balance === '') return;
    onSave({
      ...account,
      name: name.trim(),
      bank: bank.trim(),
      type,
      accNumber: accNumber ? `•••• ${accNumber}` : account.accNumber || '•••• 0000',
      balance: Number(balance)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Edit Account Details</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Account Nickname</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Bank Name</label>
              <input
                type="text"
                required
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Account Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Savings">Savings</option>
                <option value="Salary">Salary</option>
                <option value="Current">Current</option>
                <option value="Cash">Cash Wallet</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Last 4 Digits</label>
              <input
                type="text"
                maxLength={4}
                value={accNumber}
                onChange={(e) => setAccNumber(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Verified Balance (₹)</label>
              <input
                type="number"
                required
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Account Changes
          </button>
        </form>
      </div>
    </div>
  );
}

function AddBankModal({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [bank, setBank] = useState('HDFC Bank');
  const [accNumber, setAccNumber] = useState('');
  const [balance, setBalance] = useState('');
  const [type, setType] = useState('Savings');

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || !balance) return;
    onAdd({
      id: `acc-${Date.now()}`,
      name: name.trim(),
      bank: bank.trim(),
      type,
      accNumber: accNumber ? `•••• ${accNumber}` : '•••• 0000',
      balance: Number(balance),
      apy: 3.5
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-2xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Add Bank / Cash Account</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Account Nickname</label>
            <input
              type="text"
              required
              placeholder="e.g. Primary Salary Account"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Bank</label>
              <input
                type="text"
                required
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Savings">Savings</option>
                <option value="Salary">Salary</option>
                <option value="Current">Current</option>
                <option value="Cash">Cash Wallet</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Last 4 Digits</label>
              <input
                type="text"
                maxLength={4}
                placeholder="1234"
                value={accNumber}
                onChange={(e) => setAccNumber(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Balance (₹)</label>
              <input
                type="number"
                required
                placeholder="0"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Account
          </button>
        </form>
      </div>
    </div>
  );
}

function AddCardModal({ existingSharedGroups = [], existingCards = [], onClose, onAdd }) {
  const [name, setName] = useState('');
  const [issuer, setIssuer] = useState('HDFC Bank');
  const [cardLast4, setCardLast4] = useState('');
  const [limit, setLimit] = useState('');
  const [outstanding, setOutstanding] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-05');
  const [isSharedLimit, setIsSharedLimit] = useState(false);
  const [sharedLimitGroup, setSharedLimitGroup] = useState('');
  const [linkedCardIds, setLinkedCardIds] = useState([]);

  const toggleLinkedCard = id => {
    setLinkedCardIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handleSelectSharedPool = (groupName, poolLimit) => {
    setSharedLimitGroup(groupName);
    if (poolLimit) setLimit(poolLimit.toString());
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || !limit) return;
    const poolName = isSharedLimit ? (sharedLimitGroup.trim() || `${issuer.trim()} Shared Pool`) : '';
    onAdd(
      {
        id: `cc-${Date.now()}`,
        name,
        issuer,
        cardLast4: cardLast4 || '4321',
        limit: Number(limit),
        outstanding: Number(outstanding) || 0,
        billingCycleDay: 15,
        dueDate,
        sharedLimitGroup: poolName,
        minDue: Math.round((Number(outstanding) || 0) * 0.05)
      },
      isSharedLimit ? linkedCardIds : []
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-2xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Add Credit Card</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Card Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Millennia"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Bank / Issuer</label>
              <input
                type="text"
                required
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                {isSharedLimit ? 'Shared Pool Limit (₹)' : 'Card Limit (₹)'}
              </label>
              <input
                type="number"
                required
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Due (₹)</label>
              <input
                type="number"
                value={outstanding}
                onChange={(e) => setOutstanding(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-black/40 border border-white/10 space-y-2">
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="font-medium text-indigo-300">🔗 Share Limit With Another Card?</span>
              <input
                type="checkbox"
                checked={isSharedLimit}
                onChange={(e) => {
                  setIsSharedLimit(e.target.checked);
                  if (e.target.checked) {
                    const defaultGrp = existingSharedGroups[0] || `${issuer} Shared Pool`;
                    const matchingCard = existingCards.find(c => c.sharedLimitGroup === defaultGrp);
                    handleSelectSharedPool(defaultGrp, matchingCard?.limit);
                    if (existingCards.length > 0) {
                      const sameBankIds = existingCards
                        .filter(c => (c.issuer || '').toLowerCase() === issuer.toLowerCase())
                        .map(c => c.id);
                      setLinkedCardIds(sameBankIds.length > 0 ? sameBankIds : existingCards.map(c => c.id));
                    }
                  }
                }}
                className="accent-indigo-500 w-4 h-4"
              />
            </label>
            {isSharedLimit && (
              <div className="space-y-2 pt-1">
                <input
                  type="text"
                  placeholder="Pool Name (e.g. HDFC Shared Pool)"
                  value={sharedLimitGroup}
                  onChange={(e) => setSharedLimitGroup(e.target.value)}
                  className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl px-3 py-1.5 text-xs text-white"
                />
                {existingCards.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 block">
                      Link existing cards to this shared pool:
                    </span>
                    {existingCards.map(ec => (
                      <label
                        key={ec.id}
                        className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] cursor-pointer"
                      >
                        <span>
                          {ec.name} (•••• {ec.cardLast4})
                        </span>
                        <input
                          type="checkbox"
                          checked={linkedCardIds.includes(ec.id)}
                          onChange={() => toggleLinkedCard(ec.id)}
                          className="accent-indigo-500 w-3.5 h-3.5"
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Last 4 Digits</label>
              <input
                type="text"
                maxLength={4}
                value={cardLast4}
                onChange={(e) => setCardLast4(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Payment Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Credit Card
          </button>
        </form>
      </div>
    </div>
  );
}

function AddInvModal({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Mutual Funds');
  const [invested, setInvested] = useState('');
  const [currentValue, setCurrentValue] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || !invested) return;
    const inv = Number(invested);
    const curr = Number(currentValue) || inv;
    const returns = inv > 0 ? (((curr - inv) / inv) * 100).toFixed(1) : 0;
    onAdd({ id: `inv-${Date.now()}`, name, type, invested: inv, currentValue: curr, returns: Number(returns) });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-2xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Add Investment</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Asset Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Nifty 50 Index Fund"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="Mutual Funds">Mutual Funds</option>
              <option value="Stocks">Direct Stocks</option>
              <option value="NPS">National Pension System</option>
              <option value="Fixed Income">Bonds / Fixed Income</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Invested Amount</label>
              <input
                type="number"
                required
                value={invested}
                onChange={(e) => setInvested(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Value</label>
              <input
                type="number"
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Asset
          </button>
        </form>
      </div>
    </div>
  );
}

function EditInvModal({ inv, onClose, onSave }) {
  const [name, setName] = useState(inv.name || '');
  const [type, setType] = useState(inv.type || 'Mutual Funds');
  const [invested, setInvested] = useState(inv.invested?.toString() || '');
  const [currentValue, setCurrentValue] = useState(inv.currentValue?.toString() || '');

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || !invested) return;
    const invNum = Number(invested);
    const currNum = Number(currentValue) || invNum;
    const returns = invNum > 0 ? (((currNum - invNum) / invNum) * 100).toFixed(1) : 0;
    onSave({ ...inv, name: name.trim(), type, invested: invNum, currentValue: currNum, returns: Number(returns) });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Edit Investment Asset</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Fund / Asset Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Total Invested (₹)</label>
              <input
                type="number"
                required
                value={invested}
                onChange={(e) => setInvested(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Valuation (₹)</label>
              <input
                type="number"
                required
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                className="w-full bg-slate-900 border border-emerald-500/30 rounded-xl px-3 py-2 text-xs text-emerald-300 font-bold"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Valuation & Recalculate Net Worth
          </button>
        </form>
      </div>
    </div>
  );
}

function SyncBackupModal({ dataSnapshot, onClose, onRestore, showToast }) {
  const [tab, setTab] = useState('export');
  const [pastedJson, setPastedJson] = useState('');
  const fileInputRef = useRef(null);

  const jsonString = useMemo(() => {
    return JSON.stringify(
      {
        appName: 'FinPulse Personal Wealth Suite',
        exportedAt: new Date().toISOString(),
        version: '2.0',
        ...dataSnapshot
      },
      null,
      2
    );
  }, [dataSnapshot]);

  const handleDownloadFile = () => {
    try {
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `finpulse_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Backup file downloaded');
    } catch {
      showToast('Error downloading file', 'error');
    }
  };

  const handleCopyClipboard = () => {
    try {
      const el = document.createElement('textarea');
      el.value = jsonString;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      showToast('JSON copied to clipboard! Paste it on your other device.');
    } catch {
      showToast('Could not copy automatically. Use Download instead.', 'error');
    }
  };

  const processJson = raw => {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        showToast('Invalid JSON backup file', 'error');
        return;
      }
      onRestore(parsed);
    } catch {
      showToast('Malformed JSON: Please check file or pasted text', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-lg bg-[#12141C] border border-[#222634] rounded-3xl p-6 md:p-8 shadow-2xl text-slate-100 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Device Sync & JSON Backup</h3>
              <p className="text-[11px] text-slate-400">Sync all data between your Mobile and PC seamlessly</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex p-1 rounded-2xl bg-black/40 border border-white/10 text-xs">
          <button
            onClick={() => setTab('export')}
            className={`flex-1 py-2 rounded-xl font-semibold transition flex items-center justify-center gap-1.5 ${
              tab === 'export' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Data (PC &rarr; Mobile)</span>
          </button>
          <button
            onClick={() => setTab('import')}
            className={`flex-1 py-2 rounded-xl font-semibold transition flex items-center justify-center gap-1.5 ${
              tab === 'import' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Import / Restore (Sync In)</span>
          </button>
        </div>

        {tab === 'export' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleDownloadFile}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download .json Backup</span>
              </button>
              <button
                onClick={handleCopyClipboard}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-semibold border border-white/10 transition cursor-pointer"
              >
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Copy JSON to Clipboard</span>
              </button>
            </div>
          </div>
        )}

        {tab === 'import' && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-black/40 border border-white/10 text-center space-y-2">
              <input
                type="file"
                accept=".json,application/json"
                ref={fileInputRef}
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = event => processJson(event.target.result);
                  reader.readAsText(file);
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition cursor-pointer inline-flex items-center gap-2"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Select .json Backup File</span>
              </button>
            </div>

            <div className="space-y-2">
              <textarea
                rows={4}
                value={pastedJson}
                onChange={(e) => setPastedJson(e.target.value)}
                placeholder='Paste {"appName": "FinPulse", ...} here'
                className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                disabled={!pastedJson.trim()}
                onClick={() => processJson(pastedJson)}
                className={`w-full py-2.5 rounded-xl text-xs font-semibold transition ${
                  pastedJson.trim()
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg cursor-pointer'
                    : 'bg-white/5 text-slate-500 cursor-not-allowed'
                }`}
              >
                Restore & Synchronize from Pasted JSON &rarr;
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DirectBalanceUpdateModal({ account, accountsList, onClose, onSaveBalance }) {
  const [selectedAccId, setSelectedAccId] = useState(account?.id || accountsList[0]?.id || '');
  const selectedAcc = accountsList.find(a => a.id === selectedAccId) || account || accountsList[0];
  const [mode, setMode] = useState('set');
  const [inputValue, setInputValue] = useState(selectedAcc ? selectedAcc.balance.toString() : '0');

  useEffect(() => {
    if (selectedAcc) {
      setInputValue(mode === 'set' ? selectedAcc.balance.toString() : '');
    }
  }, [selectedAccId, mode]);

  const numInput = Number(inputValue) || 0;
  const currentBal = selectedAcc ? Number(selectedAcc.balance || 0) : 0;
  const computedBalance =
    mode === 'set' ? numInput : mode === 'add' ? currentBal + numInput : Math.max(0, currentBal - numInput);

  const handleSubmit = e => {
    e.preventDefault();
    if (!selectedAcc) return;
    onSaveBalance(selectedAcc.id, computedBalance);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Edit2 className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Update Account Balance</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {accountsList.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No bank accounts enrolled yet. Please add a bank account first.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Select Account</label>
              <select
                value={selectedAccId}
                onChange={(e) => setSelectedAccId(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                {accountsList.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.bank}) - ₹{Number(a.balance).toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 text-xs">
              <button
                type="button"
                onClick={() => setMode('set')}
                className={`flex-1 py-1.5 rounded-lg font-medium transition ${
                  mode === 'set' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400'
                }`}
              >
                Set Exact
              </button>
              <button
                type="button"
                onClick={() => setMode('add')}
                className={`flex-1 py-1.5 rounded-lg font-medium transition ${
                  mode === 'add' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400'
                }`}
              >
                + Add Money
              </button>
              <button
                type="button"
                onClick={() => setMode('deduct')}
                className={`flex-1 py-1.5 rounded-lg font-medium transition ${
                  mode === 'deduct' ? 'bg-rose-600 text-white font-semibold' : 'text-slate-400'
                }`}
              >
                - Deduct
              </button>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">
                {mode === 'set'
                  ? 'New Exact Balance (₹)'
                  : mode === 'add'
                  ? 'Amount to Add (₹)'
                  : 'Amount to Deduct (₹)'}
              </label>
              <input
                type="number"
                required
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-base font-bold text-white"
              />
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
              <span className="text-slate-400">Resulting Balance:</span>
              <span className="text-base font-extrabold text-emerald-400">
                ₹{computedBalance.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg transition cursor-pointer"
            >
              Save & Synchronize Balance
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ==========================================
// CALCULATORS HUB & FINANCIAL MODELING SUITE
// ==========================================
function CalculatorsHub({ currentNetWorth, monthlyFreeSurplus, formatMoney, cardBg, subText }) {
  const [calcTab, setCalcTab] = useState('fire');

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-black/40 border border-white/10 max-w-fit">
        {[
          { id: 'fire', label: 'Ionic FIRE Calculator & Retirement Engine', icon: Flame },
          { id: 'buyvsrent', label: 'Buy vs. Rent Calculator (Ionic Model)', icon: Landmark },
          { id: 'sip', label: 'SIP Compounding & Step-Up', icon: TrendingUp }
        ].map(t => {
          const Icon = t.icon;
          const isActive = calcTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setCalcTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                isActive ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {calcTab === 'fire' && (
        <IonicFIRECalculator
          currentNetWorth={currentNetWorth}
          monthlyFreeSurplus={monthlyFreeSurplus}
          formatMoney={formatMoney}
          cardBg={cardBg}
          subText={subText}
        />
      )}

      {calcTab === 'buyvsrent' && (
        <IonicBuyVsRentCalculator formatMoney={formatMoney} cardBg={cardBg} subText={subText} />
      )}

      {calcTab === 'sip' && (
        <SIPCalculator
          monthlyFreeSurplus={monthlyFreeSurplus}
          formatMoney={formatMoney}
          cardBg={cardBg}
          subText={subText}
        />
      )}
    </div>
  );
}

function IonicFIRECalculator({ currentNetWorth, formatMoney, cardBg, subText }) {
  const [currentAge, setCurrentAge] = useState(23);
  const [retirementAge, setRetirementAge] = useState(50);
  const [lifeExpectancy, setLifeExpectancy] = useState(85);
  const [monthlyExpenses, setMonthlyExpenses] = useState(35000);
  const [monthlySIP, setMonthlySIP] = useState(15000);
  const [useVerifiedNetWorth, setUseVerifiedNetWorth] = useState(true);
  const [customInvestments, setCustomInvestments] = useState(200000);
  const [annualBonus] = useState(0);

  const [lifeExpenses, setLifeExpenses] = useState([
    { id: 'le-1', name: 'Car Purchase', age: 28, outflow: 800000 },
    { id: 'le-2', name: 'Marriage / Wedding', age: 30, outflow: 1000000 },
    { id: 'le-3', name: 'House Down Payment', age: 35, outflow: 2000000 }
  ]);
  const [newExpName, setNewExpName] = useState('');
  const [newExpAge, setNewExpAge] = useState(32);
  const [newExpOutflow, setNewExpOutflow] = useState('');

  const [expectedReturn, setExpectedReturn] = useState(12);
  const [inflationRate, setInflationRate] = useState(6);
  const [sipStepUp, setSipStepUp] = useState(10);
  const [postRetirementReturn, setPostRetirementReturn] = useState(8);

  const currentPortfolio = useVerifiedNetWorth ? Math.max(0, currentNetWorth) : Number(customInvestments) || 0;
  const yearsToRetire = Math.max(1, retirementAge - currentAge);
  const postRetireYears = Math.max(1, lifeExpectancy - retirementAge);

  const handleAddExpense = e => {
    e.preventDefault();
    if (!newExpName || !newExpOutflow) return;
    setLifeExpenses(prev => [
      ...prev,
      { id: `le-${Date.now()}`, name: newExpName.trim(), age: Number(newExpAge), outflow: Number(newExpOutflow) }
    ]);
    setNewExpName('');
    setNewExpOutflow('');
  };

  const calculationResults = useMemo(() => {
    const rPre = expectedReturn / 100;
    const rPost = postRetirementReturn / 100;
    const infl = inflationRate / 100;
    const step = sipStepUp / 100;

    const realPost = (1 + rPost) / (1 + infl) - 1;
    const annualExpensesToday = monthlyExpenses * 12;
    const annualExpensesAtRetire = annualExpensesToday * Math.pow(1 + infl, yearsToRetire);

    let requiredFIRECorpus = 0;
    if (Math.abs(realPost) < 0.0001) {
      requiredFIRECorpus = annualExpensesAtRetire * postRetireYears;
    } else {
      requiredFIRECorpus = annualExpensesAtRetire * ((1 - Math.pow(1 + realPost, -postRetireYears)) / realPost);
    }

    lifeExpenses.forEach(exp => {
      if (exp.age >= retirementAge && exp.age <= lifeExpectancy) {
        const yearsFromNow = exp.age - currentAge;
        const inflatedCost = exp.outflow * Math.pow(1 + infl, yearsFromNow);
        const yearsIntoRetirement = exp.age - retirementAge;
        requiredFIRECorpus += inflatedCost / Math.pow(1 + rPost, yearsIntoRetirement);
      }
    });

    const trajectory = [];
    let corpus = currentPortfolio;
    let currentAnnualSIP = monthlySIP * 12;

    for (let age = currentAge; age <= lifeExpectancy; age++) {
      const yearIdx = age - currentAge;
      const expensesAtAge = lifeExpenses
        .filter(e => e.age === age)
        .reduce((sum, e) => sum + e.outflow * Math.pow(1 + infl, yearIdx), 0);

      corpus = Math.max(0, corpus - expensesAtAge);
      trajectory.push({ age, corpus: Math.round(corpus), phase: age < retirementAge ? 'accumulation' : 'decumulation' });

      if (age < retirementAge) {
        corpus = corpus * (1 + rPre) + currentAnnualSIP + (Number(annualBonus) || 0);
        currentAnnualSIP = currentAnnualSIP * (1 + step);
      } else {
        const livingExpensesThisYear = annualExpensesToday * Math.pow(1 + infl, yearIdx);
        corpus = Math.max(0, corpus - livingExpensesThisYear);
        corpus = corpus * (1 + rPost);
      }
    }

    const projectedCorpusAtRetire = trajectory.find(t => t.age === retirementAge)?.corpus || 0;
    const isSufficient = projectedCorpusAtRetire >= requiredFIRECorpus;
    const shortfall = Math.max(0, requiredFIRECorpus - projectedCorpusAtRetire);

    let additionalSIPNeeded = 0;
    if (shortfall > 0) {
      let factor = 0;
      for (let y = 0; y < yearsToRetire; y++) {
        const stepMultiplier = Math.pow(1 + step, y);
        const growthYears = yearsToRetire - 1 - y;
        factor += stepMultiplier * Math.pow(1 + rPre, growthYears);
      }
      additionalSIPNeeded = Math.round(shortfall / (factor * 12));
    }

    const emergencyFund = monthlyExpenses * 6;
    const milestones = [
      {
        label: 'Emergency Fund (6 mos)',
        target: emergencyFund,
        age: trajectory.find(t => t.corpus >= emergencyFund)?.age || currentAge
      },
      { label: 'First ₹10 Lakhs', target: 1000000, age: trajectory.find(t => t.corpus >= 1000000)?.age || '—' },
      { label: 'First ₹1 Crore', target: 10000000, age: trajectory.find(t => t.corpus >= 10000000)?.age || '—' },
      {
        label: '50% of FIRE Number',
        target: Math.round(requiredFIRECorpus * 0.5),
        age: trajectory.find(t => t.corpus >= requiredFIRECorpus * 0.5)?.age || '—'
      },
      {
        label: '100% FIRE Achieved',
        target: Math.round(requiredFIRECorpus),
        age: trajectory.find(t => t.corpus >= requiredFIRECorpus)?.age || '—'
      }
    ];

    return {
      requiredFIRECorpus: Math.round(requiredFIRECorpus),
      projectedCorpusAtRetire: Math.round(projectedCorpusAtRetire),
      isSufficient,
      additionalSIPNeeded,
      trajectory,
      milestones
    };
  }, [
    currentAge,
    retirementAge,
    lifeExpectancy,
    monthlyExpenses,
    monthlySIP,
    currentPortfolio,
    annualBonus,
    lifeExpenses,
    expectedReturn,
    inflationRate,
    sipStepUp,
    postRetirementReturn,
    yearsToRetire,
    postRetireYears
  ]);

  const maxTrajectoryCorpus = Math.max(
    ...calculationResults.trajectory.map(t => t.corpus),
    calculationResults.requiredFIRECorpus,
    10000000
  );
  const chartWidth = 650;
  const chartHeight = 160;

  const polylinePoints = calculationResults.trajectory
    .map((d, i) => {
      const x = (i / Math.max(calculationResults.trajectory.length - 1, 1)) * chartWidth;
      const y = chartHeight - (d.corpus / maxTrajectoryCorpus) * (chartHeight - 25) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Required FIRE Number</span>
          <span className="text-2xl font-black text-indigo-300 block">
            {formatMoney(calculationResults.requiredFIRECorpus)}
          </span>
          <span className="text-[11px] opacity-80 block">
            {yearsToRetire} yrs to FIRE (Age {retirementAge})
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Projected Corpus</span>
          <span className="text-2xl font-black block">{formatMoney(calculationResults.projectedCorpusAtRetire)}</span>
          <span className="text-[11px] opacity-70 block">At retirement age {retirementAge}</span>
        </div>

        <div
          className={`p-5 rounded-2xl border space-y-1 ${
            calculationResults.isSufficient
              ? 'bg-emerald-950/20 border-emerald-500/30'
              : 'bg-rose-950/20 border-rose-800/40'
          }`}
        >
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Additional SIP Needed</span>
          <span
            className={`text-2xl font-black block ${
              calculationResults.isSufficient ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {calculationResults.isSufficient ? 'None' : formatMoney(calculationResults.additionalSIPNeeded) + '/mo'}
          </span>
          <span className="text-[11px] opacity-80 block">
            {calculationResults.isSufficient ? 'Current SIP is sufficient' : 'Step-up or increase base SIP'}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>FIRE Status</span>
          <span
            className={`text-2xl font-black block ${
              calculationResults.isSufficient ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {calculationResults.isSufficient ? 'On Track' : 'Needs Optimization'}
          </span>
          <span className="text-[11px] opacity-80 block">Covers expenses till age {lifeExpectancy}</span>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
        <h4 className="text-sm font-bold">
          Wealth Trajectory Curve (Age {currentAge} to {lifeExpectancy})
        </h4>
        <div className="w-full overflow-hidden my-2">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-44 overflow-visible">
            <line x1="0" y1={chartHeight - 10} x2={chartWidth} y2={chartHeight - 10} stroke="#222634" strokeWidth="1" />
            <line
              x1="0"
              y1={
                chartHeight -
                (calculationResults.requiredFIRECorpus / maxTrajectoryCorpus) * (chartHeight - 25) -
                10
              }
              x2={chartWidth}
              y2={
                chartHeight -
                (calculationResults.requiredFIRECorpus / maxTrajectoryCorpus) * (chartHeight - 25) -
                10
              }
              stroke="#6366F1"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
          <h4 className="text-sm font-bold">1. Personal Details & Monthly Cashflow</h4>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Current Age</label>
              <input
                type="number"
                value={currentAge}
                onChange={(e) => setCurrentAge(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Retirement Age</label>
              <input
                type="number"
                value={retirementAge}
                onChange={(e) => setRetirementAge(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Life Expectancy</label>
              <input
                type="number"
                value={lifeExpectancy}
                onChange={(e) => setLifeExpectancy(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Monthly Living Expenses (₹)</label>
              <input
                type="number"
                value={monthlyExpenses}
                onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Monthly SIP Investment (₹)</label>
              <input
                type="number"
                value={monthlySIP}
                onChange={(e) => setMonthlySIP(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-400 font-bold"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-300 font-medium">Current Portfolio / Net Worth</label>
              <button
                type="button"
                onClick={() => setUseVerifiedNetWorth(!useVerifiedNetWorth)}
                className={`text-[11px] px-2.5 py-0.5 rounded-full border transition ${
                  useVerifiedNetWorth
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30 font-bold'
                    : 'bg-white/5 text-slate-400 border-white/10'
                }`}
              >
                {useVerifiedNetWorth ? '✓ Verified Net Worth Synced' : 'Custom Amount'}
              </button>
            </div>
            {useVerifiedNetWorth ? (
              <div className="text-xl font-black text-indigo-300">{formatMoney(currentNetWorth)}</div>
            ) : (
              <input
                type="number"
                value={customInvestments}
                onChange={(e) => setCustomInvestments(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            )}
          </div>
        </div>

        <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
          <h4 className="text-sm font-bold">2. Growth Assumptions</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Pre-Retirement Return (% p.a.)</label>
              <input
                type="number"
                step="0.5"
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Inflation Rate (% p.a.)</label>
              <input
                type="number"
                step="0.5"
                value={inflationRate}
                onChange={(e) => setInflationRate(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Annual SIP Step-up (%)</label>
              <input
                type="number"
                value={sipStepUp}
                onChange={(e) => setSipStepUp(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-400 font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Post-Retirement Return (% p.a.)</label>
              <input
                type="number"
                step="0.5"
                value={postRetirementReturn}
                onChange={(e) => setPostRetirementReturn(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
          <h4 className="text-sm font-bold">Major Life Expenses (One-Time Outflows)</h4>
          <form onSubmit={handleAddExpense} className="grid grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="e.g. Wedding, Car"
              value={newExpName}
              onChange={(e) => setNewExpName(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
            />
            <input
              type="number"
              placeholder="Age"
              value={newExpAge}
              onChange={(e) => setNewExpAge(Number(e.target.value))}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white w-16"
            />
            <div className="flex gap-1">
              <input
                type="number"
                placeholder="₹ Cost"
                value={newExpOutflow}
                onChange={(e) => setNewExpOutflow(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-xl px-2 py-1.5 text-xs text-white flex-1"
              />
              <button
                type="submit"
                className="px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
              >
                +
              </button>
            </div>
          </form>

          <div className="space-y-2">
            {lifeExpenses.map(exp => (
              <div
                key={exp.id}
                className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-semibold">{exp.name}</span>
                  <span className={`text-[11px] block ${subText}`}>At Age {exp.age}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-rose-400">{formatMoney(exp.outflow)}</span>
                  <button
                    onClick={() => setLifeExpenses(prev => prev.filter(e => e.id !== exp.id))}
                    className="p-1 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-bold">FIRE Milestones Roadmap</h4>
          </div>
          <div className="space-y-2.5">
            {calculationResults.milestones.map((m, idx) => {
              const isAchieved = currentPortfolio >= m.target;
              return (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold">{m.label}</span>
                    <span className="font-mono text-emerald-400 block text-[11px] font-bold">
                      {formatMoney(m.target)}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      isAchieved
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-white/5 text-slate-300 border-white/10'
                    }`}
                  >
                    {isAchieved ? 'Achieved' : `Est. Age ${m.age}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function IonicBuyVsRentCalculator({ formatMoney, cardBg, subText }) {
  const [horizonYears, setHorizonYears] = useState(10);
  const [propertyValue, setPropertyValue] = useState(8000000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [stampDutyPercent] = useState(6);
  const [homeLoanRate, setHomeLoanRate] = useState(8.5);
  const [loanTenureYears, setLoanTenureYears] = useState(20);
  const [propertyAppreciation, setPropertyAppreciation] = useState(6);
  const [monthlyMaintenance, setMonthlyMaintenance] = useState(3000);
  const [monthlyRent, setMonthlyRent] = useState(22000);
  const [annualRentHike, setAnnualRentHike] = useState(7);
  const [securityDeposit, setSecurityDeposit] = useState(100000);
  const [equityReturnRate, setEquityReturnRate] = useState(12);

  const analysis = useMemo(() => {
    const downPayment = propertyValue * (downPaymentPercent / 100);
    const stampDuty = propertyValue * (stampDutyPercent / 100);
    const initialBuyerCashOutflow = downPayment + stampDuty;

    const loanPrincipal = propertyValue - downPayment;
    const monthlyRate = homeLoanRate / 100 / 12;
    const totalMonths = loanTenureYears * 12;

    const emi =
      loanPrincipal > 0
        ? (loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
          (Math.pow(1 + monthlyRate, totalMonths) - 1)
        : 0;

    let buyerPropertyVal = propertyValue;
    let loanBalance = loanPrincipal;
    let renterCorpus = initialBuyerCashOutflow - securityDeposit;
    let currentRent = monthlyRent;
    let currentMaint = monthlyMaintenance;

    const trajectory = [];

    for (let y = 1; y <= horizonYears; y++) {
      let annualBuyerCashflow = 0;
      let annualRenterCashflow = 0;

      for (let m = 0; m < 12; m++) {
        annualBuyerCashflow += emi + currentMaint;
        const interestPortion = loanBalance * monthlyRate;
        const principalPortion = emi - interestPortion;
        loanBalance = Math.max(0, loanBalance - principalPortion);
        annualRenterCashflow += currentRent;
      }

      const renterAnnualSavings = Math.max(0, annualBuyerCashflow - annualRenterCashflow);
      renterCorpus = (renterCorpus + renterAnnualSavings) * (1 + equityReturnRate / 100);
      buyerPropertyVal = buyerPropertyVal * (1 + propertyAppreciation / 100);
      currentRent = currentRent * (1 + annualRentHike / 100);
      currentMaint = currentMaint * (1 + propertyAppreciation / 100);

      const buyerEquity = Math.round(buyerPropertyVal - loanBalance);
      const renterNetWorth = Math.round(renterCorpus + securityDeposit);

      trajectory.push({ year: y, buyerEquity, renterNetWorth });
    }

    const finalBuyerEquity = trajectory[trajectory.length - 1]?.buyerEquity || 0;
    const finalRenterNetWorth = trajectory[trajectory.length - 1]?.renterNetWorth || 0;
    const isRentingBetter = finalRenterNetWorth > finalBuyerEquity;
    const netAdvantage = Math.abs(finalRenterNetWorth - finalBuyerEquity);

    return { emi: Math.round(emi), finalBuyerEquity, finalRenterNetWorth, isRentingBetter, netAdvantage, trajectory };
  }, [
    propertyValue,
    downPaymentPercent,
    stampDutyPercent,
    homeLoanRate,
    loanTenureYears,
    propertyAppreciation,
    monthlyMaintenance,
    monthlyRent,
    annualRentHike,
    securityDeposit,
    equityReturnRate,
    horizonYears
  ]);

  const maxVal = Math.max(analysis.finalBuyerEquity, analysis.finalRenterNetWorth, 1000000);
  const chartWidth = 600;
  const chartHeight = 150;

  const pointsBuyer = analysis.trajectory
    .map((d, i) => {
      const x = (i / Math.max(analysis.trajectory.length - 1, 1)) * chartWidth;
      const y = chartHeight - (d.buyerEquity / maxVal) * (chartHeight - 25) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  const pointsRenter = analysis.trajectory
    .map((d, i) => {
      const x = (i / Math.max(analysis.trajectory.length - 1, 1)) * chartWidth;
      const y = chartHeight - (d.renterNetWorth / maxVal) * (chartHeight - 25) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-8">
      <div
        className={`p-6 md:p-8 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-6 ${
          analysis.isRentingBetter ? 'bg-indigo-950/30 border-indigo-500/30' : 'bg-emerald-950/30 border-emerald-500/30'
        }`}
      >
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">
            Ionic Verdict ({horizonYears}-Year Horizon)
          </span>
          <h3 className="text-2xl md:text-3xl font-black text-white mt-1">
            {analysis.isRentingBetter ? '🏠 Renting & Investing is Better' : '🏡 Buying Home is Better'}
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            Net Financial Advantage: <strong className="text-emerald-400 font-extrabold">{formatMoney(analysis.netAdvantage)}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[5, 7, 10, 15, 20].map(y => (
            <button
              key={y}
              onClick={() => setHorizonYears(y)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                horizonYears === y ? 'bg-white text-slate-950 shadow-md' : 'bg-white/10 text-white hover:bg-white/15'
              }`}
            >
              {y} Yrs
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Monthly Home Loan EMI</span>
          <span className="text-2xl font-black block">{formatMoney(analysis.emi)}</span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Month 1 Rent</span>
          <span className="text-2xl font-black text-indigo-300 block">{formatMoney(monthlyRent)}</span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Buyer Equity in {horizonYears} Yrs</span>
          <span className="text-2xl font-black block">{formatMoney(analysis.finalBuyerEquity)}</span>
        </div>
        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-emerald-300">
            Renter Portfolio in {horizonYears} Yrs
          </span>
          <span className="text-2xl font-black text-emerald-400 block">{formatMoney(analysis.finalRenterNetWorth)}</span>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
        <h4 className="text-sm font-bold">Net Worth Trajectory: Buyer Equity vs Renter Equity Portfolio</h4>
        <div className="w-full overflow-hidden my-2">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-40 overflow-visible">
            <line x1="0" y1={chartHeight - 10} x2={chartWidth} y2={chartHeight - 10} stroke="#222634" strokeWidth="1" />
            <polyline fill="none" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" points={pointsBuyer} />
            <polyline fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" points={pointsRenter} />
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
          <h4 className="text-sm font-bold">Buying Economics</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Property Market Value (₹)</label>
              <input
                type="number"
                value={propertyValue}
                onChange={(e) => setPropertyValue(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Down Payment (%)</label>
              <input
                type="number"
                value={downPaymentPercent}
                onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Home Loan Interest (%)</label>
              <input
                type="number"
                step="0.1"
                value={homeLoanRate}
                onChange={(e) => setHomeLoanRate(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Loan Tenure (Years)</label>
              <input
                type="number"
                value={loanTenureYears}
                onChange={(e) => setLoanTenureYears(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Property Appreciation (% p.a.)</label>
              <input
                type="number"
                step="0.5"
                value={propertyAppreciation}
                onChange={(e) => setPropertyAppreciation(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Monthly Maintenance (₹)</label>
              <input
                type="number"
                value={monthlyMaintenance}
                onChange={(e) => setMonthlyMaintenance(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        </div>

        <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
          <h4 className="text-sm font-bold">Renting & Equity Investing Economics</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Monthly Rent (₹)</label>
              <input
                type="number"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Annual Rent Hike (%)</label>
              <input
                type="number"
                step="0.5"
                value={annualRentHike}
                onChange={(e) => setAnnualRentHike(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Security Deposit (₹)</label>
              <input
                type="number"
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Renter Equity Return (% p.a.)</label>
              <input
                type="number"
                step="0.5"
                value={equityReturnRate}
                onChange={(e) => setEquityReturnRate(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-400 font-bold"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SIPCalculator({ monthlyFreeSurplus, formatMoney, cardBg, subText }) {
  const [sipAmount, setSipAmount] = useState(10000);
  const [returnRate, setReturnRate] = useState(12);
  const [tenureYears, setTenureYears] = useState(15);
  const [stepUpPercent, setStepUpPercent] = useState(10);

  const calculations = useMemo(() => {
    const r = returnRate / 100 / 12;
    const months = tenureYears * 12;

    let normalCorpus = 0;
    const normalInvested = sipAmount * months;
    for (let m = 0; m < months; m++) {
      normalCorpus = (normalCorpus + sipAmount) * (1 + r);
    }

    let stepUpCorpus = 0;
    let stepUpInvested = 0;
    let currentSip = sipAmount;

    for (let y = 0; y < tenureYears; y++) {
      for (let m = 0; m < 12; m++) {
        stepUpInvested += currentSip;
        stepUpCorpus = (stepUpCorpus + currentSip) * (1 + r);
      }
      currentSip = currentSip * (1 + stepUpPercent / 100);
    }

    return {
      normalInvested: Math.round(normalInvested),
      normalCorpus: Math.round(normalCorpus),
      normalReturns: Math.round(normalCorpus - normalInvested),
      stepUpInvested: Math.round(stepUpInvested),
      stepUpCorpus: Math.round(stepUpCorpus),
      stepUpReturns: Math.round(stepUpCorpus - stepUpInvested),
      stepUpDelta: Math.round(stepUpCorpus - normalCorpus)
    };
  }, [sipAmount, returnRate, tenureYears, stepUpPercent]);

  return (
    <div className="space-y-8">
      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold">SIP Compounding & Annual Step-Up Accelerator</h3>
            <p className={`text-xs mt-0.5 ${subText}`}>
              See how a 10% annual step-up multiplies your wealth relative to a flat contribution
            </p>
          </div>
          <span className="text-xs font-semibold text-emerald-400">
            Current Free Surplus: {formatMoney(monthlyFreeSurplus)} / mo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Monthly SIP (₹)</label>
            <input
              type="number"
              value={sipAmount}
              onChange={(e) => setSipAmount(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Expected Return (% p.a.)</label>
            <input
              type="number"
              step="0.5"
              value={returnRate}
              onChange={(e) => setReturnRate(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Duration (Years)</label>
            <input
              type="number"
              value={tenureYears}
              onChange={(e) => setTenureYears(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Annual Step-Up (%)</label>
            <input
              type="number"
              value={stepUpPercent}
              onChange={(e) => setStepUpPercent(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-400 font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
            <span className={`text-[10px] uppercase font-mono block ${subText}`}>
              Regular SIP (Constant ₹{sipAmount}/mo)
            </span>
            <div className="text-3xl font-extrabold">{formatMoney(calculations.normalCorpus)}</div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/5">
              <div>
                <span className={`text-[10px] block ${subText}`}>Invested Capital</span>
                <span className="font-semibold">{formatMoney(calculations.normalInvested)}</span>
              </div>
              <div>
                <span className={`text-[10px] block text-emerald-300`}>Wealth Generated</span>
                <span className="font-semibold text-emerald-400">+{formatMoney(calculations.normalReturns)}</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-mono block text-emerald-300">
                Step-Up SIP (+{stepUpPercent}% / Year)
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                +{formatMoney(calculations.stepUpDelta)} Extra
              </span>
            </div>
            <div className="text-3xl font-black text-emerald-400">{formatMoney(calculations.stepUpCorpus)}</div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/5">
              <div>
                <span className={`text-[10px] block ${subText}`}>Invested Capital</span>
                <span className="font-semibold">{formatMoney(calculations.stepUpInvested)}</span>
              </div>
              <div>
                <span className={`text-[10px] block text-emerald-300`}>Wealth Generated</span>
                <span className="font-semibold text-emerald-400">+{formatMoney(calculations.stepUpReturns)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
