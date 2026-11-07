"use client";

import { LiOptionClient } from "@/components/ui/nav-items";
import { useClientContext } from "@/contexts/client-context";
import { Client } from "@/types/typesDB";
import { useEffect, useState } from "react";
import {
  FaMoneyBill1Wave,
  FaMoneyCheckDollar,
  FaNfcDirectional,
  FaUser,
} from "react-icons/fa6";
import SearchClient from "@/components/ui/search-client";

export default function HeaderSearch() {
  const { activeTab, setActiveTab, trySelectClient, selectedClientId } =
    useClientContext();

  const [tabError, setTabError] = useState("");

  useEffect(() => {
    if (!tabError) return;
    const timer = setTimeout(() => setTabError(""), 3000);
    return () => clearTimeout(timer);
  }, [tabError]);

  const handleClientSelect = (client: Client) =>
    trySelectClient(client.documentId);

  const activePageClient = (id: string) => {
    if (selectedClientId) {
      setActiveTab(id);
    } else {
      setTabError("Debe seleccionar un cliente");
    }
  };

  const styles = {
    header:
      "w-full bg-gray-200 dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 p-1.5 sticky top-8 z-2000 shadow-sm",
    container: "max-w-7xl",
    nav: "w-full border-b pt-1.5 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/80",
    ul: "flex items-center justify-start gap-0.5 text-xs font-medium text-gray-600 dark:text-gray-300 border-gray-200 bg-gray-200 dark:bg-gray-900/50",
    icon: "text-indigo-500 dark:text-indigo-400",
  };

  return (
    <>
      <header className={styles.header}>
        <div className={styles.container}>
          <SearchClient onSelectClient={handleClientSelect} />

          {tabError && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {tabError}
            </p>
          )}
        </div>
      </header>

      <nav className={styles.nav} aria-label="Secciones del cliente">
        <ul className={styles.ul} role="tablist">
          <LiOptionClient
            id="cliente"
            label="Cliente"
            icon={<FaUser className={styles.icon} aria-hidden="true" />}
            isActive={activeTab === "cliente"}
            onClick={activePageClient}
          />
          <LiOptionClient
            id="direccion"
            label="Dirección"
            icon={
              <FaNfcDirectional className={styles.icon} aria-hidden="true" />
            }
            isActive={activeTab === "direccion"}
            onClick={activePageClient}
          />
          <LiOptionClient
            id="pagosPendientes"
            label="Pagos pendientes"
            icon={
              <FaMoneyBill1Wave className={styles.icon} aria-hidden="true" />
            }
            isActive={activeTab === "pagosPendientes"}
            onClick={activePageClient}
          />
          <LiOptionClient
            id="pagosRealizados"
            label="Pagos realizados"
            icon={
              <FaMoneyCheckDollar className={styles.icon} aria-hidden="true" />
            }
            isActive={activeTab === "pagosRealizados"}
            onClick={activePageClient}
          />
        </ul>
      </nav>
    </>
  );
}
