import { lazy, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import WorkspaceLayout from "./components/layout/WorkspaceLayout";
import SessionProvider from "./context/SessionProvider";
import { useSession } from "./context/sessionContext";
import AccountAccess from "./pages/AccountAccess";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import LandingPage from "./pages/LandingPage";
import PageNotFound from "./pages/PageNotFound";
import PublicLayout from "./features/landing/PublicLayout";
import { signInPath, workspaceDestination } from "./lib/workspaceRoutes";
import LocaleProvider from "./i18n/LocaleProvider";
import { useLocale } from "./i18n/locale";

const CreditCustomers = lazy(() => import("./pages/CreditCustomers"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const DayEntry = lazy(() => import("./pages/DayEntry"));
const Expenses = lazy(() => import("./pages/Expenses"));
const ItemsList = lazy(() => import("./pages/ItemsList"));
const Profile = lazy(() => import("./pages/Profile"));

const routeTitles = {
  "/about": "About Us",
  "/contact": "Contact Us",
  "/sign-in": "Sign in",
  "/sign-up": "Create your account",
  "/dashboard": "Dashboard",
  "/day-entry": "Add Day Entry",
  "/credit-customers": "Credit Customers",
  "/items": "Items List",
  "/expenses": "Expenses",
  "/profile": "Profile",
};

function AppRoutes() {
  const { profile } = useSession();
  const { t } = useLocale();
  const { pathname, search } = useLocation();
  const destination = workspaceDestination(search);

  useEffect(() => {
    const title = routeTitles[pathname.toLowerCase().replace(/\/$/, "")];
    document.title = pathname === "/" ? t("Dukankhata – Daily sales and credit ledger") : `${t(title ?? "Page not found")} · ${t("Dukankhata")}`;
  }, [pathname, t]);

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
      </Route>
      <Route path="/sign-in" element={profile ? <Navigate to={destination} replace /> : <AccountAccess key="sign-in" mode="sign-in" />} />
      <Route path="/sign-up" element={profile ? <Navigate to={destination} replace /> : <AccountAccess key="sign-up" mode="sign-up" />} />
      <Route element={profile ? <WorkspaceLayout /> : <Navigate to={signInPath(pathname + search)} replace />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="day-entry" element={<DayEntry />} />
        <Route path="credit-customers" element={<CreditCustomers />} />
        <Route path="items" element={<ItemsList />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<PageNotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <LocaleProvider>
      <SessionProvider>
        <AppRoutes />
      </SessionProvider>
    </LocaleProvider>
  );
}
