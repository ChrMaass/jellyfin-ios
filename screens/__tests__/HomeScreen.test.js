/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { NavigationContainer } from '@react-navigation/native';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { ThemeProvider } from 'react-native-elements';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import '../../i18n';
import { useStores } from '../../hooks/useStores';
import HomeScreen from '../HomeScreen';

jest.mock('@react-navigation/native', () => {
	const actualNav = jest.requireActual('@react-navigation/native');
	return {
		...actualNav,
		useFocusEffect: jest.fn()
	};
});

const mockReload = jest.fn();
jest.mock('../../components/NativeShellWebView', () => {
	const { createElement, forwardRef, useImperativeHandle } = require('react');
	return forwardRef(function MockNativeShellWebView(props, ref) {
		useImperativeHandle(ref, () => ({ reload: mockReload }), []);
		return createElement('NativeShellWebView', props);
	});
});

jest.mock('../../hooks/useStores');
useStores.mockImplementation(() => ({
	rootStore: {
	},
	settingStore: {
		activeServer: 0
	},
	mediaStore: {
		getPositionMillis: jest.fn()
	},
	serverStore: {
		servers: [
			{
				urlString: 'https://example.com'
			}
		]
	}
}));

describe('HomeScreen', () => {
	it('should render correctly', () => {
		const { toJSON } = render(
			<SafeAreaProvider>
				<ThemeProvider>
					<NavigationContainer>
						<HomeScreen />
					</NavigationContainer>
				</ThemeProvider>
			</SafeAreaProvider>
		);

		expect(toJSON()).toMatchSnapshot();
	});

	it('releases web fullscreen before reloading after a web process loss', () => {
		const calls = [];
		const clearWebFullscreen = jest.fn(() => calls.push('clear-web-fullscreen'));
		mockReload.mockImplementationOnce(() => calls.push('reload'));
		useStores.mockImplementationOnce(() => ({
			rootStore: { isWebFullscreen: true, isNativeFullscreen: false, clearWebFullscreen },
			settingStore: { activeServer: 0 },
			mediaStore: { getPositionMillis: jest.fn() },
			serverStore: { servers: [{ urlString: 'https://example.com' }] }
		}));
		const { container } = render(
			<SafeAreaProvider>
				<ThemeProvider>
					<NavigationContainer>
						<HomeScreen />
					</NavigationContainer>
				</ThemeProvider>
			</SafeAreaProvider>
		);
		fireEvent(container.findByType('NativeShellWebView'), 'contentProcessDidTerminate');
		expect(calls).toEqual([ 'clear-web-fullscreen', 'reload' ]);
	});

	it('should render null when no servers are present', () => {
		useStores.mockImplementationOnce(() => ({
			rootStore: {
			},
			settingStore: {},
			mediaStore: {
				getPositionMillis: jest.fn()
			},
			serverStore: {}
		}));

		const { toJSON } = render(
			<SafeAreaProvider>
				<ThemeProvider>
					<NavigationContainer>
						<HomeScreen />
					</NavigationContainer>
				</ThemeProvider>
			</SafeAreaProvider>
		);

		expect(toJSON()).toMatchSnapshot();
	});

	it('should render ErrorView when invalid server exists', () => {
		useStores.mockImplementationOnce(() => ({
			rootStore: {},
			settingStore: {
				activeServer: 0
			},
			mediaStore: {
				getPositionMillis: jest.fn()
			},
			serverStore: {
				servers: [{}]
			}
		}));

		const { toJSON } = render(
			<SafeAreaProvider>
				<ThemeProvider>
					<NavigationContainer>
						<HomeScreen />
					</NavigationContainer>
				</ThemeProvider>
			</SafeAreaProvider>
		);

		expect(toJSON()).toMatchSnapshot();
	});
});
