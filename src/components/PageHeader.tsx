interface PageHeaderProps {
  title: string;
  description: string;
}

const PageHeader = ({ title, description }: PageHeaderProps) => (
  <header className="bg-brand-dark px-5 pb-24 pt-32 text-white md:pb-28 md:pt-40">
    <div className="mx-auto max-w-6xl">
      <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
        {title}
      </h1>
      <p className="mt-4 max-w-xl text-white/70 md:text-lg">{description}</p>
    </div>
  </header>
);

export default PageHeader;
