import { createContext, useContext, useCallback, useMemo, useRef } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { generateAccountNumber, generateBusinessAccountNumber, generateTransactionId } from "../utils/generators.js";
import { getInvestmentPlan, calculateProjection } from "../utils/investmentPlans.js";
import { computeNextAutoSaveDate } from "../utils/savingsPlanner.js";
import {
  getNow,
  generateAjoCode,
  computeNextDate,
  assignInitialPosition,
  resortPositionsByBidding,
  computeEscrow,
} from "../utils/ajoEngine.js";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [allUsers, setAllUsers] = useLocalStorage("cowripay_users", []);
  const [transactions, setTransactions] = useLocalStorage("cowripay_transactions", []);
  const [currentUserId, setCurrentUserId] = useLocalStorage("cowripay_currentUserId", null);
  const [savingsGoals, setSavingsGoals] = useLocalStorage("cowripay_savings_goals", []);
  const [investments, setInvestments] = useLocalStorage("cowripay_investments", []);
  const [businessAccounts, setBusinessAccounts] = useLocalStorage("cowripay_business_accounts", []);
  const [staff, setStaff] = useLocalStorage("cowripay_staff", []);
  const [payrollRuns, setPayrollRuns] = useLocalStorage("cowripay_payroll_runs", []);
  const [businessTransactions, setBusinessTransactions] = useLocalStorage("cowripay_business_transactions", []);
  const [activeAccountId, setActiveAccountId] = useLocalStorage("cowripay_active_account_id", null);
  const [ajoGroups, setAjoGroups] = useLocalStorage("cowripay_ajo_groups", []);

  // Guards checkAndRunAutoSave against firing twice for the same due date within the same
  // synchronous burst (e.g. React StrictMode's dev-only double-invoke of effects), which would
  // otherwise double-credit a savings goal without a matching double-debit from the wallet.
  const autoSaveInFlightRef = useRef(new Set());
  const goalMaturityInFlightRef = useRef(new Set());

  const currentUser = useMemo(
    () => allUsers.find((u) => u.id === currentUserId) || null,
    [allUsers, currentUserId]
  );

  const accounts = useMemo(() => {
    if (!currentUser) return [];
    const personal = {
      id: currentUser.id,
      type: "personal",
      label: "Personal",
      accountNumber: currentUser.accountNumber,
      balance: currentUser.balance,
    };
    const myBusinesses = businessAccounts
      .filter((b) => b.ownerUserId === currentUser.id)
      .map((b) => ({
        id: b.id,
        type: "business",
        label: b.businessName,
        businessType: b.businessType,
        accountNumber: b.accountNumber,
        balance: b.balance,
      }));
    return [personal, ...myBusinesses];
  }, [currentUser, businessAccounts]);

  const activeAccount = useMemo(() => {
    if (!currentUser) return null;
    return accounts.find((a) => a.id === activeAccountId) || accounts[0] || null;
  }, [accounts, activeAccountId, currentUser]);

  const switchAccount = useCallback(
    (accountId) => {
      setActiveAccountId(accountId);
    },
    [setActiveAccountId]
  );

  const register = useCallback(
    ({ fullName, phone, email, dob, gender, state, pin }) => {
      const phoneExists = allUsers.some((u) => u.phone === phone);
      if (phoneExists) {
        return { success: false, error: "An account with this phone number already exists." };
      }

      const emailExists = allUsers.some(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );
      if (emailExists) {
        return { success: false, error: "An account with this email already exists." };
      }

      let accountNumber = generateAccountNumber();
      while (allUsers.some((u) => u.accountNumber === accountNumber)) {
        accountNumber = generateAccountNumber();
      }

      const newUser = {
        id: `usr_${Date.now()}`,
        fullName,
        phone,
        email,
        dob,
        gender,
        state,
        accountNumber,
        pin,
        balance: 0,
        createdAt: new Date().toISOString(),
        aiName: null,
        monthlyIncome: 0,
        incomeFrequency: null,
        budgetPockets: null,
        spendingCap: { enabled: false, amount: 0 },
        spendingLock: null,
        employerVerified: null,
        privacySettings: { showEmployerVerification: false },
        ajoCreditScore: 100,
        ajoBlacklisted: false,
      };

      setAllUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      setActiveAccountId(newUser.id);
      return { success: true, user: newUser };
    },
    [allUsers, setAllUsers, setCurrentUserId, setActiveAccountId]
  );

  const login = useCallback(
    (phone, pin) => {
      const match = allUsers.find((u) => u.phone === phone);

      if (!match) {
        return { success: false, errorCode: "PHONE_NOT_FOUND", error: "No account found with this phone number." };
      }

      if (match.pin !== pin) {
        return { success: false, errorCode: "INVALID_PIN", error: "Incorrect PIN. Please try again." };
      }

      setCurrentUserId(match.id);
      setActiveAccountId(match.id);
      return { success: true, user: match };
    },
    [allUsers, setCurrentUserId, setActiveAccountId]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
  }, [setCurrentUserId]);

  const updateBalance = useCallback(
    (userId, newBalance) => {
      const safeBalance = Math.max(0, newBalance);
      setAllUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, balance: safeBalance } : u))
      );
    },
    [setAllUsers]
  );

  const changePin = useCallback(
    (userId, newPin) => {
      setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, pin: newPin } : u)));
    },
    [setAllUsers]
  );

  const addTransaction = useCallback(
    (transaction) => {
      const newTransaction = {
        id: generateTransactionId(),
        date: new Date().toISOString(),
        status: "successful",
        ...transaction,
      };
      setTransactions((prev) => [newTransaction, ...prev]);
      return newTransaction;
    },
    [setTransactions]
  );

  const transferFunds = useCallback(
    ({ senderId, recipientAccountNumber, amount, note, pocketKey, budgetCategory }) => {
      const sender = allUsers.find((u) => u.id === senderId);
      const recipient = allUsers.find((u) => u.accountNumber === recipientAccountNumber);

      if (!recipient) {
        return { success: false, error: "Recipient account not found." };
      }
      if (recipient.id === senderId) {
        return { success: false, error: "You cannot send money to yourself." };
      }
      if (amount > sender.balance) {
        return { success: false, error: "Insufficient balance." };
      }

      const senderBalanceBefore = sender.balance;
      const senderBalanceAfter = Math.max(0, senderBalanceBefore - amount);
      const recipientBalanceBefore = recipient.balance;
      const recipientBalanceAfter = recipientBalanceBefore + amount;

      setAllUsers((prev) =>
        prev.map((u) => {
          if (u.id === sender.id) return { ...u, balance: senderBalanceAfter };
          if (u.id === recipient.id) return { ...u, balance: recipientBalanceAfter };
          return u;
        })
      );

      const debitTransaction = {
        id: generateTransactionId(),
        date: new Date().toISOString(),
        status: "successful",
        userId: sender.id,
        type: "debit",
        category: "transfer_out",
        description: `Transfer to ${recipient.fullName}`,
        amount,
        note,
        pocketKey,
        budgetCategory,
        balanceBefore: senderBalanceBefore,
        balanceAfter: senderBalanceAfter,
        counterpartyAccountNumber: recipient.accountNumber,
        counterpartyName: recipient.fullName,
      };
      const creditTransaction = {
        id: generateTransactionId(),
        date: new Date().toISOString(),
        status: "successful",
        userId: recipient.id,
        type: "credit",
        category: "transfer_in",
        description: `Transfer from ${sender.fullName}`,
        amount,
        note,
        balanceBefore: recipientBalanceBefore,
        balanceAfter: recipientBalanceAfter,
        counterpartyAccountNumber: sender.accountNumber,
        counterpartyName: sender.fullName,
      };

      setTransactions((prev) => [debitTransaction, creditTransaction, ...prev]);

      return { success: true, transaction: debitTransaction, newBalance: senderBalanceAfter };
    },
    [allUsers, setAllUsers, setTransactions]
  );

  const createSavingsGoal = useCallback(
    ({ userId, name, emoji, targetAmount, targetDate, planType, autoSave }) => {
      const createdAt = new Date().toISOString();
      const newGoal = {
        id: `sav_${Date.now()}`,
        userId,
        name,
        emoji,
        targetAmount,
        savedAmount: 0,
        targetDate,
        planType,
        interestRate: planType === "locked" ? 15 : 8,
        autoSave: autoSave || null,
        nextAutoSaveDate: autoSave?.enabled
          ? computeNextAutoSaveDate(createdAt, autoSave.frequency, autoSave.anchorDay)
          : null,
        status: "active",
        createdAt,
      };

      setSavingsGoals((prev) => [newGoal, ...prev]);
      return { success: true, goal: newGoal };
    },
    [setSavingsGoals]
  );

  const addToSavings = useCallback(
    ({ userId, goalId, amount }) => {
      const user = allUsers.find((u) => u.id === userId);
      const goal = savingsGoals.find((g) => g.id === goalId);

      if (amount > user.balance) {
        return { success: false, error: "Insufficient balance." };
      }

      const balanceBefore = user.balance;
      const balanceAfter = Math.max(0, balanceBefore - amount);

      setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, balance: balanceAfter } : u)));
      setSavingsGoals((prev) =>
        prev.map((g) => (g.id === goalId ? { ...g, savedAmount: g.savedAmount + amount } : g))
      );

      const transaction = {
        id: generateTransactionId(),
        date: new Date().toISOString(),
        status: "successful",
        userId,
        type: "debit",
        category: "savings",
        description: `Added to ${goal.name} savings`,
        amount,
        balanceBefore,
        balanceAfter,
        pocketKey: "savings",
      };
      setTransactions((prev) => [transaction, ...prev]);

      return { success: true, transaction, newBalance: balanceAfter };
    },
    [allUsers, savingsGoals, setAllUsers, setSavingsGoals, setTransactions]
  );

  const withdrawFromSavings = useCallback(
    ({ userId, goalId, amount }) => {
      const user = allUsers.find((u) => u.id === userId);
      const goal = savingsGoals.find((g) => g.id === goalId);

      if (goal.planType === "locked") {
        return { success: false, error: "This goal is locked and cannot be withdrawn from early." };
      }
      if (amount > goal.savedAmount) {
        return { success: false, error: "You cannot withdraw more than the saved amount." };
      }

      const balanceBefore = user.balance;
      const balanceAfter = balanceBefore + amount;

      setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, balance: balanceAfter } : u)));
      setSavingsGoals((prev) =>
        prev.map((g) => (g.id === goalId ? { ...g, savedAmount: g.savedAmount - amount } : g))
      );

      const transaction = {
        id: generateTransactionId(),
        date: new Date().toISOString(),
        status: "successful",
        userId,
        type: "credit",
        category: "savings",
        description: `Withdrew from ${goal.name} savings`,
        amount,
        balanceBefore,
        balanceAfter,
      };
      setTransactions((prev) => [transaction, ...prev]);

      return { success: true, transaction, newBalance: balanceAfter };
    },
    [allUsers, savingsGoals, setAllUsers, setSavingsGoals, setTransactions]
  );

  const checkAndRunAutoSave = useCallback(
    (goalId) => {
      const goal = savingsGoals.find((g) => g.id === goalId);
      if (!goal || !goal.autoSave?.enabled || goal.status !== "active" || !goal.nextAutoSaveDate) return;
      if (new Date() < new Date(goal.nextAutoSaveDate)) return;

      const runKey = `${goalId}:${goal.nextAutoSaveDate}`;
      if (autoSaveInFlightRef.current.has(runKey)) return;
      autoSaveInFlightRef.current.add(runKey);

      const user = allUsers.find((u) => u.id === goal.userId);
      const amount = Number(goal.autoSave.amount) || 0;
      const nextDate = computeNextAutoSaveDate(goal.nextAutoSaveDate, goal.autoSave.frequency, goal.autoSave.anchorDay);

      if (!user || amount <= 0 || amount > user.balance) {
        // Insufficient balance (or nothing to save) this cycle — roll the date forward
        // without penalising the user, and try again next cycle.
        setSavingsGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, nextAutoSaveDate: nextDate } : g)));
        return;
      }

      const balanceBefore = user.balance;
      const balanceAfter = balanceBefore - amount;

      setAllUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, balance: balanceAfter } : u)));
      setSavingsGoals((prev) =>
        prev.map((g) =>
          g.id === goalId ? { ...g, savedAmount: g.savedAmount + amount, nextAutoSaveDate: nextDate } : g
        )
      );
      addTransaction({
        userId: user.id,
        type: "debit",
        category: "savings",
        description: `Auto-save — ${goal.name}`,
        amount,
        balanceBefore,
        balanceAfter,
        pocketKey: "savings",
      });
    },
    [savingsGoals, allUsers, setAllUsers, setSavingsGoals, addTransaction]
  );

  const checkAndRunGoalMaturity = useCallback(
    (goalId) => {
      const goal = savingsGoals.find((g) => g.id === goalId);
      if (!goal || goal.status !== "active" || !goal.targetDate) return;
      if (new Date() < new Date(goal.targetDate)) return;
      if (goal.savedAmount <= 0) return;

      const runKey = `${goalId}:${goal.targetDate}`;
      if (goalMaturityInFlightRef.current.has(runKey)) return;
      goalMaturityInFlightRef.current.add(runKey);

      const user = allUsers.find((u) => u.id === goal.userId);
      if (!user) return;

      const amount = goal.savedAmount;
      const balanceBefore = user.balance;
      const balanceAfter = balanceBefore + amount;

      setAllUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, balance: balanceAfter } : u)));
      setSavingsGoals((prev) =>
        prev.map((g) => (g.id === goalId ? { ...g, status: "completed", nextAutoSaveDate: null } : g))
      );
      addTransaction({
        userId: user.id,
        type: "credit",
        category: "savings",
        description: `Savings goal completed — ${goal.name}`,
        amount,
        balanceBefore,
        balanceAfter,
      });
    },
    [savingsGoals, allUsers, setAllUsers, setSavingsGoals, addTransaction]
  );

  const createInvestment = useCallback(
    ({ userId, planId, amount }) => {
      const user = allUsers.find((u) => u.id === userId);
      const plan = getInvestmentPlan(planId);

      if (amount < plan.minAmount) {
        return { success: false, error: `Minimum investment for this plan is ${plan.minAmount}.` };
      }
      if (amount > user.balance) {
        return { success: false, error: "Insufficient balance." };
      }

      const balanceBefore = user.balance;
      const balanceAfter = Math.max(0, balanceBefore - amount);

      const startDate = new Date();
      const maturityDate = new Date(startDate);
      maturityDate.setMonth(maturityDate.getMonth() + plan.months);

      const { interest, total } = calculateProjection(amount, plan);

      const newInvestment = {
        id: `inv_${Date.now()}`,
        userId,
        planId,
        planLabel: plan.label,
        amount,
        rate: plan.rate,
        months: plan.months,
        startDate: startDate.toISOString(),
        maturityDate: maturityDate.toISOString(),
        projectedInterest: interest,
        projectedTotal: total,
        status: "active",
        createdAt: startDate.toISOString(),
      };

      setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, balance: balanceAfter } : u)));
      setInvestments((prev) => [newInvestment, ...prev]);

      const transaction = {
        id: generateTransactionId(),
        date: new Date().toISOString(),
        status: "successful",
        userId,
        type: "debit",
        category: "investment",
        description: `${plan.label} Investment`,
        amount,
        balanceBefore,
        balanceAfter,
        pocketKey: "investments",
      };
      setTransactions((prev) => [transaction, ...prev]);

      return { success: true, transaction, newBalance: balanceAfter, investment: newInvestment };
    },
    [allUsers, setAllUsers, setInvestments, setTransactions]
  );

  const setAiName = useCallback(
    (userId, aiName) => {
      setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, aiName } : u)));
    },
    [setAllUsers]
  );

  const setMonthlyIncome = useCallback(
    (userId, monthlyIncome, incomeFrequency) => {
      setAllUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, monthlyIncome, incomeFrequency } : u))
      );
    },
    [setAllUsers]
  );

  const activateBudget = useCallback(
    (userId, pockets) => {
      setAllUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, budgetPockets: pockets, budgetActivatedAt: new Date().toISOString() } : u
        )
      );
    },
    [setAllUsers]
  );

  const setSpendingCap = useCallback(
    (userId, spendingCap) => {
      setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, spendingCap } : u)));
    },
    [setAllUsers]
  );

  const setSpendingLock = useCallback(
    (userId, { maxPerDay, lockUntil }) => {
      setAllUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, spendingLock: { active: true, maxPerDay, lockUntil, setAt: new Date().toISOString() } }
            : u
        )
      );
    },
    [setAllUsers]
  );

  const registerBusiness = useCallback(
    (ownerUserId, data) => {
      let accountNumber = generateBusinessAccountNumber();
      while (
        businessAccounts.some((b) => b.accountNumber === accountNumber) ||
        allUsers.some((u) => u.accountNumber === accountNumber)
      ) {
        accountNumber = generateBusinessAccountNumber();
      }

      const newBusiness = {
        ...data,
        id: `biz_${Date.now()}`,
        ownerUserId,
        accountNumber,
        balance: 0,
        tier: "starter",
        createdAt: new Date().toISOString(),
      };

      setBusinessAccounts((prev) => [...prev, newBusiness]);
      setActiveAccountId(newBusiness.id);
      return { success: true, business: newBusiness };
    },
    [businessAccounts, allUsers, setBusinessAccounts, setActiveAccountId]
  );

  const addStaff = useCallback(
    ({ businessAccountId, phone, manualName, role, salary, deductions, startDate }) => {
      const matchedUser = allUsers.find((u) => u.phone === phone);
      const newStaff = {
        id: `stf_${Date.now()}`,
        businessAccountId,
        userId: matchedUser?.id || null,
        phone,
        fullName: matchedUser?.fullName || manualName,
        role,
        salary: Number(salary) || 0,
        deductions: deductions || { pension: 0, tax: 0, loan: 0, custom: 0 },
        status: "active",
        startDate,
        createdAt: new Date().toISOString(),
      };
      setStaff((prev) => [...prev, newStaff]);
      return { success: true, staff: newStaff, matched: Boolean(matchedUser) };
    },
    [allUsers, setStaff]
  );

  const updateStaff = useCallback(
    (staffId, updates) => {
      setStaff((prev) => prev.map((s) => (s.id === staffId ? { ...s, ...updates } : s)));
    },
    [setStaff]
  );

  const removeStaff = useCallback(
    (staffId) => {
      setStaff((prev) => prev.filter((s) => s.id !== staffId));
    },
    [setStaff]
  );

  const runPayroll = useCallback(
    (businessAccountId) => {
      const business = businessAccounts.find((b) => b.id === businessAccountId);
      if (!business) return { success: false, error: "Business account not found." };

      const activeStaff = staff.filter((s) => s.businessAccountId === businessAccountId && s.status === "active");
      if (activeStaff.length === 0) {
        return { success: false, error: "no_active_staff" };
      }

      const entries = activeStaff.map((s) => {
        const deductions = s.deductions || { pension: 0, tax: 0, loan: 0, custom: 0 };
        const deductionTotal = Object.values(deductions).reduce((sum, v) => sum + Number(v || 0), 0);
        const gross = Number(s.salary || 0);
        const net = Math.max(0, gross - deductionTotal);
        return {
          staffId: s.id,
          userId: s.userId,
          phone: s.phone,
          name: s.fullName,
          role: s.role,
          gross,
          deductions,
          deductionTotal,
          net,
          credited: Boolean(s.userId),
        };
      });

      const totalAmount = entries.reduce((sum, e) => sum + e.gross, 0);

      if (totalAmount > business.balance) {
        return { success: false, error: "insufficient_balance", required: totalAmount, available: business.balance };
      }

      const businessBalanceBefore = business.balance;
      const businessBalanceAfter = businessBalanceBefore - totalAmount;

      setBusinessAccounts((prev) =>
        prev.map((b) => (b.id === businessAccountId ? { ...b, balance: businessBalanceAfter } : b))
      );

      setAllUsers((prev) =>
        prev.map((u) => {
          const entry = entries.find((e) => e.userId === u.id);
          if (!entry) return u;
          const alreadyVerified = u.employerVerified?.verified;
          return {
            ...u,
            balance: u.balance + entry.net,
            employerVerified: alreadyVerified
              ? u.employerVerified
              : { businessName: business.businessName, since: new Date().toISOString(), verified: true },
          };
        })
      );

      const personalCredits = entries
        .filter((e) => e.userId)
        .map((e) => {
          const recipient = allUsers.find((u) => u.id === e.userId);
          const balanceBefore = recipient?.balance ?? 0;
          return {
            id: generateTransactionId(),
            date: new Date().toISOString(),
            status: "successful",
            userId: e.userId,
            type: "credit",
            category: "salary",
            description: `Salary from ${business.businessName}`,
            amount: e.net,
            balanceBefore,
            balanceAfter: balanceBefore + e.net,
            counterpartyName: business.businessName,
            counterpartyAccountNumber: business.accountNumber,
          };
        });
      if (personalCredits.length > 0) {
        setTransactions((prev) => [...personalCredits, ...prev]);
      }

      const businessDebit = {
        id: generateTransactionId(),
        date: new Date().toISOString(),
        status: "successful",
        userId: businessAccountId,
        type: "debit",
        category: "payroll",
        description: `Payroll — ${entries.length} staff`,
        amount: totalAmount,
        balanceBefore: businessBalanceBefore,
        balanceAfter: businessBalanceAfter,
      };
      setBusinessTransactions((prev) => [businessDebit, ...prev]);

      const payrollRun = {
        id: `pay_${Date.now()}`,
        businessAccountId,
        businessName: business.businessName,
        date: new Date().toISOString(),
        totalAmount,
        staffCount: entries.length,
        entries,
      };
      setPayrollRuns((prev) => [payrollRun, ...prev]);

      return { success: true, payrollRun };
    },
    [
      businessAccounts,
      staff,
      allUsers,
      setBusinessAccounts,
      setAllUsers,
      setTransactions,
      setBusinessTransactions,
      setPayrollRuns,
    ]
  );

  const updateBusinessBalance = useCallback(
    (businessId, newBalance) => {
      const safeBalance = Math.max(0, newBalance);
      setBusinessAccounts((prev) => prev.map((b) => (b.id === businessId ? { ...b, balance: safeBalance } : b)));
    },
    [setBusinessAccounts]
  );

  const updateBusinessAccount = useCallback(
    (businessId, updates) => {
      setBusinessAccounts((prev) => prev.map((b) => (b.id === businessId ? { ...b, ...updates } : b)));
    },
    [setBusinessAccounts]
  );

  const addBusinessTransaction = useCallback(
    (transaction) => {
      const newTransaction = {
        id: generateTransactionId(),
        date: new Date().toISOString(),
        status: "successful",
        ...transaction,
      };
      setBusinessTransactions((prev) => [newTransaction, ...prev]);
      return newTransaction;
    },
    [setBusinessTransactions]
  );

  const createAjoGroup = useCallback(
    (adminUserId, data) => {
      const admin = allUsers.find((u) => u.id === adminUserId);
      if (admin?.ajoBlacklisted) {
        return { success: false, error: "Your account is flagged for a previous Ajo default. Clear it before creating a group." };
      }

      const insuranceDeposit = Math.round((data.contributionAmount * data.insurancePoolPct) / 100);
      if (insuranceDeposit > admin.balance) {
        return { success: false, error: "Insufficient balance to cover your insurance deposit." };
      }

      const code = generateAjoCode(ajoGroups.map((g) => g.code));
      const newGroup = {
        id: `ajo_${Date.now()}`,
        code,
        name: data.name,
        emoji: data.emoji,
        description: data.description || "",
        type: data.type,
        adminUserId,
        contributionAmount: data.contributionAmount,
        frequency: data.frequency,
        maxMembers: data.maxMembers,
        startDate: data.startDate,
        insurancePoolPct: data.insurancePoolPct,
        requireGuarantorOver100k: data.requireGuarantorOver100k,
        requireEmploymentVerification: data.requireEmploymentVerification,
        latePenaltyPerDay: data.latePenaltyPerDay,
        autoDebitEnabled: data.autoDebitEnabled,
        collectionOrderMethod: data.collectionOrderMethod,
        members: [
          {
            userId: adminUserId,
            joinedAt: new Date().toISOString(),
            insuranceDeposit,
            collectionPosition: 1,
            hasCollected: false,
            status: "active",
            escrowHeld: 0,
            missedStreak: 0,
          },
        ],
        currentCycle: 1,
        potBalance: 0,
        insurancePoolBalance: insuranceDeposit,
        cycleRecords: {},
        nextContributionDate: data.startDate,
        createdAt: new Date().toISOString(),
      };

      const balanceBefore = admin.balance;
      const balanceAfter = balanceBefore - insuranceDeposit;
      setAllUsers((prev) => prev.map((u) => (u.id === adminUserId ? { ...u, balance: balanceAfter } : u)));
      addTransaction({
        userId: adminUserId,
        type: "debit",
        category: "ajo_insurance",
        description: `Ajo insurance deposit — ${data.name}`,
        amount: insuranceDeposit,
        balanceBefore,
        balanceAfter,
      });

      setAjoGroups((prev) => [...prev, newGroup]);
      return { success: true, group: newGroup };
    },
    [allUsers, ajoGroups, setAllUsers, setAjoGroups, addTransaction]
  );

  const previewAjoGroupByCode = useCallback(
    (code) => {
      const group = ajoGroups.find((g) => g.code === code);
      if (!group) return null;
      const memberNames = group.members.map((m) => allUsers.find((u) => u.id === m.userId)?.fullName || "Member");
      const organiser = allUsers.find((u) => u.id === group.adminUserId);
      return { group, memberNames, organiserName: organiser?.fullName || "Unknown" };
    },
    [ajoGroups, allUsers]
  );

  const joinAjoGroup = useCallback(
    (groupId, userId, { bidAmount } = {}) => {
      const group = ajoGroups.find((g) => g.id === groupId);
      const user = allUsers.find((u) => u.id === userId);
      if (!group) return { success: false, error: "Group not found." };
      if (user.ajoBlacklisted) {
        return { success: false, error: "Your account is flagged for a previous Ajo default. Clear it before joining a new group." };
      }
      if (group.members.some((m) => m.userId === userId)) {
        return { success: false, error: "You're already a member of this group." };
      }
      if (group.members.length >= group.maxMembers) {
        return { success: false, error: "This group is full." };
      }

      const insuranceDeposit = Math.round((group.contributionAmount * group.insurancePoolPct) / 100);
      if (insuranceDeposit > user.balance) {
        return { success: false, error: "Insufficient balance to cover the insurance deposit." };
      }

      const position = assignInitialPosition(group);
      const newMember = {
        userId,
        joinedAt: new Date().toISOString(),
        insuranceDeposit,
        collectionPosition: position,
        bidAmount: bidAmount || 0,
        hasCollected: false,
        status: "active",
        escrowHeld: 0,
        missedStreak: 0,
      };

      let members = [...group.members, newMember];
      if (group.collectionOrderMethod === "bidding") {
        members = resortPositionsByBidding(members);
      }

      setAjoGroups((prev) => prev.map((g) => (g.id === groupId ? { ...g, members } : g)));

      const balanceBefore = user.balance;
      const balanceAfter = balanceBefore - insuranceDeposit;
      setAllUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, balance: balanceAfter } : u))
      );
      addTransaction({
        userId,
        type: "debit",
        category: "ajo_insurance",
        description: `Ajo insurance deposit — ${group.name}`,
        amount: insuranceDeposit,
        balanceBefore,
        balanceAfter,
      });
      setAjoGroups((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, insurancePoolBalance: g.insurancePoolBalance + insuranceDeposit } : g))
      );

      return { success: true };
    },
    [ajoGroups, allUsers, setAjoGroups, setAllUsers, addTransaction]
  );

  const checkAndRunAutoDebit = useCallback(
    (groupId) => {
      const group = ajoGroups.find((g) => g.id === groupId);
      if (!group) return;
      if (getNow() < new Date(group.nextContributionDate)) return;

      const cycle = group.currentCycle;
      const existingRecords = group.cycleRecords[cycle] || {};

      let updatedMembers = [...group.members];
      const newRecords = { ...existingRecords };
      let potAdd = 0;
      const usersToDebit = [];
      const usersToFlag = [];

      updatedMembers.forEach((member, idx) => {
        if (newRecords[member.userId]) return;
        if (member.status !== "active") return;

        if (member.escrowHeld >= group.contributionAmount) {
          newRecords[member.userId] = { status: "paid", paidAt: getNow().toISOString(), amount: group.contributionAmount, viaEscrow: true };
          updatedMembers[idx] = { ...member, escrowHeld: member.escrowHeld - group.contributionAmount, missedStreak: 0 };
          potAdd += group.contributionAmount;
          return;
        }

        const user = allUsers.find((u) => u.id === member.userId);
        if (user && user.balance >= group.contributionAmount) {
          newRecords[member.userId] = { status: "paid", paidAt: getNow().toISOString(), amount: group.contributionAmount, viaEscrow: false };
          updatedMembers[idx] = { ...member, missedStreak: 0 };
          potAdd += group.contributionAmount;
          usersToDebit.push({ userId: member.userId, amount: group.contributionAmount });
        } else {
          const missedStreak = member.missedStreak + 1;
          newRecords[member.userId] = { status: "missed", amount: group.contributionAmount };
          const defaulted = missedStreak >= 2;
          updatedMembers[idx] = { ...member, missedStreak, status: defaulted ? "defaulted" : "active" };
          if (defaulted) {
            potAdd += group.contributionAmount;
            usersToFlag.push({ userId: member.userId, defaulted: true });
          } else {
            usersToFlag.push({ userId: member.userId, defaulted: false });
          }
        }
      });

      if (usersToDebit.length > 0 || usersToFlag.length > 0) {
        setAllUsers((prev) =>
          prev.map((u) => {
            const debit = usersToDebit.find((d) => d.userId === u.id);
            const flag = usersToFlag.find((f) => f.userId === u.id);
            if (!debit && !flag) return u;
            let next = u;
            if (debit) next = { ...next, balance: next.balance - debit.amount };
            if (flag) {
              next = {
                ...next,
                ajoCreditScore: Math.max(0, (next.ajoCreditScore ?? 100) - 20),
                ajoBlacklisted: flag.defaulted ? true : next.ajoBlacklisted,
              };
            }
            return next;
          })
        );

        usersToDebit.forEach((d) => {
          const user = allUsers.find((u) => u.id === d.userId);
          addTransaction({
            userId: d.userId,
            type: "debit",
            category: "ajo_contribution",
            description: `Ajo contribution — ${group.name}`,
            amount: d.amount,
            balanceBefore: user?.balance,
            balanceAfter: (user?.balance || 0) - d.amount,
          });
        });
      }

      const defaultedThisRun = usersToFlag.filter((f) => f.defaulted).length;
      setAjoGroups((prev) =>
        prev.map((g) =>
          g.id === groupId
            ? {
                ...g,
                members: updatedMembers,
                potBalance: g.potBalance + potAdd,
                insurancePoolBalance: g.insurancePoolBalance - defaultedThisRun * g.contributionAmount,
                cycleRecords: { ...g.cycleRecords, [cycle]: newRecords },
              }
            : g
        )
      );
    },
    [ajoGroups, allUsers, setAjoGroups, setAllUsers, addTransaction]
  );

  const collectPot = useCallback(
    (groupId, userId) => {
      const group = ajoGroups.find((g) => g.id === groupId);
      if (!group) return { success: false, error: "Group not found." };
      const member = group.members.find((m) => m.userId === userId);
      if (!member) return { success: false, error: "Not a member of this group." };
      if (member.collectionPosition !== group.currentCycle) {
        return { success: false, error: "It's not your turn to collect yet." };
      }
      if (member.hasCollected) {
        return { success: false, error: "You've already collected your payout." };
      }

      const { grossPot, escrowAmount, netPayout } = computeEscrow(group);
      const user = allUsers.find((u) => u.id === userId);
      const balanceBefore = user.balance;
      const balanceAfter = balanceBefore + netPayout;

      setAllUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, balance: balanceAfter } : u)));
      addTransaction({
        userId,
        type: "credit",
        category: "ajo_payout",
        description: `Ajo collection — ${group.name}`,
        amount: netPayout,
        balanceBefore,
        balanceAfter,
      });

      const nextCycle = group.currentCycle + 1;
      setAjoGroups((prev) =>
        prev.map((g) =>
          g.id === groupId
            ? {
                ...g,
                potBalance: Math.max(0, g.potBalance - grossPot),
                currentCycle: nextCycle,
                nextContributionDate: computeNextDate(g.nextContributionDate, g.frequency),
                members: g.members.map((m) =>
                  m.userId === userId
                    ? { ...m, hasCollected: true, escrowHeld: m.escrowHeld + escrowAmount }
                    : m
                ),
              }
            : g
        )
      );

      return { success: true, netPayout, escrowAmount, grossPot };
    },
    [ajoGroups, allUsers, setAjoGroups, setAllUsers, addTransaction]
  );

  const payOffAjoDefault = useCallback(
    (groupId, userId) => {
      const group = ajoGroups.find((g) => g.id === groupId);
      const member = group?.members.find((m) => m.userId === userId);
      const user = allUsers.find((u) => u.id === userId);
      if (!group || !member || member.status !== "defaulted") {
        return { success: false, error: "No active default to clear." };
      }
      if (group.contributionAmount > user.balance) {
        return { success: false, error: "Insufficient balance to clear this default." };
      }

      const balanceBefore = user.balance;
      const balanceAfter = balanceBefore - group.contributionAmount;
      setAllUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, balance: balanceAfter, ajoCreditScore: Math.min(100, (u.ajoCreditScore ?? 100) + 10), ajoBlacklisted: false }
            : u
        )
      );
      addTransaction({
        userId,
        type: "debit",
        category: "ajo_default_repayment",
        description: `Cleared Ajo default — ${group.name}`,
        amount: group.contributionAmount,
        balanceBefore,
        balanceAfter,
      });

      setAjoGroups((prev) =>
        prev.map((g) =>
          g.id === groupId
            ? {
                ...g,
                insurancePoolBalance: g.insurancePoolBalance + g.contributionAmount,
                members: g.members.map((m) =>
                  m.userId === userId ? { ...m, status: "active", missedStreak: 0 } : m
                ),
              }
            : g
        )
      );

      return { success: true };
    },
    [ajoGroups, allUsers, setAjoGroups, setAllUsers, addTransaction]
  );

  const setPrivacySetting = useCallback(
    (userId, key, value) => {
      setAllUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, privacySettings: { ...u.privacySettings, [key]: value } } : u))
      );
    },
    [setAllUsers]
  );

  const value = {
    currentUser,
    allUsers,
    transactions,
    savingsGoals,
    investments,
    businessAccounts,
    staff,
    payrollRuns,
    businessTransactions,
    accounts,
    activeAccount,
    ajoGroups,
    login,
    logout,
    register,
    updateBalance,
    changePin,
    addTransaction,
    transferFunds,
    createSavingsGoal,
    addToSavings,
    withdrawFromSavings,
    checkAndRunAutoSave,
    checkAndRunGoalMaturity,
    createInvestment,
    setAiName,
    setMonthlyIncome,
    activateBudget,
    setSpendingCap,
    setSpendingLock,
    switchAccount,
    registerBusiness,
    addStaff,
    updateStaff,
    removeStaff,
    runPayroll,
    updateBusinessBalance,
    updateBusinessAccount,
    addBusinessTransaction,
    createAjoGroup,
    previewAjoGroupByCode,
    joinAjoGroup,
    checkAndRunAutoDebit,
    collectPot,
    payOffAjoDefault,
    setPrivacySetting,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
