"use client";

import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/admin/dashboard", label: "Visão Geral", icon: "dashboard" },
  { href: "/admin/products", label: "Produtos", icon: "inventory_2" },
  { href: "/admin/promotions", label: "Promoções", icon: "local_offer" },
  { href: "/admin/categories", label: "Categorias", icon: "category" },
  { href: "/admin/orders", label: "Pedidos", icon: "local_shipping" },
  { href: "/admin/nota-fiscal", label: "Notas Fiscais", icon: "receipt_long" },
  { href: "/admin/correios", label: "Correios", icon: "local_post_office" },
  { href: "/admin/returns", label: "Devoluções", icon: "assignment_return" },
  { href: "/admin/employees", label: "Funcionários", icon: "badge" },
  { href: "/admin/customers", label: "Clientes", icon: "group" },
  { href: "/admin/email", label: "Email", icon: "mail" },
  { href: "/admin/expenses", label: "Gastos", icon: "bar_chart" },
];

const Sidebar = () => {
  const pathname = usePathname();

  const { logout } = useAuth();

  return (
    // Adicionado `h-screen` e `sticky top-0` para garantir que a sidebar ancore na tela
    <aside className="flex h-screen w-64 flex-col bg-white p-4 shadow-lg dark:bg-primary sticky top-0">
      <div className="flex items-center gap-2 p-4">
        <span className="material-symbols-outlined text-accent text-3xl">
          eyeglasses
        </span>
        <h1 className="text-xl font-bold">Óculos Admin</h1>
      </div>

      {/* AQUI ESTÁ A MUDANÇA PRINCIPAL */}
      <nav className="mt-8 flex flex-1 flex-col justify-between">
        {/* Agrupador para os links de navegação principais */}
        <div>
          <ul className="space-y-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`flex items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium ${
                      isActive
                        ? "bg-accent/20 dark:bg-accent/30"
                        : "hover:bg-accent/10 dark:hover:bg-accent/20"
                    }`}
                  >
                    <span className="material-symbols-outlined">
                      {link.icon}
                    </span>
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <ul className="space-y-2">
            <li>
              <Link
                href="/" // tem q por o link pro site principal
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium hover:bg-accent/10 dark:hover:bg-accent/20"
              >
                <span className="material-symbols-outlined">public</span>
                Ver Site
              </Link>
            </li>
            <li>
              <button
                onClick={logout}
                className="flex cursor-pointer items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium hover:bg-accent/10 dark:hover:bg-accent/20"
              >
                <span className="material-symbols-outlined">logout</span>
                Sair
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
