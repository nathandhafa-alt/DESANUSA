export function FlyingBirds() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      <svg viewBox="0 0 64 40" className="flying-bird flying-bird--first absolute left-[-3rem] top-[16%] h-7 w-11">
        <path d="M52 18 63 16 52 14c-6-1-11 0-16 3C28 11 19 5 6 3c7 10 15 16 25 18-10 0-19 3-27 11 13-2 23-4 31-8 3 4 6 9 8 14 2-7 2-12 0-16 4-1 7-2 9-4Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 64 40" className="flying-bird flying-bird--second absolute left-[-3rem] top-[32%] h-5 w-8">
        <path d="M52 18 63 16 52 14c-6-1-11 0-16 3C28 11 19 5 6 3c7 10 15 16 25 18-10 0-19 3-27 11 13-2 23-4 31-8 3 4 6 9 8 14 2-7 2-12 0-16 4-1 7-2 9-4Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 64 40" className="flying-bird flying-bird--third absolute left-[-3rem] top-[52%] h-7 w-11">
        <path d="M52 18 63 16 52 14c-6-1-11 0-16 3C28 11 19 5 6 3c7 10 15 16 25 18-10 0-19 3-27 11 13-2 23-4 31-8 3 4 6 9 8 14 2-7 2-12 0-16 4-1 7-2 9-4Z" fill="currentColor" />
      </svg>
    </div>
  );
}
