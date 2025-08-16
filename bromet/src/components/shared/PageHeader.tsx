
import type { FC } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

const PageHeader: FC<PageHeaderProps> = ({ title, subtitle }) => {
  return (
    <div className="bg-secondary">
      <div className="container mx-auto px-4 md:px-6 text-center py-12 md:py-16">
        <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">{title}</h1>
        {subtitle && <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">{subtitle}</p>}
      </div>
    </div>
  );
};

export default PageHeader;
