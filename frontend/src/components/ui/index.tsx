import { type IconName, Icon } from "./Icon";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo-wrap">
      <div className="logo-mark">
        <span></span>
        <span></span>
        <span></span>
      </div>
      {!compact && (
        <div className="logo-text">
          Collab<span>.Reflection</span>
        </div>
      )}
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  icon,
  onClick,
  disabled = false,
  className = "",
  type = "button",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: IconName;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <Icon name={icon} size={18} />}
      <span>{children}</span>
    </button>
  );
}

export function Badge({
  children,
  tone = "blue",
}: {
  children: React.ReactNode;
  tone?: "blue" | "green" | "gray" | "amber" | "red";
}) {
  return (
    <span className={`badge badge-${tone}`}>
      <i></i>
      {children}
    </span>
  );
}

export function Avatar({
  name,
  color = "blue",
  size = "md",
  src,
}: {
  name: string;
  color?: string;
  size?: "sm" | "md" | "lg";
  src?: string;
}) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");
  return (
    <div className={`avatar avatar-${color} avatar-${size}`}>
      {src ? <img src={src} alt="" /> : initials}
    </div>
  );
}

export function Toggle({
  on,
  locked = false,
  setOn,
}: {
  on: boolean;
  locked?: boolean;
  setOn?: (v: boolean) => void;
}) {
  return (
    <button
      className={`toggle ${on ? "on" : ""} ${locked ? "locked" : ""}`}
      onClick={() => !locked && setOn?.(!on)}
      aria-label={on ? "ยอมรับ" : "ไม่ยอมรับ"}
      aria-pressed={on}
    >
      <span></span>
    </button>
  );
}

export function PageHead({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <div className="breadcrumb">
        <span>หน้าหลัก</span>
        <Icon name="chevron" size={14} />
        <b>{eyebrow || title}</b>
      </div>
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {children && <div className="head-actions">{children}</div>}
      </div>
    </>
  );
}

export function ActionConfirm({
  title,
  description,
  confirmLabel,
  close,
  confirm,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  close: () => void;
  confirm: () => void;
}) {
  return (
    <div className="modal-overlay" onClick={close}>
      <div className="confirm-modal" onClick={(event) => event.stopPropagation()}>
        <div className="confirm-icon">
          <Icon name="info" />
        </div>
        <h2>{title}</h2>
        <p>{description}</p>
        <div>
          <Button variant="secondary" onClick={close}>
            ยกเลิก
          </Button>
          <Button onClick={confirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

export function Toast({ message, close }: { message: string; close: () => void }) {
  return (
    <div className="toast">
      <span>
        <Icon name="check" size={17} />
      </span>
      <div>
        <b>สำเร็จ</b>
        <p>{message}</p>
      </div>
      <button onClick={close}>
        <Icon name="x" size={17} />
      </button>
    </div>
  );
}
