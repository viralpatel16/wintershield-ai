import {
  Menu,
  Snowflake
} from "lucide-react";

import { useLocation } from "react-router-dom";

import { NAVIGATION } from "../../constants/app";


export default function Header({ onMenuClick }) {

  const location = useLocation();

  const currentPage = NAVIGATION.find(
    (item) => item.path === location.pathname
  );

  return (
    <header className="sticky top-0 z-30 flex
      h-18 items-center justify-between
      border-b border-slate-800
      bg-[#080f1e]/95 px-4 backdrop-blur-xl
      sm:px-6">

      <div className="flex items-center gap-3">

        <button
          onClick={onMenuClick}
          className="rounded-lg border
          border-slate-800 p-2 text-slate-300
          lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div>

          <h2 className="text-lg font-semibold text-white">
            {currentPage?.name || "WinterShield AI"}
          </h2>

          <p className="hidden text-xs text-slate-500 sm:block">
            Environmental decision support
          </p>

        </div>

      </div>

      <div className="flex items-center gap-3">

        <div className="hidden items-center gap-2
          rounded-full border border-slate-800
          px-3 py-2 text-xs text-slate-400 sm:flex">

          <Snowflake
            size={14}
            className="text-sky-400"
          />

          Winter 2026

        </div>

        <div className="flex h-9 w-9 items-center
          justify-center rounded-xl bg-sky-500/10
          text-xs font-bold text-sky-400">

          WB

        </div>

      </div>

    </header>
  );
}