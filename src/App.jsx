import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AppProvider } from "./context/AppContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import MobileFrame from "./components/MobileFrame.jsx";
import AppLayout from "./components/AppLayout.jsx";
import Splash from "./screens/Splash.jsx";
import Register from "./screens/Register.jsx";
import Login from "./screens/Login.jsx";
import Dashboard from "./screens/Dashboard.jsx";
import AllTransactions from "./screens/AllTransactions.jsx";
import TransactionDetail from "./screens/TransactionDetail.jsx";
import FundWallet from "./screens/FundWallet.jsx";
import Withdraw from "./screens/Withdraw.jsx";
import SendMoney from "./screens/SendMoney.jsx";
import ReceiveMoney from "./screens/ReceiveMoney.jsx";
import Profile from "./screens/Profile.jsx";
import ChangePin from "./screens/ChangePin.jsx";
import Airtime from "./screens/Airtime.jsx";
import BuyData from "./screens/BuyData.jsx";
import Bills from "./screens/Bills.jsx";
import Electricity from "./screens/Electricity.jsx";
import CableTV from "./screens/CableTV.jsx";
import Internet from "./screens/Internet.jsx";
import Water from "./screens/Water.jsx";
import SchoolFees from "./screens/SchoolFees.jsx";
import Betting from "./screens/Betting.jsx";
import Notifications from "./screens/Notifications.jsx";
import SaveInvest from "./screens/SaveInvest.jsx";
import CreateSavingsGoal from "./screens/CreateSavingsGoal.jsx";
import AddToSavings from "./screens/AddToSavings.jsx";
import WithdrawFromSavings from "./screens/WithdrawFromSavings.jsx";
import InvestNow from "./screens/InvestNow.jsx";
import AICoach from "./screens/AICoach.jsx";
import BudgetSetup from "./screens/BudgetSetup.jsx";
import SpendingLock from "./screens/SpendingLock.jsx";
import FinanceOverview from "./screens/FinanceOverview.jsx";
import ExpenseAnalysis from "./screens/ExpenseAnalysis.jsx";
import OwnCowriPay from "./screens/OwnCowriPay.jsx";
import More from "./screens/More.jsx";
import BusinessRegister from "./screens/BusinessRegister.jsx";
import BusinessDashboard from "./screens/BusinessDashboard.jsx";
import BusinessStaff from "./screens/BusinessStaff.jsx";
import BusinessPayroll from "./screens/BusinessPayroll.jsx";
import Payslips from "./screens/Payslips.jsx";
import PayslipDetail from "./screens/PayslipDetail.jsx";
import BusinessSettings from "./screens/BusinessSettings.jsx";
import BusinessFundWallet from "./screens/BusinessFundWallet.jsx";
import BusinessWithdraw from "./screens/BusinessWithdraw.jsx";
import BusinessTransfer from "./screens/BusinessTransfer.jsx";
import BusinessRequestPayment from "./screens/BusinessRequestPayment.jsx";
import BusinessReports from "./screens/BusinessReports.jsx";
import AjoCreate from "./screens/AjoCreate.jsx";
import AjoJoin from "./screens/AjoJoin.jsx";
import AjoGroupDashboard from "./screens/AjoGroupDashboard.jsx";

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <div key={location.pathname} className="flex-1 flex flex-col animate-fade-in min-h-0">
      <Routes location={location}>
        <Route path="/" element={<Splash />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/payments" element={<ReceiveMoney />} />
          <Route path="/save-invest" element={<SaveInvest />} />
          <Route path="/ai-coach" element={<AICoach />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="/profile/change-pin" element={<ChangePin />} />
        <Route path="/send-money" element={<SendMoney />} />
        <Route path="/receive" element={<ReceiveMoney />} />
        <Route path="/airtime" element={<Airtime />} />
        <Route path="/data" element={<BuyData />} />
        <Route path="/bills" element={<Bills />} />
        <Route path="/bills/electricity" element={<Electricity />} />
        <Route path="/bills/cable-tv" element={<CableTV />} />
        <Route path="/bills/internet" element={<Internet />} />
        <Route path="/bills/water" element={<Water />} />
        <Route path="/bills/school-fees" element={<SchoolFees />} />
        <Route path="/bills/betting" element={<Betting />} />
        <Route path="/more" element={<More />} />
        <Route path="/finance-overview" element={<FinanceOverview />} />
        <Route path="/analysis" element={<ExpenseAnalysis />} />
        <Route path="/invest-in-cowripay" element={<OwnCowriPay />} />
        <Route path="/fund-wallet" element={<FundWallet />} />
        <Route path="/withdraw" element={<Withdraw />} />
        <Route path="/savings/new" element={<CreateSavingsGoal />} />
        <Route path="/savings/:goalId/add" element={<AddToSavings />} />
        <Route path="/savings/:goalId/withdraw" element={<WithdrawFromSavings />} />
        <Route path="/investments/new/:planId" element={<InvestNow />} />
        <Route path="/budget-setup" element={<BudgetSetup />} />
        <Route path="/settings/spending-lock" element={<SpendingLock />} />
        <Route path="/register-business" element={<BusinessRegister />} />
        <Route path="/business-dashboard" element={<BusinessDashboard />} />
        <Route path="/business/staff" element={<BusinessStaff />} />
        <Route path="/business/payroll" element={<BusinessPayroll />} />
        <Route path="/profile/payslips" element={<Payslips />} />
        <Route path="/profile/payslips/:payrollRunId" element={<PayslipDetail />} />
        <Route path="/business/settings" element={<BusinessSettings />} />
        <Route path="/business/fund" element={<BusinessFundWallet />} />
        <Route path="/business/withdraw" element={<BusinessWithdraw />} />
        <Route path="/business/transfer" element={<BusinessTransfer />} />
        <Route path="/business/request-payment" element={<BusinessRequestPayment />} />
        <Route path="/business/reports" element={<BusinessReports />} />
        <Route path="/ajo/create" element={<AjoCreate />} />
        <Route path="/ajo/join" element={<AjoJoin />} />
        <Route path="/ajo/group/:groupId" element={<AjoGroupDashboard />} />
        <Route path="/notifications" element={<Notifications />} />

        <Route path="/transactions" element={<AllTransactions />} />
        <Route path="/transactions/:id" element={<TransactionDetail />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <ThemeProvider>
        <BrowserRouter>
          <MobileFrame>
            <ToastProvider>
              <AnimatedRoutes />
            </ToastProvider>
          </MobileFrame>
        </BrowserRouter>
      </ThemeProvider>
    </AppProvider>
  );
}

export default App;
