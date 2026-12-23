import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center space-y-4">
      <h1 className="font-headline text-4xl font-bold text-on-surface">404</h1>
      <p className="text-sm text-on-surface-variant">
        The page you are looking for could not be found.
      </p>
      <Link
        href="/"
        className="inline-block rounded-full bg-primary text-on-primary px-6 py-2.5 text-sm font-semibold hover:bg-primary-container"
      >
        Back to Zyro Store
      </Link>
    </div>
  );
}
