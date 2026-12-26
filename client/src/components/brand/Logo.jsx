import React from 'react';
import { OmniCheckLogo, OmniCheckWordmark } from './OmniCheckBrand';

export function LogoMark({ className = 'h-8 w-8' }) {
  return <OmniCheckLogo className={className} />;
}

export default function Logo({ variant = 'dark', to = '/platform', className = '', subtitle, badge }) {
  return (
    <OmniCheckWordmark
      variant={variant}
      to={to}
      subtitle={subtitle}
      badge={badge}
      className={className}
    />
  );
}
