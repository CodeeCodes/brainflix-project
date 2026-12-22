import { useEffect, useState } from "react";

// Small things (likes and comments) are kept in localStorage
export const useStored = (key, initial) => {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Couldn't save on this device", error);
    }
  }, [key, value]);
  return [value, setValue];
};

// Uploaded videos are too big for that, so they go in the browser's database
const STORE = "videos";

const open = () =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open("brainflix", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const run = async (mode, action) => {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = action(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
};

export const loadUploads = () => run("readonly", (store) => store.getAll());
export const saveUpload = (video) => run("readwrite", (store) => store.put(video));
export const deleteUpload = (id) => run("readwrite", (store) => store.delete(id));
