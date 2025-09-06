// A simple wrapper around IndexedDB
const DB_NAME = 'PuzzleFlowDB';
const DB_VERSION = 1;
const STORE_NAME = 'levels';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
    if (dbPromise) {
        return dbPromise;
    }
    dbPromise = new Promise((resolve, reject) => {
        if (typeof window === 'undefined' || !window.indexedDB) {
            return reject('IndexedDB not supported');
        }
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
            }
        };
    });
    return dbPromise;
}

async function saveLevels(levels: string[]): Promise<void> {
    try {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        await new Promise((resolve, reject) => {
            const clearRequest = store.clear();
            clearRequest.onsuccess = resolve;
            clearRequest.onerror = () => reject(clearRequest.error);
        });
        
        for (const level of levels) {
             store.add({ data: level });
        }
        
        await new Promise((resolve, reject) => {
            tx.oncomplete = () => resolve(undefined);
            tx.onerror = () => reject(tx.error);
        });

    } catch (error) {
        console.error('Failed to save levels to IndexedDB', error);
    }
}


async function getLevels(): Promise<string[]> {
    try {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const request = store.getAll();

        return new Promise<string[]>((resolve, reject) => {
            request.onsuccess = () => {
                const levels = request.result.map(item => item.data);
                resolve(levels);
            };
            request.onerror = () => {
                reject(request.error);
            };
        });
    } catch (error) {
        console.error('Failed to get levels from IndexedDB', error);
        return [];
    }
}

async function clearLevels(): Promise<void> {
     try {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const request = store.clear();
        
        await new Promise((resolve, reject) => {
           request.onsuccess = () => resolve(undefined);
           request.onerror = () => reject(request.error);
        });
    } catch (error) {
        console.error('Failed to clear levels from IndexedDB', error);
    }
}

export const db = {
    saveLevels,
    getLevels,
    clearLevels
};