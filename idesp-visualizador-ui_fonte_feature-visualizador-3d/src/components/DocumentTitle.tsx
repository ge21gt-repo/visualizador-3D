import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { GetContextInfo } from "../service/context-map";

const FALLBACK_TITLE = "Novo contexto";

export function DocumentTitle() {
  const form = useForm();
  const { data } = GetContextInfo({ form });
  const prefixRef = useRef<string>("");

  if (!prefixRef.current) {
    prefixRef.current = document.title || "";
  }

  useEffect(() => {
    const title = (data as { title?: string } | undefined)?.title;
    const base = prefixRef.current;
    if (title && title !== FALLBACK_TITLE) {
      document.title = base ? `${base} - ${title}` : title;
    } else {
      document.title = base;
    }
  }, [data]);

  useEffect(() => {
    const initial = prefixRef.current;
    return () => {
      document.title = initial;
    };
  }, []);

  return null;
}
