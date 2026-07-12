import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import ScreenHeader from "../components/ScreenHeader.jsx";
import SavingsGoalCard from "../components/SavingsGoalCard.jsx";
import InvestmentCard from "../components/InvestmentCard.jsx";
import HowAjoWorksModal from "../components/HowAjoWorksModal.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { formatCurrency } from "../utils/format.js";
import { INVESTMENT_PLANS } from "../utils/investmentPlans.js";

export default function SaveInvest() {
  const { currentUser, savingsGoals, investments, ajoGroups } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState("savings");
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  if (!currentUser) return null;

  const myGoals = savingsGoals.filter((g) => g.userId === currentUser.id);
  const myInvestments = investments.filter((i) => i.userId === currentUser.id);

  const totalSaved = myGoals
    .filter((g) => g.status !== "completed")
    .reduce((sum, g) => sum + g.savedAmount, 0);
  const totalInvested = myInvestments.reduce((sum, i) => sum + i.amount, 0);
  const myAjoGroups = ajoGroups.filter((g) => g.members.some((m) => m.userId === currentUser.id));

  return (
    <div className="flex-1 flex flex-col">
      <ScreenHeader title="Save & Invest" />

      <div className="flex gap-2 px-5 pt-4">
        <button
          onClick={() => setTab("savings")}
          className={`flex-1 py-2 rounded-full text-sm font-semibold ${
            tab === "savings" ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy" : "bg-white/10 border border-white/15 text-body-dark"
          }`}
        >
          Savings
        </button>
        <button
          onClick={() => setTab("investments")}
          className={`flex-1 py-2 rounded-full text-sm font-semibold ${
            tab === "investments" ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy" : "bg-white/10 border border-white/15 text-body-dark"
          }`}
        >
          Investments
        </button>
        <button
          onClick={() => setTab("ajo")}
          className={`flex-1 py-2 rounded-full text-sm font-semibold ${
            tab === "ajo" ? "bg-gradient-to-br from-gold to-[#E8B84B] text-navy" : "bg-white/10 border border-white/15 text-body-dark"
          }`}
        >
          Ajo Groups
        </button>
      </div>

      {tab === "savings" ? (
        <div className="flex flex-col gap-4 p-5">
          <div className="glass-card p-5 flex flex-col gap-1" style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.3) 0%, rgba(13,43,85,0.4) 100%)" }}>
            <p className="text-label-caps">Total Saved</p>
            <p className="text-display">{formatCurrency(totalSaved)}</p>
          </div>

          <button onClick={() => navigate("/savings/new")} className="w-full btn-primary">
            Create Savings Goal
          </button>

          {myGoals.length === 0 ? (
            <EmptyState type="savings" title="No savings goals yet" subtitle="Start your first savings goal." />
          ) : (
            myGoals.map((goal) => <SavingsGoalCard key={goal.id} goal={goal} />)
          )}
        </div>
      ) : tab === "investments" ? (
        <div className="flex flex-col gap-4 p-5">
          <div className="glass-balance-card p-5 flex flex-col gap-1">
            <p className="text-label-caps">Total Invested</p>
            <p className="text-display">{formatCurrency(totalInvested)}</p>
          </div>

          <div className="flex flex-col gap-3">
            {INVESTMENT_PLANS.map((plan) => (
              <div key={plan.id} className="glass-card p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">{plan.label}</p>
                  <p className="text-xs text-subtext-dark">
                    {plan.rate}% p.a. · Min {formatCurrency(plan.minAmount)}
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/investments/new/${plan.id}`)}
                  className="bg-gradient-to-br from-gold to-[#E8B84B] text-navy text-xs font-bold rounded-full px-4 py-2 shrink-0"
                >
                  Invest Now
                </button>
              </div>
            ))}
          </div>

          {myInvestments.length > 0 && (
            <div className="flex flex-col gap-3">
              <h2 className="text-heading">Active Investments</h2>
              {myInvestments.map((inv) => (
                <InvestmentCard key={inv.id} investment={inv} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-1">
            <h1 className="text-white font-bold text-lg">Ajo — Group Savings</h1>
            <p className="text-xs text-subtext-dark">The most protected digital savings circle in Nigeria</p>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-label-caps" style={{ color: "var(--color-gold)" }}>My Groups</p>
            {myAjoGroups.length === 0 ? (
              <EmptyState type="ajo" title="No Ajo groups yet" subtitle="Join or create your first Ajo group." />
            ) : (
              myAjoGroups.map((group) => (
                <button
                  key={group.id}
                  onClick={() => navigate(`/ajo/group/${group.id}`)}
                  className="glass-card p-4 flex items-center gap-3 text-left"
                >
                  <span className="text-2xl">{group.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white text-sm truncate">{group.name}</p>
                    <p className="text-xs text-subtext-dark">
                      {formatCurrency(group.contributionAmount)} · {group.frequency} · {group.members.length}/{group.maxMembers} members
                    </p>
                  </div>
                  {group.adminUserId === currentUser.id && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gold/20 text-gold shrink-0">
                      Admin
                    </span>
                  )}
                </button>
              ))
            )}
          </div>

          <button onClick={() => navigate("/ajo/create")} className="w-full btn-primary">
            Create New Group
          </button>
          <button onClick={() => navigate("/ajo/join")} className="w-full btn-secondary py-3.5">
            Join a Group
          </button>
          <button onClick={() => setShowHowItWorks(true)} className="text-xs font-semibold text-gold text-center">
            How Ajo Works
          </button>
        </div>
      )}

      {showHowItWorks && <HowAjoWorksModal onClose={() => setShowHowItWorks(false)} />}
    </div>
  );
}
