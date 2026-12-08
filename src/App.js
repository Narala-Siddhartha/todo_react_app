import {
	Button,
	Container,
	Text,
	Title,
	Modal,
	TextInput,
	Group,
	Card,
	ActionIcon,
} from '@mantine/core';
import { useState, useRef, useEffect } from 'react';
import { MoonStars, Sun, Trash } from 'tabler-icons-react';

import { MantineProvider, ColorSchemeProvider } from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import {
	applyThemePreference,
	isValidTheme,
	writeThemePreference,
} from './themePreference';

export default function App({ initialTheme = 'light' }) {
	const [tasks, setTasks] = useState([]);
	const [opened, setOpened] = useState(false);
	const [colorScheme, setColorScheme] = useState(
		isValidTheme(initialTheme) ? initialTheme : 'light'
	);
	const toggleColorScheme = value => {
		const requestedTheme =
			isValidTheme(value)
				? value
				: colorScheme === 'dark'
				? 'light'
				: 'dark';
		const resolvedTheme = applyThemePreference(requestedTheme);
		setColorScheme(resolvedTheme);

		let browserStorage = null;
		try {
			browserStorage = window.localStorage;
		} catch (_error) {
			browserStorage = null;
		}
		writeThemePreference(resolvedTheme, browserStorage);
	};

	useHotkeys([['mod+J', () => toggleColorScheme()]]);

	const taskTitle = useRef('');
	const taskSummary = useRef('');

	function createTask() {
		setTasks([
			...tasks,
			{
				title: taskTitle.current.value,
				summary: taskSummary.current.value,
			},
		]);

		saveTasks([
			...tasks,
			{
				title: taskTitle.current.value,
				summary: taskSummary.current.value,
			},
		]);
	}

	function deleteTask(index) {
		var clonedTasks = [...tasks];

		clonedTasks.splice(index, 1);

		setTasks(clonedTasks);

		saveTasks([...clonedTasks]);
	}

	function loadTasks() {
		try {
			let loadedTasks = localStorage.getItem('tasks');
			let tasks = JSON.parse(loadedTasks);

			if (Array.isArray(tasks)) {
				setTasks(tasks);
			}
		} catch (_error) {
			setTasks([]);
		}
	}

	function saveTasks(tasks) {
		try {
			localStorage.setItem('tasks', JSON.stringify(tasks));
		} catch (_error) {
			// Task persistence failures do not affect theme state.
		}
	}

	useEffect(() => {
		loadTasks();
	}, []);

	return (
		<ColorSchemeProvider
			colorScheme={colorScheme}
			toggleColorScheme={toggleColorScheme}>
			<MantineProvider
				theme={{ colorScheme, defaultRadius: 'md' }}
				withGlobalStyles
				withNormalizeCSS>
				<div className='App'>
					<Modal
						opened={opened}
						size={'md'}
						title={'New Task'}
						withCloseButton={false}
						onClose={() => {
							setOpened(false);
						}}
						centered>
						<TextInput
							mt={'md'}
							ref={taskTitle}
							placeholder={'Task Title'}
							required
							label={'Title'}
						/>
						<TextInput
							ref={taskSummary}
							mt={'md'}
							placeholder={'Task Summary'}
							label={'Summary'}
						/>
						<Group mt={'md'} position={'apart'}>
							<Button
								onClick={() => {
									setOpened(false);
								}}
								variant={'subtle'}>
								Cancel
							</Button>
							<Button
								onClick={() => {
									createTask();
									setOpened(false);
								}}>
								Create Task
							</Button>
						</Group>
					</Modal>
					<Container size={550} my={40}>
						<Group position={'apart'}>
							<Title
								sx={theme => ({
									fontFamily: `Greycliff CF, ${theme.fontFamily}`,
									fontWeight: 900,
								})}>
								My Tasks
							</Title>
							<ActionIcon
								component='button'
								type='button'
								aria-label='Toggle color theme'
								aria-pressed={colorScheme === 'dark'}
								data-testid='theme-toggle'
								color={'blue'}
								onClick={() => toggleColorScheme()}
								size='lg'>
								{colorScheme === 'dark' ? (
									<Sun size={16} aria-hidden='true' />
								) : (
									<MoonStars size={16} aria-hidden='true' />
								)}
							</ActionIcon>
						</Group>
						{tasks.length > 0 ? (
							tasks.map((task, index) => {
								if (task.title) {
									return (
										<Card withBorder key={index} mt={'sm'}>
											<Group position={'apart'}>
												<Text weight={'bold'}>{task.title}</Text>
												<ActionIcon
													onClick={() => {
														deleteTask(index);
													}}
													color={'red'}
													variant={'transparent'}>
													<Trash />
												</ActionIcon>
											</Group>
											<Text color={'dimmed'} size={'md'} mt={'sm'}>
												{task.summary
													? task.summary
													: 'No summary was provided for this task'}
											</Text>
										</Card>
									);
								}
								return null;
							})
						) : (
							<Text size={'lg'} mt={'md'} color={'dimmed'}>
								You have no tasks
							</Text>
						)}
						<Button
							onClick={() => {
								setOpened(true);
							}}
							fullWidth
							mt={'md'}>
							New Task
						</Button>
					</Container>
				</div>
			</MantineProvider>
		</ColorSchemeProvider>
	);
}
