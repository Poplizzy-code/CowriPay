import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import BottomNav from "./BottomNav.jsx";
import { useApp } from "../context/AppContext.jsx";

export default function AppLayout() {
  const { currentUser, savingsGoals, checkAndRunAutoSave, checkAndRunGoalMaturity } = useApp();

  useEffect(() => {
    if (!currentUser) return;
    savingsGoals
      .filter((g) => g.userId === currentUser.id && g.status === "active")
      .forEach((g) => {
        checkAndRunAutoSave(g.id);
        checkAndRunGoalMaturity(g.id);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  return (
    <div className="flex-1 flex flex-col">
      <Outlet />
      <BottomNav />
    </div>
  );
}
