// Render shared navigation around whichever public page the router selects.

import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";

const PublicLayout = () => {
  return (
    <div className="min-h-dvh bg-background">
      <Navbar />

      <main id="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default PublicLayout;
