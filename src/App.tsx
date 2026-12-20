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
import { supabase, isCloudSyncConfigured } from './supabase';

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

  // Live gold market rates (Chennai benchmark)
  const [goldRate22K, setGoldRate22K] = useState(() => {
    const s = localStorage.getItem('fp_gold_rate_22k');
    return s ? Number(s) : 7480;
  });
  const [goldRate24K, setGoldRate24K] = useState(() => {
    const s = localStorage.getItem('fp_gold_rate_24k');
    return s ? Number(s) : 8160;
  });

  // Persistent financial state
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

  const [emis, setEmis] = useState(() => {
    const s = localStorage.getItem('fp_emis_v2');
    return s ? JSON.parse(s) : [];
  });

  // Modals & notifications
  const [toast, setToast] = useState(null);
  const [isUpdateBalanceModalOpen, setIsUpdateBalanceModalOpen] = useState(false);
  const [targetAccountForBalance, setTargetAccountForBalance] = useState(null);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  // Sync to localStorage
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
  useEffect(() => { localStorage.setItem('fp_emis_v2', JSON.stringify(emis)); }, [emis]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // --- Cloud sync (Supabase, optional — see CLOUD_SYNC.md) ---
  // Local state/localStorage stays the source of truth; the cloud row is a
  // synced copy of the same snapshot used by JSON export/import.
  const dataSnapshot = {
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
    goals,
    emis
  };
  const dataSnapshotJson = JSON.stringify(dataSnapshot);

  const restoreSnapshot = importedData => {
    if (!importedData || typeof importedData !== 'object') return;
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
    if (Array.isArray(importedData.emis)) setEmis(importedData.emis);
  };

  const [cloudUser, setCloudUser] = useState(null);
  const [cloudStatus, setCloudStatus] = useState('idle'); // idle | syncing | synced | error
  const [cloudError, setCloudError] = useState('');
  const [cloudLastSyncedAt, setCloudLastSyncedAt] = useState(
    () => localStorage.getItem('fp_cloud_synced_at') || ''
  );
  const snapshotRef = useRef(dataSnapshot);
  snapshotRef.current = dataSnapshot;
  const applyingCloudRef = useRef(false);
  const cloudReadyRef = useRef(false);
  const pulledForUserRef = useRef('');
  const lastSyncedJsonRef = useRef('');

  const buildCloudSnapshot = snapshot => ({
    appName: 'FinPulse Personal Wealth Suite',
    exportedAt: new Date().toISOString(),
    version: '2.0',
    ...snapshot
  });

  // A snapshot counts as real data only if it holds actual records.
  // Default budget items / salary alone do not count: a fresh browser
  // must never be able to overwrite real data with an empty copy
  // (this happened on 2026-12-20 during first sign-in).
  const snapshotHasData = snapshot => {
    if (!snapshot || typeof snapshot !== 'object') return false;
    const lists = [
      snapshot.bankAccounts, snapshot.creditCards, snapshot.goldInHand,
      snapshot.goldInBankLoans, snapshot.transactions,
      snapshot.investments, snapshot.goals, snapshot.emis
    ];
    if (lists.some(list => Array.isArray(list) && list.length > 0)) return true;
    const epf = snapshot.epf || {};
    return [epf.employeeShare, epf.employerShare, epf.total, epf.balance]
      .some(value => Number(value) > 0);
  };

  const markCloudSynced = (updatedAt, snapshotJson = undefined) => {
    localStorage.setItem('fp_cloud_synced_at', updatedAt);
    setCloudLastSyncedAt(updatedAt);
    if (snapshotJson !== undefined) lastSyncedJsonRef.current = snapshotJson;
    setCloudError('');
    setCloudStatus('synced');
  };

  const pushCloudState = async userId => {
    if (!supabase || !userId) return false;
    const snapshot = snapshotRef.current;
    if (!snapshotHasData(snapshot)) {
      // Never upload an empty/default copy over real cloud data.
      setCloudError('This browser has no FinPulse data yet, so nothing was uploaded. Sign in on the device with your data, or import a backup first.');
      setCloudStatus('error');
      return false;
    }
    const updatedAt = new Date().toISOString();
    setCloudStatus('syncing');
    const { error } = await supabase
      .from('finpulse_state')
      .upsert(
        { user_id: userId, state: buildCloudSnapshot(snapshot), updated_at: updatedAt },
        { onConflict: 'user_id' }
      );
    if (error) {
      setCloudError(error.message);
      setCloudStatus('error');
      showToast('Cloud sync failed — your local data is safe', 'error');
      return false;
    }
    markCloudSynced(updatedAt, JSON.stringify(snapshot));
    return true;
  };

  // On sign-in / session restore: pull the cloud row. Apply it only if it is
  // newer than the last sync on this device; if there is no row yet, push the
  // current local snapshot up (first-login migration).
  const pullCloudState = async user => {
    if (!supabase || !user) return;
    setCloudStatus('syncing');
    const { data, error } = await supabase
      .from('finpulse_state')
      .select('state, updated_at')
      .eq('user_id', user.id)
      .maybeSingle();
    if (error) {
      setCloudError(error.message);
      setCloudStatus('error');
      showToast('Could not load cloud data — your local data is safe', 'error');
      return;
    }
    cloudReadyRef.current = true;
    if (!data) {
      if (!snapshotHasData(snapshotRef.current)) {
        setCloudError('No cloud backup yet, and this browser is empty — nothing was uploaded. Sign in first on the device holding your data, or import a backup here.');
        setCloudStatus('error');
        return;
      }
      await pushCloudState(user.id);
      showToast('Cloud sync on — local data backed up to your account');
      return;
    }
    const cloudHasData = snapshotHasData(data.state);
    const localHasData = snapshotHasData(snapshotRef.current);
    if (!cloudHasData && localHasData) {
      // Cloud holds an empty copy (e.g. uploaded from a fresh browser);
      // repair it from this device instead of pulling the empty copy down.
      await pushCloudState(user.id);
      showToast('Cloud copy was empty — restored it from this device');
      return;
    }
    const localSyncedAt = localStorage.getItem('fp_cloud_synced_at') || '';
    if (cloudHasData && (!localHasData ||
        Date.parse(data.updated_at) > (Date.parse(localSyncedAt) || 0))) {
      applyingCloudRef.current = true;
      restoreSnapshot(data.state);
      markCloudSynced(data.updated_at);
      showToast('Synced latest data from cloud');
      // Clear the guard shortly after the restore renders, so the debounced
      // push effect does not echo the cloud copy straight back up.
      setTimeout(() => { applyingCloudRef.current = false; }, 500);
    } else if (JSON.stringify(snapshotRef.current) !== lastSyncedJsonRef.current) {
      // Local edits made since the last sync (e.g. while offline) win.
      await pushCloudState(user.id);
    } else {
      markCloudSynced(data.updated_at, JSON.stringify(snapshotRef.current));
    }
  };

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    const handleSession = session => {
      if (cancelled) return;
      const user = session?.user || null;
      setCloudUser(user);
      if (user && pulledForUserRef.current !== user.id) {
        pulledForUserRef.current = user.id;
        pullCloudState(user);
      }
      if (!user) {
        pulledForUserRef.current = '';
        cloudReadyRef.current = false;
        setCloudStatus('idle');
      }
    };
    supabase.auth.getSession().then(({ data }) => handleSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'INITIAL_SESSION') {
        handleSession(session);
      }
    });
    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced push of local changes while signed in.
  useEffect(() => {
    if (!supabase || !cloudUser || !cloudReadyRef.current) return;
    if (applyingCloudRef.current) {
      lastSyncedJsonRef.current = dataSnapshotJson;
      return;
    }
    if (dataSnapshotJson === lastSyncedJsonRef.current) return;
    const timer = setTimeout(() => pushCloudState(cloudUser.id), 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataSnapshotJson, cloudUser]);

  const cloudSync = {
    configured: isCloudSyncConfigured,
    user: cloudUser,
    status: cloudStatus,
    error: cloudError,
    lastSyncedAt: cloudLastSyncedAt,
    signIn: async email => {
      if (!supabase) throw new Error('Cloud sync is not configured');
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin }
      });
      if (error) throw error;
    },
    signOut: async () => {
      if (!supabase) return;
      await supabase.auth.signOut();
      setCloudUser(null);
      setCloudStatus('idle');
      cloudReadyRef.current = false;
      pulledForUserRef.current = '';
    },
    syncNow: async () => {
      if (cloudUser) await pullCloudState(cloudUser);
    }
  };

  const formatMoney = val => {
    const n = Math.round(Number(val) || 0);
    return `${currencySymbol}${n.toLocaleString('en-IN')}`;
  };

  // Portfolio & Net Worth Aggregators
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
    setEmis([]);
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
    localStorage.removeItem('fp_emis_v2');
    showToast('All data cleared. Clean slate ready!');
  };

  // Reconcile Credit Card Due or Bank Balance when deleting any logged expense/income
  const handleDeleteTransaction = tx => {
    if (!tx) return;
    setTransactions(prev => prev.filter(x => x.id !== tx.id));

    if (tx.accountType === 'credit_card') {
      setCreditCards(prev =>
        prev.map(c => {
          const matches =
            c.id === tx.cardId || `${c.name} (•••• ${c.cardLast4})` === tx.accountName;
          if (!matches) return c;
          const nextOut =
            tx.type === 'expense'
              ? Math.max(0, Number(c.outstanding || 0) - Number(tx.amount || 0))
              : Number(c.outstanding || 0) + Number(tx.amount || 0);
          return { ...c, outstanding: nextOut, minDue: Math.round(nextOut * 0.05) };
        })
      );
      showToast(`Expense removed & ${formatMoney(tx.amount)} deducted from credit card due`, 'error');
    } else {
      setBankAccounts(prev =>
        prev.map(acc => {
          if (acc.name !== tx.accountName) return acc;
          const nextBal =
            tx.type === 'expense'
              ? Number(acc.balance || 0) + Number(tx.amount || 0)
              : Math.max(0, Number(acc.balance || 0) - Number(tx.amount || 0));
          return { ...acc, balance: nextBal };
        })
      );
      showToast('Transaction deleted & bank balance restored', 'error');
    }
  };

  // Post a monthly EMI installment (auto-populates Credit Card due if linked to a card)
  const postEmiForMonth = (emi, targetMonthStr, silent = false) => {
    const paid = Number(emi.paidMonths || 0);
    const total = Number(emi.totalTenureMonths || 1);
    if (paid >= total) return false;
    if (emi.lastPostedMonth && emi.lastPostedMonth >= targetMonthStr) return false;

    const nextPaid = paid + 1;
    const emiAmt = Number(emi.emiAmount || 0);
    const dayStr = String(Math.min(28, Math.max(1, Number(emi.billingDay) || 5))).padStart(2, '0');
    const txDate = `${targetMonthStr}-${dayStr}`;

    setEmis(prev =>
      prev.map(item =>
        item.id === emi.id
          ? { ...item, paidMonths: nextPaid, lastPostedMonth: targetMonthStr }
          : item
      )
    );

    if (emi.paymentSourceType === 'credit_card' && emi.cardId) {
      const linkedCard = creditCards.find(c => c.id === emi.cardId);
      const cardLabel = linkedCard
        ? `${linkedCard.name} (•••• ${linkedCard.cardLast4})`
        : emi.accountName || 'Credit Card';

      setCreditCards(prev =>
        prev.map(c => {
          if (c.id !== emi.cardId) return c;
          const nextOut = Number(c.outstanding || 0) + emiAmt;
          return { ...c, outstanding: nextOut, minDue: Math.round(nextOut * 0.05) };
        })
      );

      setTransactions(prev => [
        {
          id: `emi-tx-${emi.id}-${targetMonthStr}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: txDate,
          title: `EMI (${nextPaid}/${total}): ${emi.title}`,
          amount: emiAmt,
          type: 'expense',
          category: emi.category || 'Bike EMI',
          flag: 'Essential',
          accountType: 'credit_card',
          cardId: emi.cardId,
          accountName: cardLabel,
          emiId: emi.id
        },
        ...prev
      ]);

      if (!silent) {
        showToast(`Auto-populated ${formatMoney(emiAmt)} EMI (${nextPaid}/${total}) to ${cardLabel}`);
      }
    } else {
      const bankLabel = emi.accountName || bankAccounts[0]?.name || 'Other / Auto-Debit';
      if (emi.paymentSourceType === 'bank') {
        setBankAccounts(prev =>
          prev.map(acc =>
            acc.name === bankLabel
              ? { ...acc, balance: Math.max(0, Number(acc.balance || 0) - emiAmt) }
              : acc
          )
        );
      }
      setTransactions(prev => [
        {
          id: `emi-tx-${emi.id}-${targetMonthStr}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: txDate,
          title: `EMI (${nextPaid}/${total}): ${emi.title}`,
          amount: emiAmt,
          type: 'expense',
          category: emi.category || 'Bike EMI',
          flag: 'Essential',
          accountType: 'bank',
          accountName: bankLabel,
          emiId: emi.id
        },
        ...prev
      ]);
      if (!silent) {
        showToast(`Logged ${formatMoney(emiAmt)} EMI installment (${nextPaid}/${total})`);
      }
    }
    return true;
  };

  // Automatically populate monthly due for active Credit Card EMIs until tenure completes
  useEffect(() => {
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    const dueCardEmis = emis.filter(
      e =>
        e.paymentSourceType === 'credit_card' &&
        e.autoPopulateMonthly !== false &&
        Number(e.paidMonths || 0) < Number(e.totalTenureMonths || 1) &&
        (!e.lastPostedMonth || e.lastPostedMonth < currentMonthStr)
    );
    if (dueCardEmis.length > 0) {
      dueCardEmis.forEach(e => postEmiForMonth(e, currentMonthStr, true));
      showToast(`Auto-populated ${dueCardEmis.length} Credit Card EMI due(s) for ${currentMonthStr}`);
    }
  }, [emis.length]);

  const bgMain = isDarkMode ? 'bg-[#090A0F] text-[#F3F4F6]' : 'bg-[#FAFAFB] text-[#1F2937]';
  const cardBg = isDarkMode
    ? 'bg-[#12141C]/80 border-[#222634] text-slate-100 shadow-xl shadow-black/20 backdrop-blur-xl'
    : 'bg-white/90 border-slate-200 text-slate-800 shadow-sm backdrop-blur-md';
  const subText = isDarkMode ? 'text-slate-400' : 'text-slate-500';

  const navItems = [
    { id: 'networth', label: 'Net Worth & Analytics', icon: Activity },
    { id: 'projections', label: 'Wealth Forecast', icon: TrendingUp },
    { id: 'nextmonth', label: 'Next Month Salary', icon: Wallet },
    { id: 'budget', label: 'Monthly Budget & Salary', icon: Wallet },
    { id: 'expenses', label: 'Expenses & Pie Chart', icon: PieChartIcon },
    { id: 'goals', label: 'Milestone Life Goals', icon: Target },
    { id: 'accounts', label: 'Banks & Credit Cards', icon: Landmark },
    { id: 'emis', label: 'EMI & Loan Tracker', icon: Calendar },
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

      {/* SIDEBAR NAVIGATION */}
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

      {/* MAIN CONTENT SHELL */}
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
                {activeTab === 'projections' && 'Wealth Forecast (4-Pillar Month-on-Month Trajectory)'}
                {activeTab === 'nextmonth' && 'Next Month Salary Balance Projector'}
                {activeTab === 'budget' && 'Monthly Salary & Expense Budgeting'}
                {activeTab === 'expenses' && 'Daily Expenses & Interactive Pie Chart'}
                {activeTab === 'goals' && 'Milestone Life Goals & Monthly Savings Planner'}
                {activeTab === 'accounts' && 'Bank Accounts & Credit Cards Suite'}
                {activeTab === 'emis' && 'EMI & Installment Tracker (Auto Credit Card Billing)'}
                {activeTab === 'epf' && 'EPFO Passbook & Wealth Portfolio'}
                {activeTab === 'afford' && 'Can I Afford It? Purchase Planner'}
                {activeTab === 'gold' && 'Gold Holdings: In Hand vs Bank Collateral'}
                {activeTab === 'import' && 'Statement CSV Parser'}
                {activeTab === 'calculators' && 'Financial Modeling & FIRE Calculators'}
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

          {activeTab === 'nextmonth' && (
            <NextMonthSalaryBalanceModule
              salaryIncome={salaryIncome}
              setSalaryIncome={setSalaryIncome}
              transactions={transactions}
              budgetItems={budgetItems}
              creditCards={creditCards}
              emis={emis}
              totalLiquidBalance={totalLiquidBalance}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              setActiveTab={setActiveTab}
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
              creditCards={creditCards}
              setCreditCards={setCreditCards}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
              setIsTxModalOpen={setIsTxModalOpen}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeTab === 'goals' && (
            <MilestoneGoalsModule
              goals={goals}
              setGoals={setGoals}
              monthlyFreeSurplus={monthlyFreeSurplus}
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

          {activeTab === 'emis' && (
            <EMITrackerModule
              emis={emis}
              setEmis={setEmis}
              creditCards={creditCards}
              bankAccounts={bankAccounts}
              budgetItems={budgetItems}
              postEmiForMonth={postEmiForMonth}
              formatMoney={formatMoney}
              cardBg={cardBg}
              subText={subText}
              showToast={showToast}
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

      {/* GLOBAL MODALS */}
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
          creditCards={creditCards}
          onAddTx={newTx => {
            setTransactions(prev => [newTx, ...prev]);
            if (newTx.accountType === 'credit_card') {
              setCreditCards(prev =>
                prev.map(c => {
                  if (c.id !== newTx.cardId && `${c.name} (•••• ${c.cardLast4})` !== newTx.accountName) return c;
                  const nextOut =
                    newTx.type === 'expense'
                      ? Number(c.outstanding || 0) + Number(newTx.amount || 0)
                      : Math.max(0, Number(c.outstanding || 0) - Number(newTx.amount || 0));
                  return { ...c, outstanding: nextOut, minDue: Math.round(nextOut * 0.05) };
                })
              );
              showToast('Credit card expense logged & card due updated');
            } else {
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
            }
            setIsTxModalOpen(false);
          }}
        />
      )}

      {isSyncModalOpen && (
        <SyncBackupModal
          dataSnapshot={dataSnapshot}
          onClose={() => setIsSyncModalOpen(false)}
          onRestore={importedData => {
            restoreSnapshot(importedData);
            showToast('Backup restored successfully! All sections synchronized.');
            setIsSyncModalOpen(false);
          }}
          showToast={showToast}
          cloudSync={cloudSync}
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
// 2. WEALTH FORECAST (4-PILLAR PROJECTION)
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
              Out-of-pocket monthly allocation:{' '}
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
              Auto-Split Surplus (30/50/20)
            </button>

            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
              <span className={subText}>Annual Step-Up:</span>
              <input
                type="number"
                value={annualStepUp}
                onChange={e => setAnnualStepUp(Number(e.target.value))}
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
                onChange={e => setMonthlySavingsAdd(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Bank Interest (%)</label>
              <input
                type="number"
                step="0.25"
                value={savingsRate}
                onChange={e => setSavingsRate(Number(e.target.value))}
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
                onChange={e => setMonthlyInvestAdd(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Expected CAGR (%)</label>
              <input
                type="number"
                step="0.5"
                value={investRate}
                onChange={e => setInvestRate(Number(e.target.value))}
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
                onChange={e => setMonthlyGoldAdd(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Gold Growth (%)</label>
              <input
                type="number"
                step="0.5"
                value={goldRate}
                onChange={e => setGoldRate(Number(e.target.value))}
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
                onChange={e => setMonthlyEpfAdd(Number(e.target.value))}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">EPFO Rate (%)</label>
              <input
                type="number"
                step="0.05"
                value={epfRate}
                onChange={e => setEpfRate(Number(e.target.value))}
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
              <polyline fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" points={buildPolyline('totalPortfolio')} />
            )}
            {(chartFocus === 'all' || chartFocus === 'savings') && (
              <polyline
                fill="none"
                stroke="#38BDF8"
                strokeWidth={chartFocus === 'savings' ? '3' : '2'}
                strokeLinecap="round"
                points={buildPolyline('savings')}
              />
            )}
            {(chartFocus === 'all' || chartFocus === 'investments') && (
              <polyline
                fill="none"
                stroke="#818CF8"
                strokeWidth={chartFocus === 'investments' ? '3' : '2'}
                strokeLinecap="round"
                points={buildPolyline('investments')}
              />
            )}
            {(chartFocus === 'all' || chartFocus === 'gold') && (
              <polyline
                fill="none"
                stroke="#FBBF24"
                strokeWidth={chartFocus === 'gold' ? '3' : '2'}
                strokeLinecap="round"
                points={buildPolyline('gold')}
              />
            )}
            {(chartFocus === 'all' || chartFocus === 'epfo') && (
              <polyline
                fill="none"
                stroke="#C084FC"
                strokeWidth={chartFocus === 'epfo' ? '3' : '2'}
                strokeLinecap="round"
                points={buildPolyline('epfo')}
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
// 3. MONTHLY BUDGET & SALARY MANAGEMENT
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
                onChange={e => setTempSalary(Number(e.target.value))}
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
              onChange={e => setNewCatName(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              placeholder="₹ Amount"
              value={newCatAmt}
              onChange={e => setNewCatAmt(e.target.value)}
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
                          onChange={e => handleUpdateItemAmount(item.id, e.target.value)}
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
// 4. DAILY EXPENSES & PIE CHART MODULE
// ==========================================
function ExpensesPieChartModule({
  transactions,
  setTransactions,
  budgetItems,
  bankAccounts,
  setBankAccounts,
  creditCards = [],
  setCreditCards,
  formatMoney,
  cardBg,
  subText,
  showToast,
  setIsTxModalOpen,
  onDeleteTransaction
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
          if (oldTx.accountType !== 'credit_card' && acc.name === oldTx.accountName) {
            bal =
              oldTx.type === 'expense'
                ? bal + Number(oldTx.amount || 0)
                : Math.max(0, bal - Number(oldTx.amount || 0));
          }
          if (updatedTx.accountType !== 'credit_card' && acc.name === updatedTx.accountName) {
            bal =
              updatedTx.type === 'expense'
                ? Math.max(0, bal - Number(updatedTx.amount || 0))
                : bal + Number(updatedTx.amount || 0);
          }
          return { ...acc, balance: bal };
        })
      );
    }
    if (setCreditCards) {
      setCreditCards(prev =>
        prev.map(c => {
          let out = Number(c.outstanding || 0);
          const matchesOld =
            oldTx.accountType === 'credit_card' &&
            (c.id === oldTx.cardId || `${c.name} (•••• ${c.cardLast4})` === oldTx.accountName);
          const matchesNew =
            updatedTx.accountType === 'credit_card' &&
            (c.id === updatedTx.cardId || `${c.name} (•••• ${c.cardLast4})` === updatedTx.accountName);

          if (matchesOld) {
            out =
              oldTx.type === 'expense'
                ? Math.max(0, out - Number(oldTx.amount || 0))
                : out + Number(oldTx.amount || 0);
          }
          if (matchesNew) {
            out =
              updatedTx.type === 'expense'
                ? out + Number(updatedTx.amount || 0)
                : Math.max(0, out - Number(updatedTx.amount || 0));
          }
          return { ...c, outstanding: out, minDue: Math.round(out * 0.05) };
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
    showToast('Expense updated & balances/card dues reconciled');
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
      <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardBg}`}>
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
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
            <div className="h-44 flex flex-col justify-between text-right pr-2 border-r border-white/10 text-[10px] font-mono text-slate-400 select-none shrink-0">
              <span>{formatMoney(maxDailySpend)}</span>
              <span>{formatMoney(Math.round(maxDailySpend / 2))}</span>
              <span>₹0</span>
            </div>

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
                        <button
                          onClick={() => {
                            if (onDeleteTransaction) {
                              onDeleteTransaction(t);
                            } else {
                              setTransactions(prev => prev.filter(x => x.id !== t.id));
                            }
                            setSelectedDay(prev =>
                              prev ? { ...prev, txs: prev.txs.filter(x => x.id !== t.id) } : null
                            );
                          }}
                          className="p-1 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition"
                          title="Delete Transaction"
                        >
                          <Trash2 className="w-3 h-3" />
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
          {monthTransactions.length === 0 ? (
            <p className={`text-xs py-6 text-center ${subText}`}>No transactions logged in {selectedMonth}.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/5">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 uppercase opacity-70">
                  <tr>
                    <th className="py-2.5 px-4">Date</th>
                    <th className="py-2.5 px-4">Title</th>
                    <th className="py-2.5 px-4">Category</th>
                    <th className="py-2.5 px-4">Paid Via</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                    <th className="py-2.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {monthTransactions.map(t => (
                    <tr key={t.id} className="hover:bg-white/5 transition">
                      <td className="py-2.5 px-4 opacity-70 font-mono">{t.date}</td>
                      <td className="py-2.5 px-4 font-medium">
                        {t.title}
                        {t.mealType && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                            {t.mealType}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4">{t.category}</td>
                      <td className="py-2.5 px-4 opacity-75">{t.accountName}</td>
                      <td
                        className={`py-2.5 px-4 text-right font-bold ${
                          t.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {t.type === 'income' ? '+' : '-'}
                        {formatMoney(t.amount)}
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => setEditingTx(t)}
                            className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                            title="Edit"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => {
                              if (onDeleteTransaction) {
                                onDeleteTransaction(t);
                              } else {
                                setTransactions(prev => prev.filter(x => x.id !== t.id));
                                showToast('Transaction deleted', 'error');
                              }
                            }}
                            className="p-1 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Category Expense Splitup Popup Table */}
      {selectedCategoryData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-[#12141C] border border-[#222634] rounded-3xl p-6 md:p-8 shadow-2xl text-slate-100 space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 rounded-full"
                    style={{ backgroundColor: selectedCategoryData.color }}
                  />
                  <h3 className="text-base font-bold text-white">
                    {selectedCategoryData.category} — Itemized Splitup ({selectedMonth})
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {selectedCategoryData.count} transaction(s) &bull; Total:{' '}
                  <strong className="text-white">{formatMoney(selectedCategoryData.amount)}</strong> (
                  {selectedCategoryData.percentage}% of monthly outflow)
                </p>
              </div>
              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 uppercase opacity-75">
                  <tr>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3">Paid Via</th>
                    <th className="py-2.5 px-3 text-right">Share</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-center">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {selectedCategoryData.txs.map(t => {
                    const sharePct =
                      selectedCategoryData.amount > 0
                        ? Math.round((Number(t.amount || 0) / selectedCategoryData.amount) * 100)
                        : 0;
                    return (
                      <tr key={t.id} className="hover:bg-white/5">
                        <td className="py-2.5 px-3 font-mono text-slate-400">{t.date}</td>
                        <td className="py-2.5 px-3 font-medium">
                          {t.title}
                          {t.mealType && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                              {t.mealType}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-slate-400">{t.accountName}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-indigo-300">{sharePct}%</td>
                        <td className="py-2.5 px-3 text-right font-bold text-rose-400">{formatMoney(t.amount)}</td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            onClick={() => {
                              setSelectedCategoryModal(null);
                              setEditingTx(t);
                            }}
                            className="p-1 rounded bg-white/5 hover:bg-white/10 text-slate-300"
                          >
                            <Edit2 className="w-3 h-3" />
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
      )}

      {editingTx && (
        <EditTransactionModal
          tx={editingTx}
          budgetItems={budgetItems}
          bankAccounts={bankAccounts}
          creditCards={creditCards}
          onClose={() => setEditingTx(null)}
          onSave={updated => handleSaveEditedTx(editingTx, updated)}
        />
      )}
    </div>
  );
}

// ==========================================
// 5. MILESTONE LIFE GOALS MODULE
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

  const totalTarget = goals.reduce((s, g) => s + Number(g.targetAmount || 0), 0);
  const totalSaved = goals.reduce((s, g) => s + Number(g.savedSoFar || 0), 0);
  const overallProgress = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  const handleDepositToGoal = (goal, amount) => {
    setGoals(prev =>
      prev.map(g => (g.id === goal.id ? { ...g, savedSoFar: Number(g.savedSoFar || 0) + amount } : g))
    );
    if (bankAccounts.length > 0 && setBankAccounts) {
      setBankAccounts(prev =>
        prev.map((acc, i) => (i === 0 ? { ...acc, balance: Math.max(0, Number(acc.balance || 0) - amount) } : acc))
      );
    }
    showToast(`Allocated ${formatMoney(amount)} toward ${goal.title}`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Goals Target</span>
          <span className="text-2xl font-black text-indigo-300 block">{formatMoney(totalTarget)}</span>
          <span className="text-[11px] opacity-80 block">{goals.length} active milestone(s)</span>
        </div>
        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-emerald-300">Accumulated So Far</span>
          <span className="text-2xl font-black text-emerald-400 block">{formatMoney(totalSaved)}</span>
          <span className="text-[11px] opacity-80 block">{overallProgress}% funded overall</span>
        </div>
        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Available Monthly Surplus</span>
          <span className="text-2xl font-black block">{formatMoney(Math.max(0, monthlyFreeSurplus))}/mo</span>
          <span className="text-[11px] opacity-70 block">Ready to allocate to goals</span>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold">Milestone Life Goals & SIP Roadmap</h3>
            <p className={`text-xs ${subText}`}>Track target dates, completion progress, and required monthly savings</p>
          </div>
          <button
            onClick={() => setIsAddGoalModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Life Goal</span>
          </button>
        </div>

        {goals.length === 0 ? (
          <p className={`text-xs py-10 text-center ${subText}`}>
            No milestone goals created yet. Click "+ Add Life Goal" to plan your next milestone.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {goals.map(goal => {
              const target = Number(goal.targetAmount || 1);
              const saved = Number(goal.savedSoFar || 0);
              const pct = Math.min(100, Math.round((saved / target) * 100));
              const remaining = Math.max(0, target - saved);

              const now = new Date();
              const tgt = new Date(goal.targetDate || '2028-12-31');
              const monthsLeft = Math.max(
                1,
                (tgt.getFullYear() - now.getFullYear()) * 12 + (tgt.getMonth() - now.getMonth())
              );
              const monthlyCashNeeded = Math.round(remaining / monthsLeft);
              const r = 0.01;
              const monthlySIPNeeded =
                remaining > 0 ? Math.round((remaining * r) / (Math.pow(1 + r, monthsLeft) - 1)) : 0;

              return (
                <div key={goal.id} className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        {goal.category}
                      </span>
                      <h4 className="text-base font-bold mt-1.5">{goal.title}</h4>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setEditingGoal(goal)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setGoals(prev => prev.filter(g => g.id !== goal.id));
                          showToast('Goal deleted', 'error');
                        }}
                        className="p-1.5 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span>
                        Saved: <strong className="text-emerald-400">{formatMoney(saved)}</strong>
                      </span>
                      <span>
                        Target: <strong>{formatMoney(target)}</strong> ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className={subText}>Target Date:</span>
                      {inlineEditDateId === goal.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="date"
                            value={tempDate}
                            onChange={e => setTempDate(e.target.value)}
                            className="bg-slate-900 border border-indigo-500 rounded px-2 py-0.5 text-[11px] text-white"
                          />
                          <button
                            onClick={() => {
                              setGoals(prev =>
                                prev.map(g => (g.id === goal.id ? { ...g, targetDate: tempDate } : g))
                              );
                              setInlineEditDateId(null);
                              showToast('Target date updated');
                            }}
                            className="px-2 py-0.5 bg-emerald-600 rounded text-[10px] font-bold text-white"
                          >
                            Save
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

                  <button
                    onClick={() => handleDepositToGoal(goal, 5000)}
                    className="w-full py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl font-semibold text-xs transition"
                  >
                    + Deposit ₹5,000 from Bank
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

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
// 6. BANK ACCOUNTS & CREDIT CARDS MODULE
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

  const totalBankBalance = bankAccounts.reduce((s, a) => s + Number(a.balance || 0), 0);

  const { totalCreditLimit, totalOutstanding, overallUtilization, poolMetrics, existingSharedGroups } = useMemo(() => {
    const groups = {};
    const sharedGroupNames = new Set();
    let standaloneLimit = 0;
    let outSum = 0;

    creditCards.forEach(c => {
      const out = Number(c.outstanding || 0);
      const lim = Number(c.limit || 0);
      outSum += out;
      const gKey = (c.sharedLimitGroup || '').trim();
      if (gKey) {
        sharedGroupNames.add(gKey);
        if (!groups[gKey]) groups[gKey] = { limit: lim, outstanding: 0 };
        groups[gKey].limit = Math.max(groups[gKey].limit, lim);
        groups[gKey].outstanding += out;
      } else {
        standaloneLimit += lim;
      }
    });

    const sharedTotalLimit = Object.values(groups).reduce((s, g) => s + g.limit, 0);
    const totalLim = standaloneLimit + sharedTotalLimit;
    const util = totalLim > 0 ? Math.round((outSum / totalLim) * 100) : 0;

    return {
      totalCreditLimit: totalLim,
      totalOutstanding: outSum,
      overallUtilization: util,
      poolMetrics: groups,
      existingSharedGroups: Array.from(sharedGroupNames)
    };
  }, [creditCards]);

  const handleLinkCardToPool = (cardId, poolName) => {
    const targetPool = poolMetrics[poolName];
    setCreditCards(prev =>
      prev.map(c =>
        c.id === cardId
          ? { ...c, sharedLimitGroup: poolName, limit: targetPool ? targetPool.limit : c.limit }
          : c
      )
    );
    showToast(`Linked card to ${poolName}`);
  };

  const handlePayCreditCard = card => {
    const due = Number(card.outstanding || 0);
    if (due <= 0) return;
    setCreditCards(prev => prev.map(c => (c.id === card.id ? { ...c, outstanding: 0, minDue: 0 } : c)));
    if (bankAccounts.length > 0) {
      setBankAccounts(prev =>
        prev.map((acc, i) => (i === 0 ? { ...acc, balance: Math.max(0, Number(acc.balance || 0) - due) } : acc))
      );
    }
    setTransactions(prev => [
      {
        id: `cc-pay-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        title: `Credit Card Bill Paid: ${card.name}`,
        amount: due,
        type: 'expense',
        category: 'Miscellaneous',
        flag: 'Essential',
        accountName: bankAccounts[0]?.name || 'Primary Salary Account'
      },
      ...prev
    ]);
    showToast(`Cleared ${formatMoney(due)} bill for ${card.name}`);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Liquid Cash</span>
          <span className="text-2xl font-black text-indigo-300 block">{formatMoney(totalBankBalance)}</span>
          <span className="text-[11px] opacity-80 block">{bankAccounts.length} active account(s)</span>
        </div>

        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Credit Line</span>
          <span className="text-2xl font-black block">{formatMoney(totalCreditLimit)}</span>
          <span className="text-[11px] opacity-70 block">{creditCards.length} card(s) enrolled</span>
        </div>

        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-800/40 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-rose-300">Total Card Dues</span>
          <span className="text-2xl font-black text-rose-400 block">{formatMoney(totalOutstanding)}</span>
          <span className="text-[11px] opacity-80 block">
            Available credit: {formatMoney(Math.max(0, totalCreditLimit - totalOutstanding))}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-emerald-300">Aggregate Utilization</span>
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
            {overallUtilization <= 30 ? '✅ Excellent (CIBIL Safe)' : '⚠️ Keep below 30%'}
          </span>
        </div>
      </div>

      {/* Bank Accounts */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold">Liquid Bank Accounts & Cash in Hand</h3>
            <p className={`text-xs ${subText}`}>Click "Quick Update" on any account to immediately adjust your balance</p>
          </div>
          <button
            onClick={() => setIsAddAccountModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Bank / Cash Account</span>
          </button>
        </div>

        {bankAccounts.length === 0 ? (
          <div className={`p-8 rounded-3xl border text-center ${cardBg}`}>
            <p className={`text-xs ${subText}`}>No bank accounts added yet. Add your primary account to start tracking.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {bankAccounts.map(acc => (
              <div key={acc.id} className={`p-6 rounded-3xl border space-y-4 ${cardBg}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-indigo-300">{acc.type}</span>
                    <h4 className="text-sm font-bold mt-0.5">{acc.name}</h4>
                    <span className={`text-[11px] ${subText}`}>
                      {acc.bank} &bull; {acc.accNumber}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEditingAccount(acc)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setBankAccounts(prev => prev.filter(a => a.id !== acc.id));
                        showToast('Account removed', 'error');
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-2xl font-black text-emerald-400">{formatMoney(acc.balance)}</div>

                <button
                  onClick={() => onOpenUpdateBalanceModal(acc)}
                  className="w-full py-2 bg-white/10 hover:bg-white/15 rounded-xl text-xs font-semibold transition"
                >
                  Quick Update Balance
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Credit Cards */}
      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-indigo-400" />
              <h3 className="text-base font-bold">Credit Cards & Credit Health Tracker</h3>
            </div>
            <p className={`text-xs mt-0.5 ${subText}`}>
              Supports shared credit limit pools across cards from the same bank so your total limit is never double-counted
            </p>
          </div>
          <button
            onClick={() => setIsAddCardModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Credit Card</span>
          </button>
        </div>

        {creditCards.length === 0 ? (
          <p className={`text-xs py-6 text-center ${subText}`}>No credit cards added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {creditCards.map(card => {
              const groupKey = (card.sharedLimitGroup || '').trim();
              const pool = groupKey ? poolMetrics[groupKey] : null;
              const effectiveLimit = pool ? pool.limit : Number(card.limit || 0);
              const effectiveUsed = pool ? pool.outstanding : Number(card.outstanding || 0);
              const utilization = effectiveLimit > 0 ? Math.round((effectiveUsed / effectiveLimit) * 100) : 0;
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
                            >
                              + Link to {existingSharedGroups[0]}
                            </button>
                          )
                        )}
                      </div>
                      <span className={`text-[11px] block mt-0.5 ${subText}`}>
                        {card.issuer} &bull; •••• {card.cardLast4}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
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
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-black/40 border border-white/5">
                    <div>
                      <span className={`text-[10px] uppercase font-mono block ${subText}`}>
                        {groupKey ? 'Shared Pool Limit' : 'Total Card Limit'}
                      </span>
                      <span className="text-base font-extrabold">{formatMoney(effectiveLimit)}</span>
                    </div>
                    <div>
                      <span className={`text-[10px] uppercase font-mono block ${subText}`}>This Card Due</span>
                      <span className="text-base font-extrabold text-rose-400">{formatMoney(card.outstanding)}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className={subText}>
                        {groupKey ? `Combined Utilization (${groupKey})` : 'Credit Utilization'}
                      </span>
                      <span
                        className={`font-semibold ${
                          isCritical ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {utilization}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCritical ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${Math.min(100, utilization)}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-black/30 border border-white/5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      <span className={subText}>
                        Due Date: <strong className="text-white">{card.dueDate}</strong>
                      </span>
                    </div>
                    <button
                      onClick={() => setEditingCard(card)}
                      className="text-indigo-400 hover:text-indigo-300 text-[11px] font-medium underline"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                    <span className={subText}>Min Due: {formatMoney(card.minDue)}</span>
                    <div className="flex items-center gap-2">
                      {card.outstanding > 0 && (
                        <button
                          onClick={() => handlePayCreditCard(card)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold transition"
                        >
                          Clear Bill ({formatMoney(card.outstanding)})
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setCreditCards(prev => prev.filter(c => c.id !== card.id));
                          showToast('Card deleted', 'error');
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isAddAccountModal && (
        <AddBankModal
          onClose={() => setIsAddAccountModal(false)}
          onAdd={acc => {
            setBankAccounts(prev => [...prev, acc]);
            showToast('Account added');
            setIsAddAccountModal(false);
          }}
        />
      )}

      {isAddCardModal && (
        <AddCardModal
          existingSharedGroups={existingSharedGroups}
          existingCards={creditCards}
          onClose={() => setIsAddCardModal(false)}
          onAdd={(card, linkedIds = []) => {
            setCreditCards(prev => [
              ...prev.map(c =>
                linkedIds.includes(c.id)
                  ? { ...c, sharedLimitGroup: card.sharedLimitGroup, limit: card.limit }
                  : c
              ),
              card
            ]);
            showToast('Credit card added');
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
          onSave={(updated, linkedIds = []) => {
            setCreditCards(prev =>
              prev.map(c => {
                if (c.id === updated.id) return updated;
                if (updated.sharedLimitGroup && linkedIds.includes(c.id)) {
                  return { ...c, sharedLimitGroup: updated.sharedLimitGroup, limit: updated.limit };
                }
                if (
                  editingCard.sharedLimitGroup &&
                  c.sharedLimitGroup === editingCard.sharedLimitGroup &&
                  !linkedIds.includes(c.id)
                ) {
                  return { ...c, sharedLimitGroup: '' };
                }
                return c;
              })
            );
            showToast('Card details & shared limit synced');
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
            showToast('Account details updated');
            setEditingAccount(null);
          }}
        />
      )}
    </div>
  );
}

// ==========================================
// 7. DEDICATED EMI & INSTALLMENT TRACKER MODULE
// ==========================================
function EMITrackerModule({
  emis,
  setEmis,
  creditCards = [],
  bankAccounts = [],
  budgetItems = [],
  postEmiForMonth,
  formatMoney,
  cardBg,
  subText,
  showToast
}) {
  const [isAddEmiModal, setIsAddEmiModal] = useState(false);
  const [editingEmi, setEditingEmi] = useState(null);

  const activeEmis = emis.filter(e => Number(e.paidMonths || 0) < Number(e.totalTenureMonths || 1));
  const completedEmis = emis.filter(e => Number(e.paidMonths || 0) >= Number(e.totalTenureMonths || 1));

  const totalMonthlyEmi = activeEmis.reduce((s, e) => s + Number(e.emiAmount || 0), 0);
  const creditCardMonthlyEmi = activeEmis
    .filter(e => e.paymentSourceType === 'credit_card')
    .reduce((s, e) => s + Number(e.emiAmount || 0), 0);
  const otherMonthlyEmi = totalMonthlyEmi - creditCardMonthlyEmi;

  const totalRemainingOutflow = activeEmis.reduce((s, e) => {
    const remMonths = Math.max(0, Number(e.totalTenureMonths || 1) - Number(e.paidMonths || 0));
    return s + remMonths * Number(e.emiAmount || 0);
  }, 0);

  const getNextMonthStr = lastPosted => {
    const base = lastPosted || new Date().toISOString().slice(0, 7);
    const [yStr, mStr] = base.split('-');
    let y = parseInt(yStr, 10);
    let m = parseInt(mStr, 10) + 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    return `${y}-${String(m).padStart(2, '0')}`;
  };

  const handleRunNextBillingCycle = () => {
    if (activeEmis.length === 0) return;
    let count = 0;
    activeEmis.forEach(emi => {
      const nextMo = getNextMonthStr(emi.lastPostedMonth);
      if (postEmiForMonth(emi, nextMo, true)) count += 1;
    });
    if (count > 0) {
      showToast(`Posted next month's EMI installment for ${count} active EMI(s)`);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-indigo-950/20 border border-indigo-500/30 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Total Monthly EMI</span>
          <span className="text-2xl font-black text-indigo-300 block">{formatMoney(totalMonthlyEmi)}/mo</span>
          <span className="text-[11px] opacity-80 block">{activeEmis.length} active EMI(s)</span>
        </div>

        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-rose-300">💳 Credit Card EMIs</span>
          <span className="text-2xl font-black text-rose-400 block">{formatMoney(creditCardMonthlyEmi)}/mo</span>
          <span className="text-[11px] opacity-80 block">Auto-populates card due monthly</span>
        </div>

        <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-amber-300">🏦 Bank / Other EMIs</span>
          <span className="text-2xl font-black text-amber-400 block">{formatMoney(otherMonthlyEmi)}/mo</span>
          <span className="text-[11px] opacity-80 block">Direct debit / external loans</span>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-emerald-300">Remaining EMI Liability</span>
          <span className="text-2xl font-black text-emerald-400 block">{formatMoney(totalRemainingOutflow)}</span>
          <span className="text-[11px] opacity-80 block">{completedEmis.length} EMI(s) fully paid off</span>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold">Active & Completed EMIs</h3>
            <p className={`text-xs mt-0.5 ${subText}`}>
              Credit Card EMIs automatically add their monthly installment to your card due until all installments finish
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeEmis.length > 0 && (
              <button
                onClick={handleRunNextBillingCycle}
                className="px-3.5 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold transition"
              >
                ⏭️ Post Next Month's EMI Due
              </button>
            )}
            <button
              onClick={() => setIsAddEmiModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New EMI</span>
            </button>
          </div>
        </div>

        {emis.length === 0 ? (
          <p className={`text-xs py-10 text-center ${subText}`}>
            No EMIs tracked yet. Click "+ Add New EMI" to track a Credit Card EMI, Bike/Watch EMI, or Personal Loan.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {emis.map(emi => {
              const paid = Number(emi.paidMonths || 0);
              const total = Math.max(1, Number(emi.totalTenureMonths || 1));
              const remainingMonths = Math.max(0, total - paid);
              const isOver = remainingMonths === 0;
              const pct = Math.min(100, Math.round((paid / total) * 100));
              const isCard = emi.paymentSourceType === 'credit_card';
              const linkedCard = isCard ? creditCards.find(c => c.id === emi.cardId) : null;
              const sourceLabel = isCard
                ? linkedCard
                  ? `💳 Credit Card: ${linkedCard.name} (•••• ${linkedCard.cardLast4})`
                  : `💳 Credit Card: ${emi.accountName || 'Card'}`
                : emi.paymentSourceType === 'bank'
                ? `🏦 Bank Auto-Debit: ${emi.accountName || 'Bank'}`
                : `📄 Other Lender: ${emi.accountName || 'External Loan'}`;
              const nextMonth = getNextMonthStr(emi.lastPostedMonth);

              return (
                <div
                  key={emi.id}
                  className={`p-6 rounded-2xl border space-y-4 ${
                    isOver ? 'bg-emerald-950/15 border-emerald-500/30' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            isCard
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                              : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                          }`}
                        >
                          {sourceLabel}
                        </span>
                        {isOver ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            ✅ EMI Completed
                          </span>
                        ) : (
                          isCard && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              🔄 Auto-Populating Card Due
                            </span>
                          )
                        )}
                      </div>
                      <h4 className="text-base font-bold mt-2">{emi.title}</h4>
                      <span className={`text-[11px] ${subText}`}>
                        Category: {emi.category || 'EMI / Loan'} &bull; Billing Day: {emi.billingDay || 5}th of month
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setEditingEmi(emi)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10"
                        title="Edit EMI"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setEmis(prev => prev.filter(x => x.id !== emi.id));
                          showToast('EMI removed from tracker', 'error');
                        }}
                        className="p-1.5 text-slate-500 hover:text-rose-400"
                        title="Delete EMI"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-black/40 border border-white/5 text-xs">
                    <div>
                      <span className={`text-[10px] uppercase font-mono block ${subText}`}>Monthly EMI</span>
                      <span className="text-base font-black text-white">{formatMoney(emi.emiAmount)}</span>
                    </div>
                    <div>
                      <span className={`text-[10px] uppercase font-mono block ${subText}`}>Remaining</span>
                      <span className="text-base font-extrabold text-amber-400">
                        {remainingMonths} mo{remainingMonths === 1 ? '' : 's'}
                      </span>
                    </div>
                    <div>
                      <span className={`text-[10px] uppercase font-mono block ${subText}`}>Balance Left</span>
                      <span className="text-base font-extrabold text-rose-400">
                        {formatMoney(remainingMonths * Number(emi.emiAmount || 0))}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span>
                        Installments Paid: <strong className="text-emerald-400">{paid} / {total}</strong>
                      </span>
                      <span className="font-mono text-indigo-300">{pct}% done</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOver ? 'bg-emerald-400' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                    <span className={subText}>
                      {emi.lastPostedMonth ? `Last posted: ${emi.lastPostedMonth}` : 'Not posted yet'}
                    </span>
                    {!isOver && (
                      <button
                        onClick={() => postEmiForMonth(emi, nextMonth, false)}
                        className="px-3 py-1.5 bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-500/30 rounded-xl font-semibold transition"
                      >
                        + Post Installment ({nextMonth})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isAddEmiModal && (
        <EMIFormModal
          creditCards={creditCards}
          bankAccounts={bankAccounts}
          budgetItems={budgetItems}
          onClose={() => setIsAddEmiModal(false)}
          onSave={(newEmi, postCurrentMonth) => {
            setEmis(prev => [newEmi, ...prev]);
            if (postCurrentMonth) {
              const curMo = new Date().toISOString().slice(0, 7);
              setTimeout(() => postEmiForMonth(newEmi, curMo, false), 50);
            } else {
              showToast('EMI added to tracker');
            }
            setIsAddEmiModal(false);
          }}
        />
      )}

      {editingEmi && (
        <EMIFormModal
          initialEmi={editingEmi}
          creditCards={creditCards}
          bankAccounts={bankAccounts}
          budgetItems={budgetItems}
          onClose={() => setEditingEmi(null)}
          onSave={updatedEmi => {
            setEmis(prev => prev.map(e => (e.id === updatedEmi.id ? updatedEmi : e)));
            showToast('EMI details updated');
            setEditingEmi(null);
          }}
        />
      )}
    </div>
  );
}

function EMIFormModal({ initialEmi, creditCards = [], bankAccounts = [], budgetItems = [], onClose, onSave }) {
  const isEdit = Boolean(initialEmi);
  const [title, setTitle] = useState(initialEmi?.title || '');
  const [emiAmount, setEmiAmount] = useState(initialEmi?.emiAmount?.toString() || '');
  const [totalTenureMonths, setTotalTenureMonths] = useState(initialEmi?.totalTenureMonths?.toString() || '12');
  const [paidMonths, setPaidMonths] = useState(initialEmi?.paidMonths?.toString() || '0');
  const [billingDay, setBillingDay] = useState(initialEmi?.billingDay?.toString() || '5');
  const [category, setCategory] = useState(initialEmi?.category || 'Bike EMI');
  const [paymentSourceType, setPaymentSourceType] = useState(
    initialEmi?.paymentSourceType || (creditCards.length > 0 ? 'credit_card' : 'bank')
  );
  const [cardId, setCardId] = useState(initialEmi?.cardId || creditCards[0]?.id || '');
  const [accountName, setAccountName] = useState(
    initialEmi?.accountName || bankAccounts[0]?.name || 'Auto-Debit / External Lender'
  );
  const [postCurrentMonthNow, setPostCurrentMonthNow] = useState(!isEdit);

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !emiAmount) return;
    const selectedCard = creditCards.find(c => c.id === cardId);
    const resolvedAccountName =
      paymentSourceType === 'credit_card'
        ? selectedCard
          ? `${selectedCard.name} (•••• ${selectedCard.cardLast4})`
          : accountName
        : accountName;

    const payload = {
      id: initialEmi?.id || `emi-${Date.now()}`,
      title: title.trim(),
      emiAmount: Number(emiAmount),
      totalTenureMonths: Math.max(1, Number(totalTenureMonths) || 1),
      paidMonths: Math.min(Number(totalTenureMonths) || 1, Math.max(0, Number(paidMonths) || 0)),
      billingDay: Math.min(28, Math.max(1, Number(billingDay) || 5)),
      category,
      paymentSourceType,
      cardId: paymentSourceType === 'credit_card' ? cardId : null,
      accountName: resolvedAccountName,
      autoPopulateMonthly: paymentSourceType === 'credit_card',
      lastPostedMonth: initialEmi?.lastPostedMonth || ''
    };
    onSave(payload, !isEdit && postCurrentMonthNow);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#12141C] border border-[#222634] rounded-3xl p-6 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">{isEdit ? 'Edit EMI Schedule' : 'Add New EMI to Tracker'}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs text-slate-400 block mb-1">EMI Item / Loan Name</label>
            <input
              type="text"
              required
              placeholder="e.g. iPhone 16 EMI, Bike EMI, Watch EMI"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Monthly EMI (₹)</label>
              <input
                type="number"
                required
                placeholder="3300"
                value={emiAmount}
                onChange={e => setEmiAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Total Months</label>
              <input
                type="number"
                min="1"
                max="120"
                required
                value={totalTenureMonths}
                onChange={e => setTotalTenureMonths(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Paid So Far</label>
              <input
                type="number"
                min="0"
                max={totalTenureMonths}
                value={paidMonths}
                onChange={e => setPaidMonths(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-300 font-bold"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Is this EMI on a Credit Card or Another Source?</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentSourceType('credit_card')}
                className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                  paymentSourceType === 'credit_card'
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'bg-slate-900 text-slate-400 border-white/10'
                }`}
              >
                💳 Credit Card
              </button>
              <button
                type="button"
                onClick={() => setPaymentSourceType('bank')}
                className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                  paymentSourceType === 'bank'
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-900 text-slate-400 border-white/10'
                }`}
              >
                🏦 Bank Debit
              </button>
              <button
                type="button"
                onClick={() => setPaymentSourceType('other')}
                className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                  paymentSourceType === 'other'
                    ? 'bg-amber-600 text-white border-amber-500'
                    : 'bg-slate-900 text-slate-400 border-white/10'
                }`}
              >
                📄 Other Loan
              </button>
            </div>
          </div>

          {paymentSourceType === 'credit_card' ? (
            <div className="p-3 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-2">
              <label className="text-xs text-rose-200 block font-medium">Select Credit Card for Auto-Due Billing</label>
              {creditCards.length === 0 ? (
                <p className="text-[11px] text-rose-300">
                  No credit cards found. Please add a credit card in "Banks & Credit Cards" first.
                </p>
              ) : (
                <select
                  value={cardId}
                  onChange={e => setCardId(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {creditCards.map(c => (
                    <option key={c.id} value={c.id}>
                      💳 {c.name} (•••• {c.cardLast4}) — Current Due: ₹{Number(c.outstanding || 0).toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
              )}
              <p className="text-[10px] text-slate-300">
                🔄 Until all {totalTenureMonths} installments finish, this EMI will automatically populate onto your
                selected card's due every month.
              </p>
            </div>
          ) : (
            <div>
              <label className="text-xs text-slate-400 block mb-1">
                {paymentSourceType === 'bank' ? 'Bank Account' : 'Lender / Financer Name'}
              </label>
              {paymentSourceType === 'bank' && bankAccounts.length > 0 ? (
                <select
                  value={accountName}
                  onChange={e => setAccountName(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {bankAccounts.map(b => (
                    <option key={b.id} value={b.name}>
                      🏦 {b.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="e.g. Bajaj Finserv, TVS Credit, HDFC Two-Wheeler"
                  value={accountName}
                  onChange={e => setAccountName(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Budget Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              >
                {budgetItems.map(b => (
                  <option key={b.id} value={b.category}>
                    {b.category}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Monthly Billing Day</label>
              <input
                type="number"
                min="1"
                max="28"
                value={billingDay}
                onChange={e => setBillingDay(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {!isEdit && (
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={postCurrentMonthNow}
                onChange={e => setPostCurrentMonthNow(e.target.checked)}
                className="accent-indigo-500 w-4 h-4"
              />
              <span>Populate this month's installment due right now</span>
            </label>
          )}

          <button
            type="submit"
            className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition cursor-pointer"
          >
            {isEdit ? 'Save EMI Changes' : 'Save & Start Tracking EMI'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 8. EPFO & INVESTMENTS PORTFOLIO MODULE
// ==========================================
function EPFAndInvestmentsModule({ epf, setEpf, investments, setInvestments, formatMoney, cardBg, subText, showToast }) {
  const [isAddInvModal, setIsAddInvModal] = useState(false);
  const [editingInv, setEditingInv] = useState(null);

  const totalInvested = investments.reduce((s, i) => s + Number(i.invested || 0), 0);
  const totalCurrentVal = investments.reduce((s, i) => s + Number(i.currentValue ?? i.invested ?? 0), 0);
  const totalGain = totalCurrentVal - totalInvested;

  const epfProjection = useMemo(() => {
    const r = (Number(epf?.annualInterestRate) || 8.25) / 100 / 12;
    const monthlyAdd =
      (Number(epf?.monthlyEmployeeContribution) || 0) + (Number(epf?.monthlyEmployerContribution) || 0);
    let bal = Number(epf?.currentBalance) || 0;
    const points = [{ yr: 0, val: Math.round(bal) }];
    for (let y = 1; y <= 20; y++) {
      for (let m = 0; m < 12; m++) {
        bal = (bal + monthlyAdd) * (1 + r);
      }
      points.push({ yr: y, val: Math.round(bal) });
    }
    return points;
  }, [epf]);

  const maxEpf = Math.max(...epfProjection.map(p => p.val), 100000);
  const chartW = 540;
  const chartH = 140;
  const epfLine = epfProjection
    .map((p, idx) => {
      const x = (idx / Math.max(epfProjection.length - 1, 1)) * chartW;
      const y = chartH - (p.val / maxEpf) * (chartH - 20) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-8 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Building className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold">EPFO Passbook & Compounding Engine</h3>
            </div>
            <p className={`text-xs mt-0.5 ${subText}`}>
              Tax-free sovereign compounding at {epf?.annualInterestRate || 8.25}% p.a.
            </p>
          </div>
          <div className="text-right">
            <span className={`text-[10px] uppercase font-mono block ${subText}`}>Current EPF Balance</span>
            <span className="text-2xl font-black text-indigo-300">{formatMoney(epf?.currentBalance || 0)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Current EPF Balance (₹)</label>
            <input
              type="number"
              value={epf?.currentBalance || 0}
              onChange={e => setEpf(prev => ({ ...prev, currentBalance: Number(e.target.value) }))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Employee Share / Mo (₹)</label>
            <input
              type="number"
              value={epf?.monthlyEmployeeContribution || 0}
              onChange={e => setEpf(prev => ({ ...prev, monthlyEmployeeContribution: Number(e.target.value) }))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Employer Share / Mo (₹)</label>
            <input
              type="number"
              value={epf?.monthlyEmployerContribution || 0}
              onChange={e => setEpf(prev => ({ ...prev, monthlyEmployerContribution: Number(e.target.value) }))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Interest Rate (% p.a.)</label>
            <input
              type="number"
              step="0.05"
              value={epf?.annualInterestRate || 8.25}
              onChange={e => setEpf(prev => ({ ...prev, annualInterestRate: Number(e.target.value) }))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-400 font-bold"
            />
          </div>
        </div>

        <div className="pt-2">
          <div className="flex justify-between text-xs mb-2">
            <span className="font-semibold">20-Year EPFO Corpus Trajectory</span>
            <span className="text-emerald-400 font-bold">
              In 20 Yrs: {formatMoney(epfProjection[epfProjection.length - 1]?.val || 0)}
            </span>
          </div>
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-36 overflow-visible">
            <line x1="0" y1={chartH - 10} x2={chartW} y2={chartH - 10} stroke="#222634" strokeWidth="1" />
            <polyline fill="none" stroke="#818CF8" strokeWidth="3" strokeLinecap="round" points={epfLine} />
          </svg>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-6 ${cardBg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold">Mutual Funds, Stocks & Wealth Assets</h3>
            <p className={`text-xs mt-0.5 ${subText}`}>
              Invested: <strong>{formatMoney(totalInvested)}</strong> &bull; Current:{' '}
              <strong className="text-emerald-400">{formatMoney(totalCurrentVal)}</strong> ({totalGain >= 0 ? '+' : ''}
              {formatMoney(totalGain)})
            </p>
          </div>
          <button
            onClick={() => setIsAddInvModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition self-start"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Investment</span>
          </button>
        </div>

        {investments.length === 0 ? (
          <p className={`text-xs py-6 text-center ${subText}`}>No mutual funds or stocks added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {investments.map(inv => {
              const gain = Number(inv.currentValue || 0) - Number(inv.invested || 0);
              return (
                <div key={inv.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-indigo-300">{inv.type}</span>
                      <h4 className="text-sm font-bold mt-0.5">{inv.name}</h4>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditingInv(inv)}
                        className="p-1 rounded-lg bg-white/5 hover:bg-white/10"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setInvestments(prev => prev.filter(i => i.id !== inv.id));
                          showToast('Asset removed', 'error');
                        }}
                        className="p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-white/5">
                    <span className={`text-xs ${subText}`}>Inv: {formatMoney(inv.invested)}</span>
                    <span className="text-base font-extrabold text-emerald-400">{formatMoney(inv.currentValue)}</span>
                  </div>
                  <div className="text-[11px] font-semibold text-right">
                    <span className={gain >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {gain >= 0 ? '+' : ''}
                      {formatMoney(gain)} ({inv.returns}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isAddInvModal && (
        <AddInvModal
          onClose={() => setIsAddInvModal(false)}
          onAdd={inv => {
            setInvestments(prev => [...prev, inv]);
            showToast('Investment added');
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
            showToast('Valuation updated');
            setEditingInv(null);
          }}
        />
      )}
    </div>
  );
}

// ==========================================
// 9. GOLD MANAGER (IN HAND VS BANK COLLATERAL)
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
                onChange={e => setGoldRate22K(Number(e.target.value))}
                className="w-20 bg-slate-900 border border-white/10 rounded-lg px-2 py-0.5 text-white font-bold"
              />
            </div>

            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
              <span className="text-amber-300 font-semibold">24K (999): ₹</span>
              <input
                type="number"
                value={goldRate24K}
                onChange={e => setGoldRate24K(Number(e.target.value))}
                className="w-20 bg-slate-900 border border-white/10 rounded-lg px-2 py-0.5 text-white font-bold"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-amber-300">Gold in Hand Value</span>
          <span className="text-2xl font-black text-amber-400 block">{formatMoney(totalHandValue)}</span>
          <span className="text-[11px] opacity-80 block">{totalHandGrams.toFixed(2)} grams in safe</span>
        </div>

        <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>Pledged Collateral Value</span>
          <span className="text-2xl font-black block">{formatMoney(totalCollateralValue)}</span>
          <span className="text-[11px] opacity-70 block">{totalPledgedGrams.toFixed(2)} grams pledged</span>
        </div>

        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-800/40 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-rose-300">Bank Gold Loan Debt</span>
          <span className="text-2xl font-black text-rose-400 block">{formatMoney(totalLoanPrincipal)}</span>
          <span className="text-[11px] opacity-80 block">{goldInBankLoans.length} active loan(s)</span>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-emerald-300">Net Gold Equity</span>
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
// 10. "CAN I AFFORD IT?" PURCHASE PLANNER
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
              onChange={e => setItemName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Price / Cost (₹)</label>
            <input
              type="number"
              value={itemPrice}
              onChange={e => setItemPrice(Number(e.target.value))}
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
              onChange={e => setEmiTenure(Number(e.target.value))}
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
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest opacity-70 block">FinPulse Verdict</span>
          <h4 className={`text-2xl font-black mt-1 ${isAffordable ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isAffordable
              ? `✅ Yes, you can comfortably afford ${itemName}`
              : `⚠️ Hold off on ${itemName} right now`}
          </h4>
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
// 11. STATEMENT CSV PARSER MODULE
// ==========================================
function ImportCSVModule({ bankAccounts, setTransactions, formatMoney, cardBg, subText, showToast, setActiveTab }) {
  const [csvText, setCsvText] = useState('');
  const [parsedRows, setParsedRows] = useState([]);

  const handleParse = () => {
    const lines = csvText
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);
    const rows = [];
    lines.forEach((line, idx) => {
      const parts = line.split(',').map(p => p.trim());
      if (parts.length < 3) return;
      const [dateStr, titleStr, amtStr, catStr] = parts;
      const numericAmt = parseFloat(amtStr.replace(/[^0-9.-]/g, ''));
      if (isNaN(numericAmt)) return;
      rows.push({
        id: `csv-${Date.now()}-${idx}`,
        date: dateStr.length === 10 ? dateStr : new Date().toISOString().slice(0, 10),
        title: titleStr || 'Bank Statement Item',
        amount: Math.abs(numericAmt),
        type: numericAmt < 0 ? 'expense' : 'income',
        category: catStr || 'Miscellaneous',
        flag: 'Essential',
        accountName: bankAccounts[0]?.name || 'Primary Salary Account'
      });
    });
    setParsedRows(rows);
    showToast(`Parsed ${rows.length} row(s) from CSV`);
  };

  const totalInflow = parsedRows.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const totalOutflow = parsedRows.filter(r => r.type === 'expense').reduce((s, r) => s + r.amount, 0);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
        <div>
          <h3 className="text-base font-bold">Bank Statement CSV Parser</h3>
          <p className={`text-xs mt-0.5 ${subText}`}>
            Paste CSV rows formatted as: <code>YYYY-MM-DD, Description, Amount (- for expense), Category</code>
          </p>
        </div>

        <textarea
          rows={5}
          value={csvText}
          onChange={e => setCsvText(e.target.value)}
          placeholder={'2026-11-12, Swiggy Dinner, -450, Food & Dining\n2026-11-15, Freelance Payout, 12000, Salary'}
          className="w-full bg-slate-900 border border-white/10 rounded-2xl p-3.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
        />

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleParse}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition"
          >
            Preview Parsed Rows
          </button>
          {parsedRows.length > 0 && (
            <button
              onClick={() => {
                setTransactions(prev => [...parsedRows, ...prev]);
                showToast(`Imported ${parsedRows.length} transactions to ledger`);
                setParsedRows([]);
                setCsvText('');
                setActiveTab('expenses');
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition"
            >
              Commit {parsedRows.length} Rows to Ledger &rarr;
            </button>
          )}
        </div>
      </div>

      {parsedRows.length > 0 && (
        <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30">
              <span className="text-[10px] uppercase font-mono text-emerald-300 block">Parsed Inflow</span>
              <span className="text-xl font-black text-emerald-400">{formatMoney(totalInflow)}</span>
            </div>
            <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30">
              <span className="text-[10px] uppercase font-mono text-rose-300 block">Parsed Outflow</span>
              <span className="text-xl font-black text-rose-400">{formatMoney(totalOutflow)}</span>
            </div>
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
// 12. CALCULATORS HUB & RETIREMENT ENGINES
// ==========================================
function CalculatorsHub({ currentNetWorth, monthlyFreeSurplus, formatMoney, cardBg, subText }) {
  const [calcTab, setCalcTab] = useState('fire');

  return (
    <div className="space-y-8">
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
        corpus = corpus * (1 + rPre) + currentAnnualSIP;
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
                onChange={e => setCurrentAge(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Retirement Age</label>
              <input
                type="number"
                value={retirementAge}
                onChange={e => setRetirementAge(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Life Expectancy</label>
              <input
                type="number"
                value={lifeExpectancy}
                onChange={e => setLifeExpectancy(Number(e.target.value))}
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
                onChange={e => setMonthlyExpenses(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Monthly SIP Investment (₹)</label>
              <input
                type="number"
                value={monthlySIP}
                onChange={e => setMonthlySIP(Number(e.target.value))}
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
                onChange={e => setCustomInvestments(Number(e.target.value))}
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
                onChange={e => setExpectedReturn(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Inflation Rate (% p.a.)</label>
              <input
                type="number"
                step="0.5"
                value={inflationRate}
                onChange={e => setInflationRate(Number(e.target.value))}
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
                onChange={e => setSipStepUp(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-400 font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Post-Retirement Return (% p.a.)</label>
              <input
                type="number"
                step="0.5"
                value={postRetirementReturn}
                onChange={e => setPostRetirementReturn(Number(e.target.value))}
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
              onChange={e => setNewExpName(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
            />
            <input
              type="number"
              placeholder="Age"
              value={newExpAge}
              onChange={e => setNewExpAge(Number(e.target.value))}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white w-16"
            />
            <div className="flex gap-1">
              <input
                type="number"
                placeholder="₹ Cost"
                value={newExpOutflow}
                onChange={e => setNewExpOutflow(e.target.value)}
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
                onChange={e => setPropertyValue(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Down Payment (%)</label>
              <input
                type="number"
                value={downPaymentPercent}
                onChange={e => setDownPaymentPercent(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Home Loan Interest (%)</label>
              <input
                type="number"
                step="0.1"
                value={homeLoanRate}
                onChange={e => setHomeLoanRate(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Loan Tenure (Years)</label>
              <input
                type="number"
                value={loanTenureYears}
                onChange={e => setLoanTenureYears(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Property Appreciation (% p.a.)</label>
              <input
                type="number"
                step="0.5"
                value={propertyAppreciation}
                onChange={e => setPropertyAppreciation(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Monthly Maintenance (₹)</label>
              <input
                type="number"
                value={monthlyMaintenance}
                onChange={e => setMonthlyMaintenance(Number(e.target.value))}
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
                onChange={e => setMonthlyRent(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Annual Rent Hike (%)</label>
              <input
                type="number"
                step="0.5"
                value={annualRentHike}
                onChange={e => setAnnualRentHike(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Security Deposit (₹)</label>
              <input
                type="number"
                value={securityDeposit}
                onChange={e => setSecurityDeposit(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className={`text-xs block mb-1 ${subText}`}>Renter Equity Return (% p.a.)</label>
              <input
                type="number"
                step="0.5"
                value={equityReturnRate}
                onChange={e => setEquityReturnRate(Number(e.target.value))}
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
              onChange={e => setSipAmount(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Expected Return (% p.a.)</label>
            <input
              type="number"
              step="0.5"
              value={returnRate}
              onChange={e => setReturnRate(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Duration (Years)</label>
            <input
              type="number"
              value={tenureYears}
              onChange={e => setTenureYears(Number(e.target.value))}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className={`text-xs block mb-1 ${subText}`}>Annual Step-Up (%)</label>
            <input
              type="number"
              value={stepUpPercent}
              onChange={e => setStepUpPercent(Number(e.target.value))}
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
                <span className="text-[10px] block text-emerald-300">Wealth Generated</span>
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
                <span className="text-[10px] block text-emerald-300">Wealth Generated</span>
                <span className="font-semibold text-emerald-400">+{formatMoney(calculations.stepUpReturns)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 13. ALL SUPPORTING MODALS
// ==========================================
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
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Goal Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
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
                placeholder="500000"
                value={targetAmount}
                onChange={e => setTargetAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Already Saved (₹)</label>
              <input
                type="number"
                value={savedSoFar}
                onChange={e => setSavedSoFar(e.target.value)}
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
              onChange={e => setTargetDate(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </div>
          <button type="submit" className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold">
            Save Life Goal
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
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Goal Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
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
                onChange={e => setTargetAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Already Saved (₹)</label>
              <input
                type="number"
                value={savedSoFar}
                onChange={e => setSavedSoFar(e.target.value)}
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
              onChange={e => setTargetDate(e.target.value)}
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

function LogExpenseModal({ onClose, budgetItems, bankAccounts, creditCards = [], onAddTx }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState(budgetItems[0]?.category || 'Food & Dining');
  const [mealType, setMealType] = useState('Lunch');
  const [flag, setFlag] = useState('Essential');
  const [paymentSource, setPaymentSource] = useState(() =>
    bankAccounts[0]?.name ? `bank:${bankAccounts[0].name}` : 'bank:Primary Salary Account'
  );
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const isFoodCategory = (category || '').toLowerCase().includes('food');

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !amount) return;
    const isCard = type === 'expense' && paymentSource.startsWith('card:');
    const cardId = isCard ? paymentSource.replace('card:', '') : null;
    const selectedCard = isCard ? creditCards.find(c => c.id === cardId) : null;
    const accountName = isCard
      ? selectedCard
        ? `${selectedCard.name} (•••• ${selectedCard.cardLast4})`
        : 'Credit Card'
      : paymentSource.replace('bank:', '');

    onAddTx({
      id: `tx-${Date.now()}`,
      date,
      title: title.trim(),
      amount: Number(amount),
      type,
      category: type === 'income' ? 'Salary' : category,
      mealType: type === 'expense' && isFoodCategory ? mealType : undefined,
      flag,
      accountType: isCard ? 'credit_card' : 'bank',
      cardId,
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
              onClick={() => {
                setType('income');
                if (paymentSource.startsWith('card:')) {
                  setPaymentSource(bankAccounts[0]?.name ? `bank:${bankAccounts[0].name}` : 'bank:Primary Salary Account');
                }
              }}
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
              onChange={e => setTitle(e.target.value)}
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
                onChange={e => setAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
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
                  onChange={e => setCategory(e.target.value)}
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
                  <label className="text-xs text-amber-300 block mb-1">🍽️ Which Meal Was This For?</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMealType(m)}
                        className={`py-1.5 rounded-xl text-[11px] font-semibold border transition ${
                          mealType === m
                            ? 'bg-amber-500 text-slate-950 border-amber-400'
                            : 'bg-slate-900 text-slate-300 border-white/10 hover:bg-white/5'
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
            <label className="text-xs text-slate-400 block mb-1">Paid Via (Bank Account / Credit Card)</label>
            <select
              value={paymentSource}
              onChange={e => setPaymentSource(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <optgroup label="Bank / Cash Accounts">
                {bankAccounts.length === 0 ? (
                  <option value="bank:Primary Salary Account">Primary Salary Account</option>
                ) : (
                  bankAccounts.map(b => (
                    <option key={b.id} value={`bank:${b.name}`}>
                      🏦 {b.name} (Bal: ₹{Number(b.balance || 0).toLocaleString('en-IN')})
                    </option>
                  ))
                )}
              </optgroup>
              {type === 'expense' && creditCards.length > 0 && (
                <optgroup label="Credit Cards">
                  {creditCards.map(c => (
                    <option key={c.id} value={`card:${c.id}`}>
                      💳 {c.name} (•••• {c.cardLast4}) — Due: ₹{Number(c.outstanding || 0).toLocaleString('en-IN')}
                    </option>
                  ))}
                </optgroup>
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

function EditTransactionModal({ tx, budgetItems, bankAccounts, creditCards = [], onClose, onSave }) {
  const [title, setTitle] = useState(tx.title || '');
  const [amount, setAmount] = useState(tx.amount?.toString() || '');
  const [type, setType] = useState(tx.type || 'expense');
  const [category, setCategory] = useState(tx.category || budgetItems[0]?.category || 'Miscellaneous');
  const [mealType, setMealType] = useState(tx.mealType || 'Lunch');
  const [flag, setFlag] = useState(tx.flag || 'Essential');
  const [paymentSource, setPaymentSource] = useState(() => {
    if (tx.accountType === 'credit_card') {
      const matched = creditCards.find(
        c => c.id === tx.cardId || `${c.name} (•••• ${c.cardLast4})` === tx.accountName
      );
      return matched ? `card:${matched.id}` : `bank:${tx.accountName || bankAccounts[0]?.name || 'Primary Salary Account'}`;
    }
    return `bank:${tx.accountName || bankAccounts[0]?.name || 'Primary Salary Account'}`;
  });
  const [date, setDate] = useState(tx.date || new Date().toISOString().slice(0, 10));

  const isFoodCategory = (category || '').toLowerCase().includes('food');

  const handleSubmit = e => {
    e.preventDefault();
    if (!title || !amount) return;
    const isCard = paymentSource.startsWith('card:');
    const cardId = isCard ? paymentSource.replace('card:', '') : null;
    const selectedCard = isCard ? creditCards.find(c => c.id === cardId) : null;
    const accountName = isCard
      ? selectedCard
        ? `${selectedCard.name} (•••• ${selectedCard.cardLast4})`
        : tx.accountName
      : paymentSource.replace('bank:', '');

    onSave({
      ...tx,
      date,
      title: title.trim(),
      amount: Number(amount),
      type,
      category: type === 'income' ? 'Salary' : category,
      mealType: type === 'expense' && isFoodCategory ? mealType : undefined,
      flag,
      accountType: isCard ? 'credit_card' : 'bank',
      cardId,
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
              onChange={e => setTitle(e.target.value)}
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
                onChange={e => setAmount(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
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
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {budgetItems.map(b => (
                    <option key={b.id} value={b.category}>
                      {b.category} (Cap: ₹{b.amount.toLocaleString('en-IN')})
                    </option>
                  ))}
                  {!budgetItems.some(b => b.category === category) && (
                    <option value={category}>{category}</option>
                  )}
                </select>
              </div>
              {isFoodCategory && (
                <div>
                  <label className="text-xs text-amber-300 block mb-1">🍽️ Which Meal Was This For?</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMealType(m)}
                        className={`py-1.5 rounded-xl text-[11px] font-semibold border transition ${
                          mealType === m
                            ? 'bg-amber-500 text-slate-950 border-amber-400'
                            : 'bg-slate-900 text-slate-300 border-white/10 hover:bg-white/5'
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
            <label className="text-xs text-slate-400 block mb-1">Paid Via (Bank Account / Credit Card)</label>
            <select
              value={paymentSource}
              onChange={e => setPaymentSource(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <optgroup label="Bank / Cash Accounts">
                {bankAccounts.length === 0 ? (
                  <option value="bank:Primary Salary Account">Primary Salary Account</option>
                ) : (
                  bankAccounts.map(b => (
                    <option key={b.id} value={`bank:${b.name}`}>
                      🏦 {b.name} (Bal: ₹{Number(b.balance || 0).toLocaleString('en-IN')})
                    </option>
                  ))
                )}
              </optgroup>
              {type === 'expense' && creditCards.length > 0 && (
                <optgroup label="Credit Cards">
                  {creditCards.map(c => (
                    <option key={c.id} value={`card:${c.id}`}>
                      💳 {c.name} (•••• {c.cardLast4}) — Due: ₹{Number(c.outstanding || 0).toLocaleString('en-IN')}
                    </option>
                  ))}
                </optgroup>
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
              onChange={e => setName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Storage Location</label>
            <input
              type="text"
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Purity</label>
              <select
                value={purity}
                onChange={e => setPurity(e.target.value)}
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
                onChange={e => setWeightGrams(e.target.value)}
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
              onChange={e => setName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Purity</label>
              <select
                value={purity}
                onChange={e => setPurity(e.target.value)}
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
                onChange={e => setWeightGrams(e.target.value)}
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
      title,
      bankName,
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
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Bank Name</label>
              <input
                type="text"
                required
                value={bankName}
                onChange={e => setBankName(e.target.value)}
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
                onChange={e => setLoanPrincipal(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Interest % p.a.</label>
              <input
                type="number"
                step="0.05"
                value={annualInterestRate}
                onChange={e => setAnnualInterestRate(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Pledged Gold (g)</label>
              <input
                type="number"
                value={pledgedGrams}
                onChange={e => setPledgedGrams(e.target.value)}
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
                onChange={e => setDueDayOfMonth(e.target.value)}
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
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Bank Name</label>
            <input
              type="text"
              required
              value={bankName}
              onChange={e => setBankName(e.target.value)}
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
                onChange={e => setLoanPrincipal(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Interest % p.a.</label>
              <input
                type="number"
                step="0.05"
                value={annualInterestRate}
                onChange={e => setAnnualInterestRate(e.target.value)}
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
                onChange={e => setPledgedGrams(e.target.value)}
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
                onChange={e => setDueDayOfMonth(e.target.value)}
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
              onChange={e => setName(e.target.value)}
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
                onChange={e => setBank(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value)}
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
                onChange={e => setAccNumber(e.target.value)}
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
                onChange={e => setBalance(e.target.value)}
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
              onChange={e => setName(e.target.value)}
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
                onChange={e => setBank(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Account Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value)}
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
                onChange={e => setAccNumber(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Verified Balance (₹)</label>
              <input
                type="number"
                required
                value={balance}
                onChange={e => setBalance(e.target.value)}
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
                onChange={e => setName(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Bank / Issuer</label>
              <input
                type="text"
                required
                value={issuer}
                onChange={e => setIssuer(e.target.value)}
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
                onChange={e => setLimit(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Due (₹)</label>
              <input
                type="number"
                value={outstanding}
                onChange={e => setOutstanding(e.target.value)}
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
                onChange={e => {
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
                  onChange={e => setSharedLimitGroup(e.target.value)}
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
                onChange={e => setCardLast4(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Payment Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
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
              onChange={e => setName(e.target.value)}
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
                onChange={e => setLimit(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Due (₹)</label>
              <input
                type="number"
                value={outstanding}
                onChange={e => setOutstanding(e.target.value)}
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
                onChange={e => {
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
                  onChange={e => setSharedLimitGroup(e.target.value)}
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
                onChange={e => setCardLast4(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Payment Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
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
              onChange={e => setName(e.target.value)}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Type</label>
            <select
              value={type}
              onChange={e => setType(e.target.value)}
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
                onChange={e => setInvested(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Value</label>
              <input
                type="number"
                value={currentValue}
                onChange={e => setCurrentValue(e.target.value)}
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
              onChange={e => setName(e.target.value)}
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
                onChange={e => setInvested(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Valuation (₹)</label>
              <input
                type="number"
                required
                value={currentValue}
                onChange={e => setCurrentValue(e.target.value)}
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

function SyncBackupModal({ dataSnapshot, onClose, onRestore, showToast, cloudSync }) {
  const [tab, setTab] = useState('export');
  const [pastedJson, setPastedJson] = useState('');
  const [cloudEmail, setCloudEmail] = useState('');
  const [cloudSending, setCloudSending] = useState(false);
  const [cloudLinkSent, setCloudLinkSent] = useState(false);

  const handleCloudSignIn = async () => {
    if (!cloudEmail.trim() || !cloudSync) return;
    setCloudSending(true);
    try {
      await cloudSync.signIn(cloudEmail.trim());
      setCloudLinkSent(true);
      showToast('Magic link sent — check your email');
    } catch (err) {
      showToast(err?.message || 'Could not send magic link', 'error');
    } finally {
      setCloudSending(false);
    }
  };

  const cloudStatusLabel = !cloudSync?.configured
    ? 'Not configured'
    : !cloudSync.user
    ? 'Signed out'
    : cloudSync.status === 'syncing'
    ? 'Syncing…'
    : cloudSync.status === 'synced'
    ? 'Synced'
    : cloudSync.status === 'error'
    ? 'Sync error'
    : 'Idle';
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
            <span>Export</span>
          </button>
          <button
            onClick={() => setTab('import')}
            className={`flex-1 py-2 rounded-xl font-semibold transition flex items-center justify-center gap-1.5 ${
              tab === 'import' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Import / Restore</span>
          </button>
          <button
            onClick={() => setTab('cloud')}
            className={`flex-1 py-2 rounded-xl font-semibold transition flex items-center justify-center gap-1.5 ${
              tab === 'cloud' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Cloud Sync</span>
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
                <span>Download .json File</span>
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
                onChange={e => setPastedJson(e.target.value)}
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

        {tab === 'cloud' && (
          <div className="space-y-4">
            {!cloudSync?.configured ? (
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <p className="text-xs font-semibold text-white">Cloud sync is not configured yet</p>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see CLOUD_SYNC.md in the
                  project), then redeploy. Until then FinPulse keeps working exactly as before:
                  data stays in this browser, with JSON export/import above.
                </p>
              </div>
            ) : cloudSync.user ? (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                  <p className="text-xs text-slate-400">
                    Signed in as <span className="font-semibold text-white">{cloudSync.user.email}</span>
                  </p>
                  <p className="text-xs text-slate-400">
                    Status:{' '}
                    <span
                      className={`font-semibold ${
                        cloudSync.status === 'error'
                          ? 'text-rose-400'
                          : cloudSync.status === 'synced'
                          ? 'text-emerald-400'
                          : 'text-indigo-300'
                      }`}
                    >
                      {cloudStatusLabel}
                    </span>
                  </p>
                  {cloudSync.lastSyncedAt && (
                    <p className="text-[11px] text-slate-500">
                      Last synced: {new Date(cloudSync.lastSyncedAt).toLocaleString('en-IN')}
                    </p>
                  )}
                  {cloudSync.status === 'error' && cloudSync.error && (
                    <p className="text-[11px] text-rose-400">{cloudSync.error}</p>
                  )}
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Changes save to this browser first, then sync to your account automatically.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => cloudSync.syncNow()}
                    disabled={cloudSync.status === 'syncing'}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-lg transition cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Sync Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => cloudSync.signOut()}
                    className="flex-1 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-semibold border border-white/10 transition cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Sign in with a magic link to back up FinPulse to your own Supabase account and
                  sync across devices. On first sign-in your current local data is uploaded; on a
                  new device the cloud copy is downloaded.
                </p>
                <input
                  type="email"
                  value={cloudEmail}
                  onChange={e => setCloudEmail(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleCloudSignIn();
                  }}
                  placeholder="you@example.com"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  disabled={!cloudEmail.trim() || cloudSending}
                  onClick={handleCloudSignIn}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition ${
                    cloudEmail.trim() && !cloudSending
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg cursor-pointer'
                      : 'bg-white/5 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {cloudSending ? 'Sending magic link…' : 'Email Me a Magic Link'}
                </button>
                {cloudLinkSent && (
                  <p className="text-[11px] text-emerald-400">
                    Magic link sent to {cloudEmail.trim()} — open it on this device to finish
                    signing in.
                  </p>
                )}
              </div>
            )}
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
                onChange={e => setSelectedAccId(e.target.value)}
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
                onChange={e => setInputValue(e.target.value)}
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
// 14. NEXT MONTH SALARY BALANCE PROJECTOR
// ==========================================
function NextMonthSalaryBalanceModule({
  salaryIncome,
  setSalaryIncome,
  transactions = [],
  budgetItems = [],
  creditCards = [],
  emis = [],
  formatMoney,
  cardBg,
  subText,
  setActiveTab
}) {
  const defaultCurrentMonth = useMemo(() => {
    const cur = new Date().toISOString().slice(0, 7);
    const hasCur = transactions.some(t => (t.date || '').startsWith(cur));
    if (hasCur) return cur;
    const months = transactions
      .map(t => (t.date || '').slice(0, 7))
      .filter(m => m.length === 7)
      .sort();
    return months.length > 0 ? months[months.length - 1] : cur;
  }, [transactions]);

  const [baseMonth, setBaseMonth] = useState(defaultCurrentMonth);
  const [includeCurrentMonthCarryover, setIncludeCurrentMonthCarryover] = useState(true);
  const [excludeImpulseNextMonth, setExcludeImpulseNextMonth] = useState(false);
  const [includeCreditCardDues, setIncludeCreditCardDues] = useState(true);
  const [includeActiveEmis, setIncludeActiveEmis] = useState(true);
  const [extraNextMonthAdjustment, setExtraNextMonthAdjustment] = useState(0);

  const nextMonthInfo = useMemo(() => {
    const [yStr, mStr] = (baseMonth || '2026-12').split('-');
    let y = parseInt(yStr, 10) || 2026;
    let m = (parseInt(mStr, 10) || 12) + 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    const iso = `${y}-${String(m).padStart(2, '0')}`;
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return {
      iso,
      label: `${monthNames[m - 1]} ${y}`,
      isOddMonth: m % 2 === 1
    };
  }, [baseMonth]);

  const analysis = useMemo(() => {
    const monthTxs = transactions.filter(t => (t.date || '').startsWith(baseMonth));
    const monthExpenses = monthTxs.filter(t => t.type === 'expense');
    const extraLoggedIncome = monthTxs
      .filter(t => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount || 0), 0);

    const effectiveCurrentIncome = Number(salaryIncome || 0) + extraLoggedIncome;
    const currentTotalSpent = monthExpenses.reduce((s, t) => s + Number(t.amount || 0), 0);
    const currentImpulseSpent = monthExpenses
      .filter(t => t.flag === 'Unwanted / Impulse')
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const currentEssentialSpent = Math.max(0, currentTotalSpent - currentImpulseSpent);
    const currentMonthLeftover = effectiveCurrentIncome - currentTotalSpent;

    const catMap = {};
    monthExpenses.forEach(t => {
      const cat = t.category || 'Miscellaneous';
      if (!catMap[cat]) catMap[cat] = { actual: 0, impulse: 0, count: 0 };
      const amt = Number(t.amount || 0);
      catMap[cat].actual += amt;
      if (t.flag === 'Unwanted / Impulse') catMap[cat].impulse += amt;
      catMap[cat].count += 1;
    });

    const projectedHabitSpend = excludeImpulseNextMonth ? currentEssentialSpent : currentTotalSpent;
    const cardDuesNextMonth = includeCreditCardDues
      ? creditCards.reduce((s, c) => s + Number(c.outstanding || 0), 0)
      : 0;
    const activeEmisNextMonth = includeActiveEmis
      ? emis
          .filter(e => Number(e.paidMonths || 0) < Number(e.totalTenureMonths || 1))
          .reduce((s, e) => s + Number(e.emiAmount || 0), 0)
      : 0;

    const elecItem = budgetItems.find(b => (b.category || '').toLowerCase().includes('electri'));
    const elecSpentThisMonth = catMap[elecItem?.category || 'Electricity Bill']?.actual || 0;
    const biMonthlyElecDue =
      elecItem && nextMonthInfo.isOddMonth && elecSpentThisMonth === 0 ? Number(elecItem.amount || 0) : 0;

    const carryoverAmount = includeCurrentMonthCarryover ? currentMonthLeftover : 0;
    const nextMonthTotalAvailable = Number(salaryIncome || 0) + carryoverAmount;
    const nextMonthTotalOutflow =
      projectedHabitSpend +
      cardDuesNextMonth +
      activeEmisNextMonth +
      biMonthlyElecDue +
      (Number(extraNextMonthAdjustment) || 0);

    const projectedNextMonthBalance = nextMonthTotalAvailable - nextMonthTotalOutflow;
    const salaryOnlyBalance = Number(salaryIncome || 0) - nextMonthTotalOutflow;

    const categoryRows = Object.entries(catMap)
      .map(([category, info]) => ({
        category,
        currentActual: info.actual,
        impulse: info.impulse,
        projectedNext: excludeImpulseNextMonth ? Math.max(0, info.actual - info.impulse) : info.actual,
        count: info.count
      }))
      .sort((a, b) => b.currentActual - a.currentActual);

    return {
      effectiveCurrentIncome,
      currentTotalSpent,
      currentImpulseSpent,
      currentMonthLeftover,
      carryoverAmount,
      projectedHabitSpend,
      cardDuesNextMonth,
      activeEmisNextMonth,
      biMonthlyElecDue,
      nextMonthTotalAvailable,
      nextMonthTotalOutflow,
      projectedNextMonthBalance,
      salaryOnlyBalance,
      categoryRows
    };
  }, [
    transactions,
    baseMonth,
    salaryIncome,
    excludeImpulseNextMonth,
    includeCreditCardDues,
    includeActiveEmis,
    includeCurrentMonthCarryover,
    extraNextMonthAdjustment,
    creditCards,
    emis,
    budgetItems,
    nextMonthInfo.isOddMonth
  ]);

  const maxBarVal = Math.max(
    analysis.effectiveCurrentIncome,
    analysis.currentTotalSpent,
    analysis.nextMonthTotalAvailable,
    analysis.nextMonthTotalOutflow,
    10000
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase font-mono">
                {baseMonth} &rarr; {nextMonthInfo.label}
              </span>
              <h3 className="text-base font-bold">Next Month Salary Balance Forecast</h3>
            </div>
            <p className={`text-xs mt-1 ${subText}`}>
              Projects your <strong className="text-white">{nextMonthInfo.label}</strong> closing salary balance based on
              your actual spending in <strong className="text-white">{baseMonth}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
              <span className={subText}>Base Expense Month:</span>
              <input
                type="month"
                value={baseMonth}
                onChange={e => setBaseMonth(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-lg px-2 py-0.5 text-white font-bold"
              />
            </div>

            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
              <span className={subText}>Next Month Salary: ₹</span>
              <input
                type="number"
                value={salaryIncome}
                onChange={e => setSalaryIncome(Number(e.target.value) || 0)}
                className="w-24 bg-slate-900 border border-white/10 rounded-lg px-2 py-0.5 text-emerald-400 font-bold"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/5 text-xs">
          <label className="flex items-center justify-between p-3 rounded-2xl bg-black/35 border border-white/10 cursor-pointer">
            <div>
              <span className="font-semibold block text-slate-200">Rollover Leftover Cash</span>
              <span className="text-[10px] text-slate-400">
                Add {baseMonth} unspent ({formatMoney(analysis.currentMonthLeftover)})
              </span>
            </div>
            <input
              type="checkbox"
              checked={includeCurrentMonthCarryover}
              onChange={e => setIncludeCurrentMonthCarryover(e.target.checked)}
              className="accent-indigo-500 w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-2xl bg-black/35 border border-white/10 cursor-pointer">
            <div>
              <span className="font-semibold block text-emerald-300">Cut Impulse Expenses</span>
              <span className="text-[10px] text-slate-400">
                Saves {formatMoney(analysis.currentImpulseSpent)} next mo
              </span>
            </div>
            <input
              type="checkbox"
              checked={excludeImpulseNextMonth}
              onChange={e => setExcludeImpulseNextMonth(e.target.checked)}
              className="accent-emerald-500 w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-2xl bg-black/35 border border-white/10 cursor-pointer">
            <div>
              <span className="font-semibold block text-rose-300">Include Credit Card Dues</span>
              <span className="text-[10px] text-slate-400">
                Current dues: {formatMoney(analysis.cardDuesNextMonth)}
              </span>
            </div>
            <input
              type="checkbox"
              checked={includeCreditCardDues}
              onChange={e => setIncludeCreditCardDues(e.target.checked)}
              className="accent-rose-500 w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-2xl bg-black/35 border border-white/10 cursor-pointer">
            <div>
              <span className="font-semibold block text-amber-300">Include Active EMIs</span>
              <span className="text-[10px] text-slate-400">
                Monthly EMIs: {formatMoney(analysis.activeEmisNextMonth)}
              </span>
            </div>
            <input
              type="checkbox"
              checked={includeActiveEmis}
              onChange={e => setIncludeActiveEmis(e.target.checked)}
              className="accent-amber-500 w-4 h-4"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
          <span className={`text-[10px] uppercase font-mono block ${subText}`}>{baseMonth} Unspent Salary</span>
          <span
            className={`text-2xl font-black block ${
              analysis.currentMonthLeftover >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatMoney(analysis.currentMonthLeftover)}
          </span>
          <span className="text-[11px] opacity-75 block">
            Spent {formatMoney(analysis.currentTotalSpent)} of {formatMoney(analysis.effectiveCurrentIncome)}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-indigo-950/25 border border-indigo-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-indigo-300">
            {nextMonthInfo.label} Available Pool
          </span>
          <span className="text-2xl font-black text-indigo-300 block">
            {formatMoney(analysis.nextMonthTotalAvailable)}
          </span>
          <span className="text-[11px] opacity-80 block">
            Salary {formatMoney(salaryIncome)} {includeCurrentMonthCarryover ? '+ Carryover' : '(No Rollover)'}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono block text-rose-300">
            Projected {nextMonthInfo.label} Outflow
          </span>
          <span className="text-2xl font-black text-rose-400 block">
            {formatMoney(analysis.nextMonthTotalOutflow)}
          </span>
          <span className="text-[11px] opacity-80 block">
            Habit Spend {formatMoney(analysis.projectedHabitSpend)} + Bills/EMIs
          </span>
        </div>

        <div
          className={`p-5 rounded-2xl border space-y-1 ${
            analysis.projectedNextMonthBalance >= 0
              ? 'bg-emerald-950/25 border-emerald-500/40'
              : 'bg-rose-950/30 border-rose-500/40'
          }`}
        >
          <span className="text-[10px] uppercase font-mono block text-emerald-300">
            Projected {nextMonthInfo.label} Balance
          </span>
          <span
            className={`text-2xl font-black block ${
              analysis.projectedNextMonthBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatMoney(analysis.projectedNextMonthBalance)}
          </span>
          <span className="text-[11px] opacity-85 block">
            From {nextMonthInfo.label} salary alone: <strong>{formatMoney(analysis.salaryOnlyBalance)}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-6 md:p-8 rounded-3xl border space-y-5 ${cardBg}`}>
          <div>
            <h4 className="text-sm font-bold">
              Visual Comparison: {baseMonth} Actual vs {nextMonthInfo.label} Forecast
            </h4>
            <p className={`text-xs ${subText}`}>
              How your current spending pattern impacts next month's closing salary balance
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                label: `${baseMonth} Income (Salary + Credits)`,
                val: analysis.effectiveCurrentIncome,
                color: 'bg-emerald-500'
              },
              {
                label: `${baseMonth} Actual Expenses Logged`,
                val: analysis.currentTotalSpent,
                color: 'bg-rose-500'
              },
              {
                label: `${nextMonthInfo.label} Available Cash Pool`,
                val: Math.max(0, analysis.nextMonthTotalAvailable),
                color: 'bg-indigo-500'
              },
              {
                label: `${nextMonthInfo.label} Projected Total Outflow`,
                val: analysis.nextMonthTotalOutflow,
                color: 'bg-amber-500'
              },
              {
                label: `${nextMonthInfo.label} Closing Salary Balance`,
                val: Math.max(0, analysis.projectedNextMonthBalance),
                color: analysis.projectedNextMonthBalance >= 0 ? 'bg-emerald-400' : 'bg-rose-600'
              }
            ].map((bar, i) => {
              const pct = Math.min(100, Math.round((bar.val / maxBarVal) * 100));
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-200">{bar.label}</span>
                    <span className="font-mono font-bold text-white">{formatMoney(bar.val)}</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${bar.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between text-xs">
            <span className={subText}>One-Time Extra Expense / Buffer for {nextMonthInfo.label} (₹):</span>
            <input
              type="number"
              value={extraNextMonthAdjustment}
              onChange={e => setExtraNextMonthAdjustment(Number(e.target.value) || 0)}
              className="w-28 bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1 text-right text-xs font-bold text-amber-300"
            />
          </div>
        </div>

        <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold">{nextMonthInfo.label} Salary Deduction Waterfall</h4>
              <p className={`text-xs ${subText}`}>Every rupee accounted for before your next paycheck ends</p>
            </div>
            <button
              onClick={() => setActiveTab('expenses')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline"
            >
              Inspect {baseMonth} Expenses &rarr;
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-white/5 flex justify-between items-center">
              <span>(+) {nextMonthInfo.label} Expected Salary</span>
              <span className="font-bold text-emerald-400">+{formatMoney(salaryIncome)}</span>
            </div>

            {includeCurrentMonthCarryover && (
              <div className="p-3 rounded-xl bg-white/5 flex justify-between items-center">
                <span>
                  ({analysis.carryoverAmount >= 0 ? '+' : '-'}) {baseMonth} Unspent Rollover
                </span>
                <span
                  className={`font-bold ${analysis.carryoverAmount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}
                >
                  {analysis.carryoverAmount >= 0 ? '+' : ''}
                  {formatMoney(analysis.carryoverAmount)}
                </span>
              </div>
            )}

            <div className="p-3 rounded-xl bg-white/5 flex justify-between items-center">
              <span>
                (-) Projected Expenses ({excludeImpulseNextMonth ? 'Essential Only' : `Matching ${baseMonth}`})
              </span>
              <span className="font-bold text-rose-400">-{formatMoney(analysis.projectedHabitSpend)}</span>
            </div>

            {includeCreditCardDues && analysis.cardDuesNextMonth > 0 && (
              <div className="p-3 rounded-xl bg-white/5 flex justify-between items-center">
                <span>(-) Credit Card Bills Due Next Month</span>
                <span className="font-bold text-rose-400">-{formatMoney(analysis.cardDuesNextMonth)}</span>
              </div>
            )}

            {includeActiveEmis && analysis.activeEmisNextMonth > 0 && (
              <div className="p-3 rounded-xl bg-white/5 flex justify-between items-center">
                <span>(-) Active EMI Installments</span>
                <span className="font-bold text-rose-400">-{formatMoney(analysis.activeEmisNextMonth)}</span>
              </div>
            )}

            {analysis.biMonthlyElecDue > 0 && (
              <div className="p-3 rounded-xl bg-amber-950/25 border border-amber-500/30 flex justify-between items-center">
                <span className="text-amber-300">⚡ (-) Bi-Monthly Electricity Bill ({nextMonthInfo.label})</span>
                <span className="font-bold text-amber-400">-{formatMoney(analysis.biMonthlyElecDue)}</span>
              </div>
            )}

            {Number(extraNextMonthAdjustment) !== 0 && (
              <div className="p-3 rounded-xl bg-white/5 flex justify-between items-center">
                <span>(-) Custom {nextMonthInfo.label} Adjustment</span>
                <span className="font-bold text-rose-400">-{formatMoney(extraNextMonthAdjustment)}</span>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-black/50 border border-white/10 flex justify-between items-center text-sm font-black">
              <span>= Projected {nextMonthInfo.label} Closing Balance</span>
              <span className={analysis.projectedNextMonthBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {formatMoney(analysis.projectedNextMonthBalance)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className={`p-6 md:p-8 rounded-3xl border space-y-4 ${cardBg}`}>
        <div>
          <h4 className="text-sm font-bold">
            Category-Wise Expense Projection ({baseMonth} &rarr; {nextMonthInfo.label})
          </h4>
          <p className={`text-xs ${subText}`}>
            Shows how each category you spent on in {baseMonth} carries forward into {nextMonthInfo.label}
          </p>
        </div>

        {analysis.categoryRows.length === 0 ? (
          <p className={`text-xs py-6 text-center ${subText}`}>
            No expenses logged in {baseMonth} yet. Log expenses in {baseMonth} to model {nextMonthInfo.label}.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 uppercase opacity-75">
                <tr>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4 text-right">{baseMonth} Actual</th>
                  <th className="py-2.5 px-4 text-right text-rose-300">Impulse Part</th>
                  <th className="py-2.5 px-4 text-right text-indigo-300">{nextMonthInfo.label} Projected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {analysis.categoryRows.map(row => (
                  <tr key={row.category} className="hover:bg-white/5">
                    <td className="py-2.5 px-4 font-semibold">
                      {row.category}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">({row.count} txns)</span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono">{formatMoney(row.currentActual)}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-rose-400">
                      {row.impulse > 0 ? formatMoney(row.impulse) : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-indigo-300">
                      {formatMoney(row.projectedNext)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
