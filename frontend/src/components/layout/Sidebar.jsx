import { NavLink } from "react-router-dom";

import {
  Snowflake,
  X,
  Cpu
} from "lucide-react";

import {
  NAVIGATION,
  TEAM_NAME
} from "../../constants/app";


export default function Sidebar({
  open,
  onClose
}) {

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60
          backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-dvh w-72 flex-col
          border-r border-slate-800
          bg-[#0b1425]
          transition-transform duration-300
          lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >

        <div className="flex items-center gap-3 p-6">

          <div className="rounded-xl bg-sky-500/10 p-3">
            <Snowflake
              className="text-sky-400"
              size={30}
            />
          </div>

          <div>
            <h1 className="text-lg font-bold text-white">
              WinterShield AI
            </h1>

            <p className="text-[10px] tracking-widest text-slate-400">
              WINTER INTELLIGENCE
            </p>
          </div>

          <button
            onClick={onClose}
            className="ml-auto text-slate-400 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>

        </div>

        <div className="mx-5 border-t border-slate-800" />

        <div className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-4 px-3 text-[11px]
            font-semibold tracking-widest text-slate-500">
            WORKSPACE
          </p>

          <nav className="space-y-2">

            {NAVIGATION.map((item) => {

              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={onClose}
                  className={({ isActive }) => `
                    flex items-center gap-3
                    rounded-xl px-4 py-3
                    text-sm font-medium
                    transition-colors
                    ${
                      isActive
                        ? "bg-sky-500/10 text-sky-400"
                        : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                    }
                  `}
                >

                  <Icon size={19} />

                  <span>{item.name}</span>

                </NavLink>
              );

            })}

          </nav>

        </div>

        <div className="p-4">

          <div className="rounded-xl border
            border-sky-500/15 bg-sky-500/5 p-4">

            <div className="flex items-center gap-2">
              <Cpu
                size={18}
                className="text-sky-400"
              />

              <span className="text-xs font-semibold text-sky-400">
                AWS STRANDS AGENTS
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Intelligent environmental analysis
              powered by AWS open-source agent technology.
            </p>

          </div>

          <div className="mt-4 border-t
            border-slate-800 pt-4">

            <p className="text-sm font-medium text-white">
              Team {TEAM_NAME}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              AWS Winter Hacks 2026
            </p>

          </div>

        </div>

      </aside>
    </>
  );
}