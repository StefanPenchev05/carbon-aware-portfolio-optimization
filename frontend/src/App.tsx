import { lazy, Suspense, useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  LayoutDashboard,
  Building2,
  ChartScatter,
  ChartPie,
  History,
  Database,
  Sun,
  Moon,
  Menu,
  X,
  BookOpen,
  GraduationCap,
  ChevronRight,
} from "lucide-react";
import { Help } from "./components/Controls";
import { Overview, Quality } from "./components/Coverage";
const Explorer = lazy(() => import("./components/Explorer"));
const Analysis = lazy(() =>
  import("./components/Analysis").then((m) => ({ default: m.Analysis })),
);
const Portfolio = lazy(() =>
  import("./components/Portfolio").then((m) => ({ default: m.Portfolio })),
);
const Evaluation = lazy(() =>
  import("./components/Evaluation").then((m) => ({ default: m.Evaluation })),
);
const pages = [
  { id: "overview", name: "Overview", icon: LayoutDashboard, view: Overview },
  { id: "explorer", name: "Company explorer", icon: Building2, view: Explorer },
  {
    id: "analysis",
    name: "Statistical analysis",
    icon: ChartScatter,
    view: Analysis,
  },
  {
    id: "portfolio",
    name: "Portfolio optimization",
    icon: ChartPie,
    view: Portfolio,
  },
  {
    id: "evaluation",
    name: "Historical evaluation",
    icon: History,
    view: Evaluation,
  },
  { id: "quality", name: "Data quality", icon: Database, view: Quality },
];
function route() {
  return (
    pages.find((p) => p.id === location.hash.slice(1).split("?")[0]) ?? pages[0]
  );
}
function Navigation({ active, close }: { active: string; close?: () => void }) {
  return (
    <>
      <a className="brand" href="#overview" onClick={close}>
        <img src="/favicon.svg" width="36" alt="" />
        Carbon Research
      </a>
      <nav aria-label="Research pages">
        {pages.map(({ id, name, icon: Icon }, i) => (
          <div key={id}>
            {i === 0 && <div className="group">Workspace</div>}
            {i === 2 && <div className="group">Research</div>}
            {i === 5 && <div className="group">Data</div>}
            <a
              href={"#" + id}
              onClick={close}
              aria-current={active === id ? "page" : undefined}
            >
              <Icon size={18} />
              {name}
            </a>
          </div>
        ))}
      </nav>
      <div className="school">
        <GraduationCap size={22} />
        University of Luxembourg<span>Winter semester 2026/27</span>
      </div>
    </>
  );
}
export default function App() {
  const [page, setPage] = useState(route);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(
    () => localStorage.getItem("appearance") === "dark",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("appearance", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    const change = () => {
      setPage(route());
      window.scrollTo({ top: 0 });
      document.getElementById("content")?.focus({ preventScroll: true });
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title = page.name + " · Carbon Research";
  }, [page]);
  const Page = page.view;
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        Skip to content
      </a>
      <div className="rail">
        <Navigation active={page.id} />
      </div>
      <div className="shell">
        <header>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              className="icon menu"
              aria-label="Open research pages"
            >
              <Menu size={21} />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="overlay" />
              <Dialog.Content className="drawer" aria-describedby={undefined}>
                <Dialog.Title className="sr">Research pages</Dialog.Title>
                <Dialog.Close aria-label="Close menu" className="icon close">
                  <X size={18} />
                </Dialog.Close>
                <Navigation active={page.id} close={() => setOpen(false)} />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          <span className="crumb">
            <BookOpen size={16} />
            Portfolio research
            <ChevronRight size={14} />
          </span>
          <strong>{page.name}</strong>
          <div className="tools">
            <Help title="About this workspace">
              <p>
                Compare corporate emissions and financial returns in a
                University of Luxembourg bachelor project.
              </p>
              <p>
                Real inputs need source and calendar review. Synthetic
                demonstrations use separate artificial datasets for each task.
                Their results are not empirical findings.
              </p>
            </Help>
            <button
              className="icon"
              aria-label={dark ? "Use light theme" : "Use dark theme"}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>
        <main id="content" tabIndex={-1}>
          <Suspense fallback={<p role="status">Loading workspace…</p>}>
            <Page />
          </Suspense>
        </main>
        <footer>
          Academic research only. Source labels describe provenance and do not
          establish independent verification. No investment advice.
        </footer>
      </div>
    </>
  );
}
