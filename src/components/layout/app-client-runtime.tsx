"use client";

import { useEffect } from "react";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { CommandSearchDialog } from "@/components/layout/command-search";
import { CreateDocumentModal } from "@/components/layout/create-document-modal";
import { AuthModal } from "@/components/layout/auth-modal";
import { ToastViewport } from "@/components/ui/toast-viewport";

export function AppClientRuntime() {
  const theme = useKnowledgeStore((s) => s.theme);
  const setCommandOpen = useKnowledgeStore((s) => s.setCommandOpen);
  const setClientNowMs = useKnowledgeStore((s) => s.setClientNowMs);
  const bootstrapFromServer = useKnowledgeStore((s) => s.bootstrapFromServer);

  // Rehydrate UI theme, sync live clock, and load data from JSON server strictly after mount
  useEffect(() => {
    void useKnowledgeStore.persist.rehydrate();
    setClientNowMs(Date.now());
    void bootstrapFromServer();
  }, [setClientNowMs, bootstrapFromServer]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const current = useKnowledgeStore.getState().commandOpen;
        setCommandOpen(!current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setCommandOpen]);

  return (
    <>
      <CommandSearchDialog />
      <CreateDocumentModal />
      <AuthModal />
      <ToastViewport />
    </>
  );
}
