import { hasFreshSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function LoginLayout({ children }: { children: React.ReactNode }) {
    // Only bounce when the session is actually usable; an expiring token whose refresh failed
    // would otherwise loop between "/" and "/login".
    if (await hasFreshSession()) redirect('/');

    return children;
}
