import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-3xl font-bold">ไม่พบหน้านี้</h1>
      <Link to="/" className="text-primary underline">
        กลับหน้าแรก
      </Link>
    </section>
  );
}
