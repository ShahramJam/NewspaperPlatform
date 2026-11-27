import { CmsNavBar } from '@/components/cms/CmsNavBar';

export default function CmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div dir="rtl" className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      <CmsNavBar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
