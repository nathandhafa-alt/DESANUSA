import { Bird } from "lucide-react";

export function FlyingBirds() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      <Bird
        className="flying-bird flying-bird--first absolute left-[-3rem] top-[16%] size-7 text-earth"
        strokeWidth={1.8}
      />
      <Bird
        className="flying-bird flying-bird--second absolute left-[-3rem] top-[32%] size-5 text-earth"
        strokeWidth={1.8}
      />
      <Bird
        className="flying-bird flying-bird--third absolute left-[-3rem] top-[52%] size-7 text-earth"
        strokeWidth={1.8}
      />
    </div>
  );
}
