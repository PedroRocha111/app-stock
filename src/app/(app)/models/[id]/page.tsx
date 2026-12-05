import { redirect } from "next/navigation";

// O histórico por modelo passou para o catálogo.
export default async function OldModelPage({ params }: PageProps<"/models/[id]">) {
  const { id } = await params;
  redirect(`/catalogo/modelo/${id}`);
}
