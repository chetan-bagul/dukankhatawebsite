// Match public pages and guard the routes that need a signed-in shop owner.

import { Routes, Route } from "react-router-dom";

import PublicLayout from "../components/layout/PublicLayout";

import PolicyPage from "../pages/public/PolicyPage";
import { policyRoutes } from "../i18n/policyMessages";
import HomePage from "../pages/public/HomePage";
import AboutPage from "../pages/public/AboutPage";
import ContactPage from "../pages/public/ContactPage";
import NotFoundPage from "../pages/public/NotFoundPage";
import ScreenLoader from "../components/feedback/ScreenLoader";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import RequireSession from "../context/RequireSession";

import { lazy, Suspense } from "react";
import { workspaceRoutes } from "../workspace/workspaceRoutes";

const WorkspaceLayout = lazy(() => import("../workspace/WorkspaceLayout"));
const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />

        <Route path="about" element={<AboutPage />} />

        <Route path="contact" element={<ContactPage />} />
        {policyRoutes.map(([path, policy]) => <Route key={path} path={path} element={<PolicyPage policy={policy} />} />)}
      </Route>

      <Route path="/sign-in" element={<LoginPage />} />

      <Route path="/sign-up" element={<RegisterPage />} />
      {/* All shop routes share one session check and one workspace layout. */}
      <Route element={<RequireSession />}>
        <Route
          element={
            <Suspense fallback={<ScreenLoader />}>
              <WorkspaceLayout />
            </Suspense>
          }
        >
          {workspaceRoutes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
