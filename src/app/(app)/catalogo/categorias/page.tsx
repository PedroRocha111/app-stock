import { redirect } from "next/navigation";

export default function OldCategoriesPage() {
  redirect("/catalogo/gerir?tipo=categorias");
}
