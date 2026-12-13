'use client';

import { usePortfolioStore } from '@/stores/portfolioStore';
import { Icon } from '@iconify/react';

export const ToggleChat = () => {
  const toggle = usePortfolioStore((state) => state.toggleChatbot);
  return (
    <button
      className="bg-transparent hover:cursor-pointer hover:opacity-50"
      onClick={toggle}
    >
      <Icon icon={'boxicons:dock-bottom-filled'} className="text-[23px]" />
    </button>
  );
};
