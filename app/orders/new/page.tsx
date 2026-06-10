import { redirect } from "next/navigation";

export default function NewOrderPage() {
  redirect("/orders?new=1");
}
