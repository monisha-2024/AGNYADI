
import { Link, useLocation } from "react-router-dom";
import { CheckCircle } from "lucide-react";

export default function OrderSuccess() {
  const { state } = useLocation();
  const order = state?.order;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-center text-white">
      <div className="max-w-lg rounded-3xl border border-white/10 bg-[#111] p-10">
        <CheckCircle size={65} className="mx-auto mb-6 text-[#d6b77a]" />

        <p className="mb-3 tracking-[0.3em] text-[#d6b77a]">
          AGNYADI
        </p>

        <h1 className="mb-4 text-3xl font-bold">
          Order Placed Successfully!
        </h1>

        <p className="mb-5 text-gray-400">
          Thank you for shopping with us. Your order has been received.
        </p>

        {order?.id && (
          <p className="mb-3">
            Order Number: <span className="text-[#d6b77a]">#{order.id}</span>
          </p>
        )}

        <p className="mb-8 text-sm text-gray-400">
          Payment Method: Cash on Delivery
        </p>

        <Link
          to="/products"
          className="inline-block rounded-full bg-[#d6b77a] px-8 py-3 font-semibold text-black"
        >
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}
