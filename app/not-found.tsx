import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-moringa-700">404</p>
      <h1 className="mt-2 text-3xl font-bold text-moringa-900">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page or moringa product you are looking for could not be found.
      </p>
      <Link href="/" className="mt-6">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
}
