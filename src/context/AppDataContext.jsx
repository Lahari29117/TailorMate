
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AppDataContext = createContext(null);

const STORAGE_KEY = "tailormate-data";
const DB_NAME = "tailormate-db";
const STORE_NAME = "appData";

const initialData = {
  customers: [],
  orders: [],
  measurements: [],
};

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB is not supported"));
      return;
    }

    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function readDatabase(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(STORAGE_KEY);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function writeDatabase(db, data) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");

    transaction.objectStore(STORE_NAME).put(data, STORAGE_KEY);

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

export function AppDataProvider({ children }) {
  const [data, setData] = useState(initialData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let database;

    async function loadData() {
      try {
        database = await openDatabase();

        let savedData = await readDatabase(database);

        if (!savedData) {
          const oldData = localStorage.getItem(STORAGE_KEY);

          if (oldData) {
            savedData = JSON.parse(oldData);
            await writeDatabase(database, savedData);
          }
        }

        if (active) {
          setData({
            ...initialData,
            ...(savedData || {}),
          });
        }
      } catch (error) {
        console.error("IndexedDB loading failed:", error);

        try {
          const oldData = localStorage.getItem(STORAGE_KEY);

          if (active && oldData) {
            setData({
              ...initialData,
              ...JSON.parse(oldData),
            });
          }
        } catch (fallbackError) {
          console.error("Storage fallback failed:", fallbackError);
        }
      } finally {
        if (active) setReady(true);
      }
    }

    loadData();

    return () => {
      active = false;
      if (database) database.close();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;

    async function saveData() {
      try {
        const db = await openDatabase();
        await writeDatabase(db, data);
        db.close();
      } catch (error) {
        console.error("IndexedDB saving failed:", error);
      }
    }

    saveData();
  }, [data, ready]);

  function addCustomer(customer) {
    setData((previous) => ({
      ...previous,
      customers: [
        ...previous.customers,
        {
          ...customer,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  }

  function deleteCustomer(customerId) {
    setData((previous) => ({
      ...previous,
      customers: previous.customers.filter(
        (customer) => customer.id !== customerId
      ),
      orders: previous.orders.filter(
        (order) => order.customerId !== customerId
      ),
      measurements: previous.measurements.filter(
        (measurement) => measurement.customerId !== customerId
      ),
    }));
  }

  function addOrder(order) {
    setData((previous) => ({
      ...previous,
      orders: [
        ...previous.orders,
        {
          ...order,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  }

  function addMeasurement(measurement) {
    setData((previous) => ({
      ...previous,
      measurements: [
        ...previous.measurements,
        {
          ...measurement,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  }

  function updateMeasurement(measurementId, updates) {
    setData((previous) => ({
      ...previous,
      measurements: previous.measurements.map((measurement) =>
        measurement.id === measurementId
          ? {
              ...measurement,
              ...updates,
              updatedAt: new Date().toISOString(),
            }
          : measurement
      ),
    }));
  }

  const value = {
    customers: data.customers,
    orders: data.orders,
    measurements: data.measurements,
    addCustomer,
    deleteCustomer,
    addOrder,
    addMeasurement,
    updateMeasurement,
    ready,
  };

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error(
      "useAppData must be used inside AppDataProvider"
    );
  }

  return context;
}
