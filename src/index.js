import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { readThemePreference } from './themePreference';

let browserStorage;
try {
	browserStorage = window.localStorage;
} catch (_error) {
	browserStorage = null;
}
const initialTheme = readThemePreference(browserStorage);

ReactDOM.createRoot(document.getElementById('root')).render(
	<React.StrictMode>
		<App initialTheme={initialTheme} />
	</React.StrictMode>
);
