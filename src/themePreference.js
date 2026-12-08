export const THEME_STORAGE_KEY = 'mantine-color-scheme';

export function isValidTheme(theme) {
	return theme === 'light' || theme === 'dark';
}

export function applyThemePreference(theme, documentObject = document) {
	const resolvedTheme = isValidTheme(theme) ? theme : 'light';

	if (documentObject) {
		documentObject.documentElement.setAttribute('data-theme', resolvedTheme);
		documentObject.documentElement.setAttribute('color-scheme', resolvedTheme);
	}

	return resolvedTheme;
}

export function readThemePreference(storage) {
	let storedTheme;

	try {
		if (!storage) {
			throw new Error('storage unavailable');
		}
		storedTheme = storage.getItem(THEME_STORAGE_KEY);
	} catch (_error) {
		return applyThemePreference('light');
	}

	if (isValidTheme(storedTheme)) {
		return applyThemePreference(storedTheme);
	}

	if (storedTheme !== null) {
		try {
			storage.removeItem(THEME_STORAGE_KEY);
		} catch (_error) {
			// Storage cleanup is best-effort; Light remains the in-memory fallback.
		}
	}

	return applyThemePreference('light');
}

export function writeThemePreference(theme, storage) {
	const resolvedTheme = applyThemePreference(theme);

	if (!isValidTheme(theme)) {
		return resolvedTheme;
	}

	try {
		if (!storage) {
			throw new Error('storage unavailable');
		}
		storage.setItem(THEME_STORAGE_KEY, resolvedTheme);
	} catch (_error) {
		// Storage failures must not roll back the active UI scheme.
	}

	return resolvedTheme;
}
