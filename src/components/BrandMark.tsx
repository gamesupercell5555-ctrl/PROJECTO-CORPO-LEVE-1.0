interface BrandMarkProps {
  onClick?: () => void;
  subtle?: boolean;
}

export function BrandMark({ onClick, subtle = false }: BrandMarkProps) {
  const inner = (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={subtle ? "text-[#14532D]" : "text-[#238B45]"}
      >
        <circle cx="16" cy="16" r="14.5" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M10 21C14.5 9.5 22 10.5 22 10.5C22 10.5 20.5 18.5 10 21Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11 20.2C14.8 16.5 17.6 13.8 20.2 12.6"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-display text-lg font-semibold tracking-[0.04em] text-[#14532D] sm:text-xl">
        PROJECTO CORPO LEVE
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="text-left transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#238B45] whitespace-nowrap shrink-0"
      >
        {inner}
      </button>
    );
  }

  return inner;
}
