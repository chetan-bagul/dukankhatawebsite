export default function PublicPageHeader({ title, children }) {
  return (
    <header className="border-b border-brand-700 bg-brand-950 bg-[radial-gradient(ellipse_at_85%_0%,var(--color-brand-700),transparent_63%)] text-white">
      <div className="mx-auto max-w-7xl px-4 py-11 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <h1 className="text-[clamp(2.6rem,6.5vw,5rem)] leading-none font-semibold tracking-[-0.055em] devanagari:leading-tight devanagari:tracking-normal">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-100 sm:mt-5 sm:text-xl">{children}</p>
      </div>
    </header>
  );
}
