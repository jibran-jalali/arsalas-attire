type SectionTitleProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  center?: boolean;
};

export function SectionTitle({ eyebrow, title, subtitle, center }: SectionTitleProps) {
  return (
    <div className={`space-y-4 ${center ? "text-center" : ""}`}>
      <p className="lux-eyebrow">{eyebrow}</p>
      <h2 className="lux-title">{title}</h2>
      <div className={`lux-divider ${center ? "mx-auto" : ""}`} />
      {subtitle ? <p className={`lux-subtitle ${center ? "mx-auto" : ""}`}>{subtitle}</p> : null}
    </div>
  );
}

