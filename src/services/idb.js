import { openDB } from 'idb';

const DB_NAME = 'AfghanSodaDB';
const DB_VERSION = 1;
const STORE_NAMES = {
  RATES: 'exchangeRates',
  NEWS: 'newsArticles',
  ALL_RATES: 'allRates'
};

export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAMES.RATES)) {
        db.createObjectStore(STORE_NAMES.RATES, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_NAMES.NEWS)) {
        db.createObjectStore(STORE_NAMES.NEWS, { keyPath: 'id', autoIncrement: true });
      }
      if (!db.objectStoreNames.contains(STORE_NAMES.ALL_RATES)) {
        db.createObjectStore(STORE_NAMES.ALL_RATES, { keyPath: 'key' });
      }
    },
  });
};

export const storeData = async (storeName, data) => {
  try {
    const db = await initDB();
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    
    if (Array.isArray(data)) {
      for (const item of data) {
        await store.put(item);
      }
    } else {
      await store.put(data);
    }
    
    await tx.done;
  } catch (error) {
    console.error(`Error storing data in ${storeName}:`, error);
    throw error;
  }
};

export const getData = async (storeName, key) => {
  try {
    const db = await initDB();
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const result = await store.get(key);
    await tx.done;
    return result;
  } catch (error) {
    console.error(`Error getting data from ${storeName}:`, error);
    return null;
  }
};

export const getAllData = async (storeName) => {
  try {
    const db = await initDB();
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const result = await store.getAll();
    await tx.done;
    return result;
  } catch (error) {
    console.error(`Error getting all data from ${storeName}:`, error);
    return [];
  }
};

export const deleteData = async (storeName, key) => {
  try {
    const db = await initDB();
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    await store.delete(key);
    await tx.done;
  } catch (error) {
    console.error(`Error deleting data from ${storeName}:`, error);
    throw error;
  }
};

export const clearStore = async (storeName) => {
  try {
    const db = await initDB();
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    await store.clear();
    await tx.done;
  } catch (error) {
    console.error(`Error clearing store ${storeName}:`, error);
    throw error;
  }
};
