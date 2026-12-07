"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC]">
      <Image
        src="/nevo-logo.png"
        alt="NEVO"
        width={240}
        height={91}
        priority
        className="h-11 w-auto object-contain"
      />
      <p className="mt-4 text-sm font-semibold text-slate-600">
        Đang chuyển hướng…
      </p>
    </div>
  );
}
