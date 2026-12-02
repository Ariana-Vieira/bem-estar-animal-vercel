import { redirect } from "next/navigation";

// /AdminRacao sozinho leva ao Dashboard
export default function AdminInicio() {
    redirect("/AdminRacao/DashboardAdmin");
}
