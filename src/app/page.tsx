"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC]">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-nevo-600 font-display text-xl font-black text-white shadow-nevo-glow">
        N
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-600">
        Đang chuyển hướng…
      </p>
    </div>
  );
}
