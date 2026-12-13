import { Icon } from '@iconify/react';
import Link from 'next/link';
import { DownloadResumeButton } from '../client/portfolio/DownloadResumeButton';
import { FooterFileType } from '../client/portfolio/FooterFileType';
import { FooterLineCounts } from '../client/portfolio/FooterLineCounts';
import { getEmail } from '@/utils/commonHelper';
import ModelStatusIndicator from '../client/ModelStatusIndicator';

export const AppFooter = () => {
  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 w-full text-gray-400 px-1 bg-brand-primary-deep-dark text-[12px] border-t border-brand-border flex gap-3 justify-between">
      {/* Left side */}
      <div className="flex gap-1">
        <Link
          href={
            'https://github.com/DevPathakam/personal-branding-site/tree/main'
          }
          target="_blank"
          className="hidden md:flex gap-1 hover:bg-brand-primary-highlight hover:cursor-pointer p-1"
        >
          <Icon icon="fluent:branch-16-regular" className="text-[18px]" />
          <span>main*</span>
        </Link>

        <DownloadResumeButton />

        <ModelStatusIndicator />
      </div>

      {/* Right side */}
      <div className="flex gap-3">
        <div className="hidden md:flex gap-1 p-1">
          <FooterLineCounts />
        </div>

        <div className="flex gap-1 p-1">
          <Icon icon="material-symbols:mail" className="text-[18px]" />
          <span>{getEmail()}</span>
        </div>

        <div className="hidden md:flex gap-1 p-1">
          <FooterFileType />
        </div>

        <Link
          href={'https://nextjs.org/'}
          target="_blank"
          className="hidden md:flex gap-1 hover:bg-brand-primary-highlight hover:cursor-pointer p-1"
        >
          <Icon icon="lineicons:nextjs" className="text-[18px]" />
          <span>Powered by Next.js</span>
        </Link>
      </div>
    </footer>
  );
};
