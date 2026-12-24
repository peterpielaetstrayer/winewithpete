import Link from 'next/link';

const paths = [
  { label: 'Plan it myself', detail: 'Free table planner', href: '/guides/set-a-table' },
  { label: 'Plan it with Pete', detail: 'Gathering Blueprint · You host', href: '/plan' },
  { label: 'Have Pete host', detail: 'Private Signature Table', href: '/signature-table' },
];

export function GatheringPaths() {
  return (
    <nav aria-label="Ways to gather" className="mt-8 grid divide-y divide-black/15 border-y border-black/20 md:mt-10 md:grid-cols-3 md:divide-x md:divide-y-0">
      {paths.map(({ label, detail, href }) => {
        const content = (
          <>
            <span>
              <span className="block font-serif text-2xl leading-tight">{label}</span>
              <span className="mt-1 block text-sm leading-5 text-black/65">{detail}</span>
            </span>
            <span aria-hidden="true" className="text-xl text-[#9c3d24]">→</span>
          </>
        );
        const className = 'flex items-center justify-between gap-3 py-4 transition-colors hover:text-[#9c3d24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c3d24] md:px-5 md:py-6 md:first:pl-0 md:last:pr-0';

        // The free planner is a standalone HTML document served by a rewrite.
        return href === '/guides/set-a-table' ? (
          <a key={href} href={href} className={className}>{content}</a>
        ) : (
          <Link key={href} href={href} className={className}>{content}</Link>
        );
      })}
    </nav>
  );
}
