import { Store } from "../../components/Store";
import { Admin } from "../../components/Admin";
import { products } from "../../lib/db";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};
export default function AdminPage() {
  return (
    <Store route="admin" products={products()}>
      <Admin />
    </Store>
  );
}
