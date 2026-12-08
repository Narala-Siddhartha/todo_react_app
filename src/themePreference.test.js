import {
	applyThemePreference,
	isValidTheme,
	readThemePreference,
	THEME_STORAGE_KEY,
	writeThemePreference,
} from './themePreference';

function createStorage(initialValue) {
	const values = new Map();
	if (initialValue !== undefined) {
		values.set(THEME_STORAGE_KEY, initialValue);
	}

	return {
		getItem: jest.fn(key => values.has(key) ? values.get(key) : null),
		setItem: jest.fn((key, value) => values.set(key, value)),
		removeItem: jest.fn(key => values.delete(key)),
	};
}

describe('theme preference state machine', () => {
	beforeEach(() => {
		document.documentElement.removeAttribute('data-theme');
		document.documentElement.removeAttribute('color-scheme');
	});

	test.each([null, undefined])('missing key %p resolves to light', value => {
		const storage = createStorage(value);
		expect(readThemePreference(storage)).toBe('light');
		expect(document.documentElement.getAttribute('data-theme')).toBe('light');
		expect(document.documentElement.getAttribute('color-scheme')).toBe('light');
	});

	test.each(['light', 'dark'])('exact %s value resolves exactly', value => {
		expect(readThemePreference(createStorage(value))).toBe(value);
	});

	test.each(['Dark', 'LIGHT', ' auto ', ''])('malformed value %p resolves to light and is removed', value => {
		const storage = createStorage(value);
		expect(readThemePreference(storage)).toBe('light');
		expect(storage.removeItem).toHaveBeenCalledWith(THEME_STORAGE_KEY);
	});

	test('read exception resolves to light', () => {
		const storage = {
			getItem: () => {
				throw new Error('blocked');
			},
		};
		expect(readThemePreference(storage)).toBe('light');
	});

	test('malformed cleanup exception remains light', () => {
		const storage = createStorage('bad');
		storage.removeItem.mockImplementation(() => {
			throw new Error('blocked');
		});
		expect(readThemePreference(storage)).toBe('light');
	});

	test('write success stores exact selected value', () => {
		const storage = createStorage();
		expect(writeThemePreference('dark', storage)).toBe('dark');
		expect(storage.setItem).toHaveBeenCalledWith(THEME_STORAGE_KEY, 'dark');
	});

	test('write exception keeps UI scheme and does not throw', () => {
		const storage = {
			setItem: () => {
				throw new Error('blocked');
			},
		};
		expect(() => writeThemePreference('dark', storage)).not.toThrow();
		expect(applyThemePreference('dark')).toBe('dark');
		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
	});

	test('only exact light and dark are accepted', () => {
		expect(isValidTheme('light')).toBe(true);
		expect(isValidTheme('dark')).toBe(true);
		expect(isValidTheme('Dark')).toBe(false);
		expect(applyThemePreference('Dark')).toBe('light');
	});
});
