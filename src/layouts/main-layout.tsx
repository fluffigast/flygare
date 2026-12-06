import React from "react";
import { Outlet } from "react-router";
import Footer from "../components/footer";
import Header from "../components/header";

export interface MainLayoutProps {}

const MainLayout: React.FC<MainLayoutProps> = ({}) => {
  return (
    <div className="w-full flex flex-col overflow-x-clip">
      <Header />
      <main id="main" tabIndex={-1} className="@container flex flex-col items-center w-full outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
