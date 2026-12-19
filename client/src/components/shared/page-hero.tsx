interface Props {
  title: string;
  lead: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
}

/** Dark band at the top of each screen. `aside` sits beside the title on wide screens. */
export function PageHero({ title, lead, aside, children }: Props) {
  return (
    <section className="hero-bg pt-10 pb-24 text-white sm:pt-14">
      <div className="wrap grid items-center gap-8 lg:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <h1 className="max-w-2xl text-4xl font-bold text-balance sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-xl text-lg text-white/70">{lead}</p>
          {children}
        </div>
        {aside}
      </div>
    </section>
  );
}

/** Pulls the first block of page content up over the hero. */
export const PageBody = ({ children }: { children: React.ReactNode }) => <div className="wrap relative -mt-14">{children}</div>;
