const databaseFileName = (base: string) => `${base}${import.meta.env.DEV ? '-dev' : ''}.db`;

export const MAIN_DATABASE_FILE = databaseFileName('chiri');
export const PREFERENCES_DATABASE_FILE = databaseFileName('preferences');

export const MAIN_DATABASE_URL = `sqlite:${MAIN_DATABASE_FILE}`;
export const PREFERENCES_DATABASE_URL = `sqlite:${PREFERENCES_DATABASE_FILE}`;
