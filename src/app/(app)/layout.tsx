import FloatingSidebar from '@/components/sidebar/floating-sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FloatingSidebar />
      {children}
    </>
  );
}
