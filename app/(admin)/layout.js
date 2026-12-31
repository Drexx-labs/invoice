import { AuthGate } from '@/components/Auth';
import Shell from '@/components/Shell';

export default function AdminLayout({ children }) {
  return (
    <AuthGate>
      <Shell>{children}</Shell>
    </AuthGate>
  );
}
