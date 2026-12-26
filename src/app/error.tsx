"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <main className="grid min-h-screen place-items-center p-6 text-center"><div><h1 className="text-3xl">Something went wrong</h1><button onClick={reset} className="btn btn-gold mt-6">Try again</button></div></main>;
}
