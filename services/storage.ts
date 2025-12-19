
import { Registration } from '../types';

const STORAGE_KEY = 'learning_king_xmas_registrations';

export const getRegistrations = (): Registration[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load registrations", e);
    return [];
  }
};

export const saveRegistration = (reg: Registration): void => {
  const current = getRegistrations();
  // Avoid duplicates just in case
  const updated = [...current.filter(r => r.number !== reg.number), reg];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const deleteRegistration = (number: number): void => {
  const current = getRegistrations();
  const updated = current.filter(r => r.number !== number);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const clearRegistrations = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export const getAvailableNumbers = (max: number): number[] => {
  const registrations = getRegistrations();
  const taken = new Set(registrations.map(r => r.number));
  const available: number[] = [];
  for (let i = 1; i <= max; i++) {
    if (!taken.has(i)) {
      available.push(i);
    }
  }
  return available;
};
