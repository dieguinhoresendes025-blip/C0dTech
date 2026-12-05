type BrandLogoProps = {
  compact?: boolean;
};

export default function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-3">
      <img
        src="/IMG-20261204-WA0003.jpg"
        alt="Logo Codtech"
        className={`${compact ? 'h-10 w-10' : 'h-14 w-14'} rounded-full object-cover ring-1 ring-purple-400/40`}
      />
      {!compact && <span className="text-lg font-semibold tracking-tight text-white">Codtech</span>}
    </span>
  );
}
