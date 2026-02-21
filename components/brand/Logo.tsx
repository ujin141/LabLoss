import Image from 'next/image';
import { cn } from '@/lib/utils';

type LogoVariant = 'mark' | 'lockup';

interface LogoProps {
  variant?: LogoVariant;
  size?: number;
  className?: string;
  colorMode?: 'default';
}

export default function Logo({
  variant = 'lockup',
  size = 28,
  className,
}: LogoProps) {
  const src = variant === 'mark' ? '/brand/labloss-mark.png' : '/brand/labloss-lockup.png';
  const width = variant === 'mark' ? size : Math.round(size * 3.2);
  const height = size;

  return (
    <Image
      src={src}
      alt="LabLoss"
      width={width}
      height={height}
      className={cn('select-none', className)}
      style={{ width: 'auto', height: 'auto', maxWidth: '100%' }}
      priority
    />
  );
}
