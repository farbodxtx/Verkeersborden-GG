interface StatusBadgeProps {
  status: "loading" | "online" | "offline";
  text: string;
}

export function StatusBadge({ status, text }: StatusBadgeProps) {
  return (
    <span className={`gg-status-badge gg-status-badge--${status}`}>
      <span className="gg-status-badge__indicator" aria-hidden="true" />
      {text}
    </span>
  );
}
