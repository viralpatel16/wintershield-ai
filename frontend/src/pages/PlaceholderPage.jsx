export default function PlaceholderPage({
  title,
  description,
  icon: Icon
}) {

  return (
    <section className="glass-panel flex min-h-[420px]
      flex-col items-center justify-center
      px-6 py-12 text-center">

      <div className="mb-6 rounded-2xl
        border border-sky-500/20 bg-sky-500/10 p-6">

        <Icon
          size={42}
          className="text-sky-400"
        />

      </div>

      <h1 className="text-3xl font-bold text-white">
        {title}
      </h1>

      <p className="mt-3 max-w-lg text-sm
        leading-relaxed text-slate-400">

        {description}

      </p>

      <div className="mt-6 rounded-full
        border border-sky-500/20 bg-sky-500/5
        px-4 py-2 text-xs text-sky-400">

        Module integration in progress

      </div>

    </section>
  );
}