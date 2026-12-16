import { Href, Redirect, Stack, usePathname } from 'expo-router';
import { AuthProvider, useAuth } from '../auth';

function RouteGuard() {
  const { user, checking } = useAuth();
  const pathname = usePathname();
  const publicRoute = pathname === '/' || pathname === '/Login';

  if (!checking && !user && !publicRoute) return <Redirect href="/" />;
  if (!checking && user && publicRoute) {
    return <Redirect href={(user.role === 'officer' ? '/Dashboard' : '/PlantingActivities') as Href} />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function Layout() {
  return (
    <AuthProvider>
      <RouteGuard />
    </AuthProvider>
  );
}
