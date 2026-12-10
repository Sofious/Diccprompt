import { useState } from "react";
import {
  getPromptsFromFolder,
  deletePromptFromFolder,
  savePromptQueried,
} from "../../store";
import NewPromptForm from "./NewPromptForm";

const PromptList = ({ folderName, onPromptsChange }) => {
  const [prompts, setPrompts] = useState(() => getPromptsFromFolder(folderName));
  const [editingPrompt, setEditingPrompt] = useState(null);
  const [copiedAlias, setCopiedAlias] = useState("");
  const [status, setStatus] = useState("");

  const refreshPrompts = () => {
    setPrompts(getPromptsFromFolder(folderName));
    if (onPromptsChange) {
      onPromptsChange();
    }
  };

  const handleDelete = (alias) => {
    if (!window.confirm(`¿Eliminar el prompt "${alias}"?`)) return;

    const deleted = deletePromptFromFolder(folderName, alias);
    if (deleted) {
      if (editingPrompt?.alias === alias) {
        setEditingPrompt(null);
      }
      setStatus(`Prompt "${alias}" eliminado.`);
      refreshPrompts();
    }
  };

  const handleUsePrompt = async (item) => {
    savePromptQueried(folderName, item.alias);
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(item.prompt);
        setCopiedAlias(item.alias);
        setTimeout(() => setCopiedAlias(""), 1800);
      } catch {
        // Ignorar si el navegador bloquea el portapapeles
      }
    }
    refreshPrompts();
  };

  if (!folderName) {
    return <p>Selecciona una carpeta para ver sus prompts.</p>;
  }

  return (
    <section className="prompt-list mt-4">
      <h3>Prompts en "{folderName}"</h3>

      {editingPrompt && (
        <div className="my-4">
          <h4>Editando: {editingPrompt.alias}</h4>
          <NewPromptForm
            key={editingPrompt.alias}
            selectedFolder={folderName}
            editingPrompt={editingPrompt}
            onSaved={() => {
              setEditingPrompt(null);
              refreshPrompts();
              setStatus("Prompt actualizado correctamente.");
            }}
            onCancelEdit={() => setEditingPrompt(null)}
          />
        </div>
      )}

      {status && <p role="status">{status}</p>}

      {prompts.length === 0 ? (
        <p>No hay prompts en esta carpeta todavía.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {prompts.map((item) => (
            <li key={item.alias} className="prompt-item">
              <div>
                <strong>{item.alias}</strong>
                <small> — Usos: {item.queried?.length || 0}</small>
                <p>{item.prompt}</p>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => handleUsePrompt(item)}>
                  {copiedAlias === item.alias ? "¡Copiado!" : "Copiar / Usar"}
                </button>
                <button type="button" onClick={() => setEditingPrompt(item)}>
                  Editar
                </button>
                <button type="button" onClick={() => handleDelete(item.alias)}>
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default PromptList;