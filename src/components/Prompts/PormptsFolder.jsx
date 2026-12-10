import { useState } from "react";
import Folder from "../Folder";
import PromptList from "./PromptList";
import { getFolders, createFolder, deleteFolder } from "../../store";

const PromptsFolder = () => {
  const [folders, setFolders] = useState(() => getFolders());
  const [folderName, setFolderName] = useState("");
  const [selectedFolder, setSelectedFolder] = useState(
    () => getFolders()[0]?.name || ""
  );

  const refreshFolders = () => {
    const updated = getFolders();
    setFolders(updated);
    if (selectedFolder && !updated.some((f) => f.name === selectedFolder)) {
      setSelectedFolder(updated[0]?.name || "");
    }
  };

  const handleCreateFolder = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!/^\s*$/.test(folderName)) {
      const created = createFolder(folderName);
      if (created) {
        refreshFolders();
        setSelectedFolder(folderName.trim());
        setFolderName("");
      }
    }
  };

  const handleDeleteFolder = (nameToDelete) => {
    const target = folders.find((fld) => fld.name === nameToDelete);
    const count = target ? target.prompts.length : 0;
    const message =
      count > 0
        ? `¿Eliminar la carpeta "${nameToDelete}" y sus ${count} prompts?`
        : `¿Eliminar la carpeta "${nameToDelete}"?`;
    if (!window.confirm(message)) return;

    if (deleteFolder(nameToDelete)) {
      refreshFolders();
    }
  };

  return (
    <>
      <h2>Prompts Folder</h2>
      <section className="folder-create">
        <input
          type="text"
          name="folderName"
          value={folderName}
          placeholder="Folder name"
          aria-label="Folder name"
          onChange={(e) => setFolderName(e.target.value)}
        />
        <button
          type="button"
          aria-label="Create folder"
          onClick={handleCreateFolder}
        >
          +
        </button>
      </section>

      <section className="flex flex-wrap gap-4">
        {folders.map((folder) => (
          <div key={folder.name} className="flex flex-col gap-1">
            <div onClick={() => setSelectedFolder(folder.name)}>
              <Folder
                folderName={folder.name}
                amountOfPrompts={folder.prompts.length}
                lastModified={folder.updated}
              />
            </div>
            <button
              type="button"
              onClick={() => handleDeleteFolder(folder.name)}
            >
              Eliminar carpeta
            </button>
          </div>
        ))}
      </section>

      <PromptList
        key={selectedFolder}
        folderName={selectedFolder}
        onPromptsChange={refreshFolders}
      />
    </>
  );
};

export default PromptsFolder;