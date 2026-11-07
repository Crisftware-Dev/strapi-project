"use client";

import { cn } from "@/lib/utils";
import { SearchInput, SearchNames } from "./search";
import ModalIdentificator from "@/components/pages/control/contracts/Modal";
import { useClientSearch } from "@/hooks/useClientSearch";
import type { Client } from "@/types/typesDB";

interface SearchClientProps {
  onSelectClient: (client: Client) => boolean | void;
  showName?: boolean;
  showContract?: boolean;
  autoSelectSingle?: boolean;
  modalTitle?: string;
  className?: string;
}

export default function SearchClient({
  onSelectClient,
  showName = true,
  showContract = true,
  autoSelectSingle = true,
  modalTitle,
  className,
}: SearchClientProps) {
  const {
    identifierInput,
    setIdentifierInput,
    nameInput,
    contratoInput,
    setContratoInput,
    nameResults,
    idResults,
    isModalOpen,
    showError,
    errorMessage,
    isLoading,
    enableFetch,
    closeModal,
    selectClient,
    handleIdentifierSearch,
    handleNameSearch,
    handleContratoSearch,
  } = useClientSearch({ onSelectClient, autoSelectSingle });

  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-start sm:gap-4",
        className,
      )}
    >
      <SearchInput
        ariaLabel="Buscar por identificación"
        type="text"
        id="identifier"
        placeholder="RUC, Cédula o Pasaporte"
        value={identifierInput}
        onChange={(e) => setIdentifierInput(e.target.value)}
        onFocus={enableFetch}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleIdentifierSearch();
        }}
      />

      {showName && (
        <SearchInput
          ariaLabel="Buscar por nombres y apellidos"
          type="text"
          id="name"
          placeholder="Buscar por Apellidos y Nombres"
          value={nameInput}
          onChange={(e) => handleNameSearch(e.target.value)}
          onFocus={enableFetch}
        />
      )}

      {showContract && (
        <SearchInput
          ariaLabel="Buscar por contrato"
          type="text"
          id="contract"
          placeholder="Contrato"
          value={contratoInput}
          onChange={(e) => setContratoInput(e.target.value)}
          onFocus={enableFetch}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleContratoSearch();
          }}
        />
      )}

      <SearchNames
        showError={showError}
        errorMessage={errorMessage}
        nameResults={nameResults}
        isLoading={isLoading}
        handleClientSelect={selectClient}
      />

      <ModalIdentificator
        isOpen={isModalOpen}
        onClose={closeModal}
        resultados={idResults}
        handleClientSelect={selectClient}
        title={modalTitle}
      />
    </div>
  );
}
