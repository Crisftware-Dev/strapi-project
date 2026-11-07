import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useClients } from "@/hooks/useClients";
import { useClientByContrato } from "@/hooks/useClientByContrato";
import type { Client } from "@/types/typesDB";

interface UseClientSearchOptions {
  onSelectClient: (client: Client) => boolean | void;
  autoSelectSingle?: boolean;
}

const NAME_MIN_LENGTH = 2;
const NAME_DEBOUNCE_MS = 250;

export function useClientSearch({
  onSelectClient,
  autoSelectSingle = true,
}: UseClientSearchOptions) {
  const [identifierInput, setIdentifierInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [contratoInput, setContratoInput] = useState("");
  const [submittedContrato, setSubmittedContrato] = useState("");

  const [nameResults, setNameResults] = useState<Client[]>([]);
  const [idResults, setIdResults] = useState<Client[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isFetchEnabled, setIsFetchEnabled] = useState(false);

  const { data, isLoading } = useClients(isFetchEnabled);
  const clients = useMemo(() => data ?? [], [data]);

  const { data: contratoResults, isLoading: isContratoLoading } =
    useClientByContrato(submittedContrato, submittedContrato.length > 0);

  const onSelectRef = useRef(onSelectClient);
  onSelectRef.current = onSelectClient;

  const showErrorMessage = useCallback((message: string) => {
    setErrorMessage(message);
    setShowError(true);
  }, []);

  useEffect(() => {
    if (!showError) return;
    const timer = setTimeout(() => setShowError(false), 3000);
    return () => clearTimeout(timer);
  }, [showError]);

  const enableFetch = useCallback(() => setIsFetchEnabled(true), []);

  const closeModal = useCallback(() => setIsModalOpen(false), []);

  const reset = useCallback(() => {
    setIdentifierInput("");
    setNameInput("");
    setContratoInput("");
    setSubmittedContrato("");
    setNameResults([]);
    setIdResults([]);
    setIsModalOpen(false);
    setShowError(false);
  }, []);

  const selectClient = useCallback(
    (client: Client) => {
      const accepted = onSelectRef.current(client);
      if (accepted === false) return false;
      reset();
      return true;
    },
    [reset],
  );

  const handleIdentifierSearch = useCallback(() => {
    const term = identifierInput.trim().toLowerCase();
    if (!term) return;

    enableFetch();

    const found = clients.filter((client) =>
      (client.identificacion ?? "").toLowerCase().includes(term),
    );

    if (found.length === 0) {
      showErrorMessage("No se encontró ningún cliente con esa identificación");
      return;
    }

    if (found.length === 1 && autoSelectSingle) {
      selectClient(found[0]);
      return;
    }

    setIdResults(found);
    setIsModalOpen(true);
  }, [
    identifierInput,
    clients,
    autoSelectSingle,
    enableFetch,
    selectClient,
    showErrorMessage,
  ]);

  const handleNameSearch = useCallback(
    (value: string) => {
      setNameInput(value);
      enableFetch();
    },
    [enableFetch],
  );

  useEffect(() => {
    const term = nameInput.trim().toLowerCase();

    if (term.length <= NAME_MIN_LENGTH) {
      setNameResults([]);
      return;
    }

    const timer = setTimeout(() => {
      const filtered = clients.filter((client) => {
        const fullName = `${client.apellidos ?? ""} ${client.nombres ?? ""}`
          .trim()
          .toLowerCase();
        return fullName.includes(term);
      });
      setNameResults(filtered);
    }, NAME_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [nameInput, clients]);

  const handleContratoSearch = useCallback(() => {
    const term = contratoInput.trim();
    if (!term) return;

    enableFetch();
    setSubmittedContrato(term);
  }, [contratoInput, enableFetch]);

  useEffect(() => {
    if (!submittedContrato || isContratoLoading) return;

    const client = contratoResults?.[0];
    if (client) {
      selectClient(client);
      return;
    }

    setSubmittedContrato("");
    showErrorMessage("No se encontró ningún cliente con ese contrato");
  }, [
    contratoResults,
    isContratoLoading,
    submittedContrato,
    selectClient,
    showErrorMessage,
  ]);

  return {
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
    isContratoLoading,
    enableFetch,
    closeModal,
    reset,
    selectClient,
    showErrorMessage,
    handleIdentifierSearch,
    handleNameSearch,
    handleContratoSearch,
  };
}
