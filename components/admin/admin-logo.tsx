'use client';

import Image from 'next/image';

export function AdminLogo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center ${className}`}>
      <Image
        src="/applogo.png"
        alt="PricePulse AI"
        width={150}
        height={50}
        className="h-10 w-auto object-contain"
        priority
      />
    </div>
  );
}

