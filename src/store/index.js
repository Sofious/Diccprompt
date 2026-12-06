const LOCALSTORAGEKEY = "diccpromptsdata";

let diccPrompts = {
  folders: [],
  lastSync: null,
};

const folderTemplate = {
  name: "",
  created: null,
  updated: null,
  prompts: [],
};

const promptTemplate = {
  alias: "",
  prompt: "",
  created: null,
  updated: null,
  queried: [],
};

function saveToLocalStorage() {
  diccPrompts.lastSync = new Date().toISOString();
  window.localStorage.setItem(LOCALSTORAGEKEY, JSON.stringify(diccPrompts));
}

function loadFromLocalStorage() {
  const tmp = window.localStorage.getItem(LOCALSTORAGEKEY);
  if (tmp) {
    try {
      const parsed = JSON.parse(tmp);
      diccPrompts = {
        folders: Array.isArray(parsed.folders) ? parsed.folders : [],
        lastSync: parsed.lastSync || null,
      };
    } catch (error) {
      console.error("Error parsing localStorage data:", error);
    }
  }
}

// Cargar datos al iniciar el módulo
loadFromLocalStorage();

function getFolders() {
  return [...diccPrompts.folders];
}

function createFolder(folderName) {
  const cleanName = folderName.trim();
  if (!cleanName) return false;

  const exists = diccPrompts.folders.some(
    (fld) => fld.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (exists) return false;

  const now = new Date().toISOString();
  diccPrompts.folders.push({
    ...folderTemplate,
    name: cleanName,
    created: now,
    updated: now,
    prompts: [],
  });
  saveToLocalStorage();
  return true;
}

function deleteFolder(folderName) {
  const initialLength = diccPrompts.folders.length;
  diccPrompts.folders = diccPrompts.folders.filter(
    (fld) => fld.name !== folderName
  );
  if (diccPrompts.folders.length !== initialLength) {
    saveToLocalStorage();
    return true;
  }
  return false;
}

function getPromptsFromFolder(folderName) {
  const targetFolder = diccPrompts.folders.find((fld) => fld.name === folderName);
  return targetFolder ? [...targetFolder.prompts] : [];
}

function savePromptToFolder(folderName, alias, promptText) {
  const targetFolder = diccPrompts.folders.find((fld) => fld.name === folderName);
  if (!targetFolder) return false;

  const cleanAlias = alias.trim();
  const cleanPrompt = promptText.trim();
  if (!cleanAlias || !cleanPrompt) return false;

  const now = new Date().toISOString();
  const existingPrompt = targetFolder.prompts.find(
    (prt) => prt.alias.toLowerCase() === cleanAlias.toLowerCase()
  );

  if (existingPrompt) {
    existingPrompt.prompt = cleanPrompt;
    existingPrompt.updated = now;
  } else {
    targetFolder.prompts.push({
      ...promptTemplate,
      alias: cleanAlias,
      prompt: cleanPrompt,
      created: now,
      updated: now,
      queried: [],
    });
  }

  targetFolder.updated = now;
  saveToLocalStorage();
  return true;
}

function updatePromptInFolder(folderName, oldAlias, newAlias, newPromptText) {
  const targetFolder = diccPrompts.folders.find((fld) => fld.name === folderName);
  if (!targetFolder) return false;

  const targetPrompt = targetFolder.prompts.find((prt) => prt.alias === oldAlias);
  if (!targetPrompt) return false;

  const cleanAlias = newAlias.trim();
  const cleanPrompt = newPromptText.trim();
  if (!cleanAlias || !cleanPrompt) return false;

  const duplicateAlias = targetFolder.prompts.some(
    (prt) => prt.alias !== oldAlias && prt.alias.toLowerCase() === cleanAlias.toLowerCase()
  );
  if (duplicateAlias) return false;

  const now = new Date().toISOString();
  targetPrompt.alias = cleanAlias;
  targetPrompt.prompt = cleanPrompt;
  targetPrompt.updated = now;
  targetFolder.updated = now;

  saveToLocalStorage();
  return true;
}

function deletePromptFromFolder(folderName, alias) {
  const targetFolder = diccPrompts.folders.find((fld) => fld.name === folderName);
  if (!targetFolder) return false;

  const initialLength = targetFolder.prompts.length;
  targetFolder.prompts = targetFolder.prompts.filter((prt) => prt.alias !== alias);

  if (targetFolder.prompts.length !== initialLength) {
    targetFolder.updated = new Date().toISOString();
    saveToLocalStorage();
    return true;
  }
  return false;
}

function savePromptQueried(folderName, alias) {
  const targetFolder = diccPrompts.folders.find((fld) => fld.name === folderName);
  if (!targetFolder) return false;

  const targetPrompt = targetFolder.prompts.find((prt) => prt.alias === alias);
  if (!targetPrompt) return false;

  targetPrompt.queried.push(new Date().toISOString());
  saveToLocalStorage();
  return true;
}

export {
  saveToLocalStorage,
  loadFromLocalStorage,
  getFolders,
  createFolder,
  deleteFolder,
  getPromptsFromFolder,
  savePromptToFolder,
  updatePromptInFolder,
  deletePromptFromFolder,
  savePromptQueried,
};