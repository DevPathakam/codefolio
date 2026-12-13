'use client';

import { usePortfolioStore } from '@/stores/portfolioStore';
import { Icon } from '@iconify/react';

const ModelStatusIndicator = () => {
  const loadingModel = usePortfolioStore((state) => state.loadingModel);
  const toggle = usePortfolioStore((state) => state.toggleChatbot);
  return (
    <button
      className="flex gap-1 mx-3 hover:bg-brand-primary-highlight hover:cursor-pointer"
      onClick={toggle}
    >
      <Icon
        icon={
          loadingModel
            ? 'line-md:loading-twotone-loop'
            : 'flat-color-icons:checkmark'
        }
        className="mt-1 text-[18px]"
      />
      <span className="p-1">
        {loadingModel ? 'Initializing Model' : 'Local AI is all ready to chat'}
      </span>
    </button>
  );
};

export default ModelStatusIndicator;
