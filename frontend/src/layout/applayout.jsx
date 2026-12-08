import { NavLink, Outlet } from "react-router";
import Navbar from "../components/Navbar.jsx";

const AppLayout = () => {
  const navLinkClass = ({ isActive }) =>
    `flex items-center rounded-xl px-4 py-3.5 text-sm font-semibold transition ${
      isActive
        ? "bg-[#203b5e] text-white shadow-sm"
        : "text-[#263b58] hover:bg-white/80"
    }`;

  return (
    <div className="min-h-dvh bg-white text-[#263b58]">
      <Navbar />
      <div className="flex min-h-[calc(100dvh-96px)] max-md:flex-col">
        <aside className="w-[253px] shrink-0 border-r border-[#aab5c5] bg-[#edf1f7] p-6 max-md:w-full max-md:border-b max-md:border-r-0 max-md:p-3">
          <nav aria-label="Main navigation" className="flex flex-col gap-1.5 max-md:flex-row">
            <NavLink to="/tasks" className={navLinkClass}>Tasks</NavLink>
            <NavLink to="/user" className={navLinkClass}>Users</NavLink>
            <NavLink to="/login" className={navLinkClass}>Login</NavLink>
          </nav>
        </aside>
        <div className="min-w-0 flex-1 overflow-x-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
