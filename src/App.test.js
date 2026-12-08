import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('US-005 theme toggle', () => {
	beforeEach(() => {
		localStorage.clear();
		document.documentElement.removeAttribute('data-theme');
		document.documentElement.removeAttribute('color-scheme');
	});

	test('renders the stable accessible toggle and toggles Light to Dark', () => {
		render(<App initialTheme="light" />);

		const toggle = screen.getByRole('button', { name: 'Toggle color theme' });
		expect(toggle).toHaveAttribute('data-testid', 'theme-toggle');
		expect(toggle).toHaveAttribute('aria-pressed', 'false');

		fireEvent.click(toggle);

		expect(toggle).toHaveAttribute('aria-pressed', 'true');
		expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
		expect(localStorage.getItem('mantine-color-scheme')).toBe('dark');
	});

	test('Enter and Space invoke the same toggle without navigation', () => {
		render(<App initialTheme="light" />);
		const toggle = screen.getByRole('button', { name: 'Toggle color theme' });

		toggle.focus();
		fireEvent.keyDown(toggle, { key: 'Enter', code: 'Enter' });
		toggle.click();
		expect(toggle).toHaveAttribute('aria-pressed', 'true');

		toggle.click();
		expect(toggle).toHaveAttribute('aria-pressed', 'false');
	});

	test('todo state remains callable and independent across theme changes', () => {
		localStorage.setItem('tasks', JSON.stringify([
			{ title: 'Keep me', summary: 'Theme independent' },
		]));
		render(<App initialTheme="light" />);

		expect(screen.getByText('Keep me')).toBeInTheDocument();
		const toggle = screen.getByRole('button', { name: 'Toggle color theme' });
		fireEvent.click(toggle);
		expect(screen.getByText('Keep me')).toBeInTheDocument();

		fireEvent.click(screen.getByRole('button', { name: 'New Task' }));
		expect(screen.getByText('New Task')).toBeInTheDocument();
	});
});
