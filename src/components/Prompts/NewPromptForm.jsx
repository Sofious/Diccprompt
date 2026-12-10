import { useState } from "react";
import {
  getFolders,
  savePromptToFolder,
  updatePromptInFolder,
} from "../../store";

const NewPromptForm = ({
  selectedFolder = "",
  editingPrompt = null,
  onSaved,
  onCancelEdit,
}) => {
  const folders = getFolders();

  const [folder, setFolder] = useState(
    selectedFolder || (folders[0] ? folders[0].name : "")
  );
  const [alias, setAlias] = useState(editingPrompt?.alias || "");
  const [prompt, setPrompt] = useState(editingPrompt?.prompt || "");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback("");

    if (!folder) {
      setFeedback("Primero crea o selecciona una carpeta.");
      return;
    }

    if (!alias.trim() || !prompt.trim()) {
      setFeedback("Completa tanto el alias como el texto del prompt.");
      return;
    }

    if (editingPrompt) {
      if (!updatePromptInFolder(folder, editingPrompt.alias, alias, prompt)) {
        setFeedback("No se pudo actualizar (verifica que el alias no esté repetido).");
        return;
      }
      setFeedback("Prompt actualizado correctamente.");
    } else {
      if (!savePromptToFolder(folder, alias, prompt)) {
        setFeedback("No se pudo guardar el prompt.");
        return;
      }
      setFeedback("Prompt guardado correctamente.");
      setAlias("");
      setPrompt("");
    }

    if (onSaved) {
      onSaved(folder);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="prompt-form flex flex-col gap-3">
      <div>
        <label htmlFor="prompt-folder">Carpeta</label>
        <select
          id="prompt-folder"
          value={folder}
          disabled={Boolean(editingPrompt)}
          onChange={(e) => setFolder(e.target.value)}
        >
          {folders.length === 0 ? (
            <option value="">Sin carpetas disponibles</option>
          ) : (
            folders.map((fld) => (
              <option key={fld.name} value={fld.name}>
                {fld.name}
              </option>
            ))
          )}
        </select>
      </div>

      <div>
        <label htmlFor="prompt-alias">Alias</label>
        <input
          id="prompt-alias"
          type="text"
          placeholder="Ej. Resumen de código"
          value={alias}
          onChange={(e) => setAlias(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="prompt-content">Prompt</label>
        <textarea
          id="prompt-content"
          rows={5}
          placeholder="Escribe aquí el contenido del prompt..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </div>

      {feedback && <p role="status">{feedback}</p>}

      <div className="flex gap-2">
        <button type="submit">
          {editingPrompt ? "Actualizar Prompt" : "Guardar Prompt"}
        </button>

        {editingPrompt && onCancelEdit && (
          <button type="button" onClick={onCancelEdit}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
};

export default NewPromptForm;