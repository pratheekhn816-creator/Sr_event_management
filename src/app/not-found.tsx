import Link from "next/link";
export default function NotFound() {
  return <main className="grid min-h-screen place-items-center p-6 text-center"><div><h1 className="gold-text text-5xl">Page not found</h1><Link href="/" className="btn btn-gold mt-6">Back to home</Link></div></main>;
}
