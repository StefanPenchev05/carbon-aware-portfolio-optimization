import * as Popover from "@radix-ui/react-popover";
import { CircleHelp, X, TriangleAlert, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

export function Help({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Popover.Root>
      <Popover.Trigger className="icon help" aria-label={title}>
        <CircleHelp size={16} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="popover"
          aria-label={title}
          sideOffset={7}
          collisionPadding={14}
          align="start"
        >
          <Popover.Close className="icon" aria-label="Close explanation">
            <X size={15} />
          </Popover.Close>
          <h3>{title}</h3>
          {children}
          <Popover.Arrow className="arrow" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
export function Status({
  ready,
  children,
}: {
  ready: boolean;
  children: ReactNode;
}) {
  const Icon = ready ? CheckCircle2 : TriangleAlert;
  return (
    <span className={ready ? "tag good" : "tag warn"}>
      <Icon size={14} />
      {children}
    </span>
  );
}
export function Retry({ error, retry }: { error: string; retry: () => void }) {
  return (
    <div role="alert" className="error">
      {error}{" "}
      <button type="button" onClick={retry}>
        Retry
      </button>
    </div>
  );
}

export type Mode = "real" | "synthetic";
export function Dataset({
  label,
  mode,
  onChange,
}: {
  label: string;
  mode: Mode;
  onChange: (m: Mode) => void;
}) {
  return (
    <label className="dataset" data-mode={mode}>
      <span className="sr">{label}</span>
      <select value={mode} onChange={(e) => onChange(e.target.value as Mode)}>
        <option value="real">Real corporate data</option>
        <option value="synthetic">Synthetic demo</option>
      </select>
    </label>
  );
}
export function Intro({
  title,
  description,
  action,
}: {
  title: string;
  description: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="intro">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function Exposure({ long, short }: { long: number; short: number }) {
  return (
    <div className="exposure">
      <span>
        Gross <b>{((long + short) * 100).toFixed(1)}%</b>
      </span>
      <span>
        Net <b>{((long - short) * 100).toFixed(1)}%</b>
      </span>
      <Help title="Exposure targets">
        Enter each side as a positive fraction of equity. Gross equals long plus
        short. Net equals long minus short. For example, 0.6 long and 0.4 short
        target 100% gross and 20% net.
      </Help>
    </div>
  );
}
export function ParameterHelp() {
  return (
    <Help title="How to read the model">
      <p>
        γ scales the cost of annual variance. Larger values favor lower
        estimated risk.
      </p>
      <p>
        λ is the annual return cost of one unit of the long-book carbon score.
        Zero gives the traditional portfolio.
      </p>
      <p>
        Shorts do not offset the long-book score. A lower relative rank does not
        establish avoided emissions.
      </p>
    </Help>
  );
}
