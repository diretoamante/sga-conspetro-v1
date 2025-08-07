import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description }) => {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>
      {description && <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">{description}</p>}
    </div>
  );
};