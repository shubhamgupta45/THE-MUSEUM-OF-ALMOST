import { Suspense } from "react";
import { Studio } from "./studio";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Reality Generator · Fictional exhibition",
  robots: { index: false },
};
export default function Page() {
  return (
    <div className="wrap studio">
      <Suspense fallback={<p>Opening archive…</p>}>
        <Studio
          local={process.env.LOCAL_AI === "1"}
          ready={process.env.LOCAL_AI === "1" || !!process.env.OPENAI_API_KEY}
        />
      </Suspense>
    </div>
  );
}
