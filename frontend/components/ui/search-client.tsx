"use client";

import { styles } from "@/app/styles/styles";
import { SearchInput } from "./search";
import { useState, type Dispatch, type SetStateAction } from "react";
import { Client } from "@/types/typesDB";
import { useClientContext } from "@/contexts/client-context";
import { useClients } from "@/hooks/useClients";

interface SearchClientProps {
  setIdResults: Dispatch<SetStateAction<Client[]>>;
  setNameResults: Dispatch<SetStateAction<Client[]>>;
  setIsModalOpen: Dispatch<SetStateAction<boolean>>;
  setSearchContrato: Dispatch<SetStateAction<string>>;
}

export default function SearchClient({
  setIdResults,
  setIsModalOpen,
  setSearchContrato,
  setNameResults,
}: SearchClientProps) {
  const { trySelectClient } = useClientContext();

  const [identifierInput, setIdentifierInput] = useState("");
  const [isFetchEnabled, setIsFetchEnabled] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [contratoInput, setContratoInput] = useState("");

  const { data } = useClients(isFetchEnabled);
  const clients = data || [];

  const handleIdentifierSearch = () => {
    if (!identifierInput.trim()) return;

    const found = clients.filter((c) =>
      c.identificacion.includes(identifierInput),
    );

    if (found.length === 1) {
      trySelectClient(found[0].documentId);
    } else {
      setIdResults(found);
      setIsModalOpen(true);
    }
  };

  const handleNameSearch = (value: string) => {
    setNameInput(value);

    if (!value.trim()) {
      setNameResults([]);
      return;
    }

    const filtered = clients.filter((client) => {
      const fullName = `${client.apellidos} ${client.nombres}`.toLowerCase();
      return fullName.includes(value.toLowerCase());
    });

    if (value.length > 2) {
      setNameResults(filtered);
    } else {
      setNameResults([]);
    }
  };

  const handleContratoSearch = () => {
    if (!contratoInput.trim()) return;
    setSearchContrato(contratoInput.trim());
  };

  return (
    <div className={styles.searchRow}>
      <SearchInput
        ariaLabel="Buscar por identificación"
        type="text"
        id="identifier"
        placeholder="RUC, Cédula o Pasaporte"
        value={identifierInput}
        onChange={(e) => setIdentifierInput(e.target.value)}
        onFocus={() => setIsFetchEnabled(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            handleIdentifierSearch();
          }
        }}
      />

      <SearchInput
        ariaLabel="Buscar por nombres y apellidos"
        type="text"
        id="name"
        placeholder="Buscar por Apellidos y Nombres"
        value={nameInput}
        onChange={(e) => handleNameSearch(e.target.value)}
      />

      <SearchInput
        ariaLabel="Buscar por contrato"
        type="text"
        id="contract"
        placeholder="Contrato"
        value={contratoInput}
        onChange={(e) => setContratoInput(e.target.value)}
        onFocus={() => setIsFetchEnabled(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            handleContratoSearch();
          }
        }}
      />
    </div>
  );
}
