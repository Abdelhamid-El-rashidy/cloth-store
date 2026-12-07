export function AuthShell({
  title,
  subtitle,
  children,
  image
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  image: string;
}) {
  return (
    <div className="container-page py-10 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft lg:grid-cols-2">
        <div className="p-6 sm:p-10">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="Vecloes" className="h-9 w-9 rounded-full object-cover" />
            <p className="font-display text-2xl font-semibold text-ink-800">Vecloes</p>
          </div>
          <h1 className="mt-8 font-display text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-ink-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
        <div className="relative hidden min-h-[420px] lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-ink-950/20" />
        </div>
      </div>
    </div>
  );
}
