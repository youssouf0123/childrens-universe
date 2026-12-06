export default function PhotoPlaceholder({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`photo-placeholder ${className}`}
      role="img"
      aria-label="Children Universe"
    >
      <img src="/branding/logo-mark.webp" alt="" width="160" height="160" />
      <span>Children Universe</span>
    </div>
  );
}
