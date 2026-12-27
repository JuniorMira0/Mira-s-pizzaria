interface SectionHeadingProps {
  kicker: string;
  title: string;
  description?: string;
  dark?: boolean;
}

const SectionHeading = ({
  kicker,
  title,
  description,
  dark = false,
}: SectionHeadingProps) => (
  <div className="mb-10 max-w-2xl md:mb-12">
    <p
      className={`text-sm font-semibold ${
        dark ? 'text-brand-gold' : 'text-brand-red'
      }`}
    >
      {kicker}
    </p>
    <h2
      className={`mt-2 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl ${
        dark ? 'text-white' : 'text-brand-dark'
      }`}
    >
      {title}
    </h2>
    {description && (
      <p
        className={`mt-3 md:text-lg ${
          dark ? 'text-white/70' : 'text-muted-foreground'
        }`}
      >
        {description}
      </p>
    )}
  </div>
);

export default SectionHeading;
