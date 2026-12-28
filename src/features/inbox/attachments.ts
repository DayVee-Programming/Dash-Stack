import type { Attachment } from "./mail";

// Keep binary attachments outside the JSON mailbox so a file cannot exhaust localStorage.
function withFiles<T>(mode: IDBTransactionMode, run: (files: IDBObjectStore) => T) {
  return new Promise<T>((resolve, reject) => {
    const request = indexedDB.open("dashstack-mail", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction("files", mode);
      transaction.onabort = () => reject(transaction.error);
      const result = run(transaction.objectStore("files"));
      transaction.oncomplete = () => resolve(result);
      database.close();
    };
  });
}

export function storeFiles(files: File[]) {
  return withFiles("readwrite", (store) => files.map((file) => {
    const id = crypto.randomUUID();
    store.add(file, id);
    return { id, name: file.name };
  }));
}

export async function deleteFiles(files: Attachment[]) {
  if (files.length) await withFiles("readwrite", (store) => {
    for (const file of files) store.delete(file.id);
  });
}

export async function download(file: Attachment) {
  const request = await withFiles("readonly", (store) => store.get(file.id));
  if (!request.result) throw new Error("Missing attachment");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(request.result);
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
