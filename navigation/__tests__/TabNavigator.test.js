/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { BottomTabBar } from '@react-navigation/bottom-tabs';
import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { I18nManager } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import '../../i18n';
import { Screens } from '../../constants/Screens';
import { useStores } from '../../hooks/useStores';
import NavigationRail from '../NavigationRail';
import TabNavigator from '../TabNavigator';

jest.mock('../../hooks/useStores');
jest.mock('../../screens/DownloadScreen', () => () => null);
jest.mock('../SettingsNavigator', () => () => null);
jest.mock('../HomeNavigator', () => {
	const { useState } = require('react');
	const { Pressable, Text } = require('react-native');
	const { useSafeAreaInsets } = require('react-native-safe-area-context');
	const { getHorizontalInsetStyle } = require('../../utils/Layout');

	return function StatefulHome() {
		const [ count, setCount ] = useState(0);
		const insets = useSafeAreaInsets();
		return (
			<Pressable
				testID='home-state'
				style={getHorizontalInsetStyle(insets)}
				onPress={() => setCount(count + 1)}
			>
				<Text>{count}</Text>
			</Pressable>
		);
	};
});

describe('TabNavigator', () => {
	it('switches between bottom tabs and a safe leading rail without resetting navigation or view state', () => {
		const rootStore = { isWebFullscreen: false, isNativeFullscreen: false };
		useStores.mockReturnValue({
			rootStore,
			settingStore: { isTabLabelsEnabled: true },
			downloadStore: { getNewDownloadCount: () => 2 }
		});
		const navigationRef = createNavigationContainerRef();
		const navigator = (width, height) => (
			<SafeAreaProvider initialMetrics={{
				frame: { x: 0, y: 0, width, height },
				insets: { left: 28, right: 3, top: 26, bottom: 14 }
			}}>
				<NavigationContainer ref={navigationRef}>
					<TabNavigator />
				</NavigationContainer>
			</SafeAreaProvider>
		);
		const { container, getByA11yLabel, getByTestId, rerender } = render(navigator(400, 800));
		const homeKey = navigationRef.getRootState().routes[0].key;

		expect(container.findAllByType(BottomTabBar)).toHaveLength(1);
		fireEvent.press(getByTestId('home-state'));
		fireEvent.press(getByA11yLabel('Settings'));
		expect(navigationRef.getCurrentRoute().name).toBe(Screens.SettingsTab);

		rerender(navigator(770, 690));
		expect(container.findAllByType(BottomTabBar)).toHaveLength(0);
		expect(container.findByType(NavigationRail).props).toMatchObject({
			width: 122,
			leadingInset: 28,
			insets: { left: 28, right: 3, top: 26, bottom: 14 }
		});
		expect(navigationRef.getCurrentRoute().name).toBe(Screens.SettingsTab);
		fireEvent.press(getByA11yLabel('Home'));
		expect(getByTestId('home-state')).toHaveTextContent('1');
		expect(getByTestId('home-state')).toHaveStyle({ paddingStart: 0, paddingEnd: 3 });

		rootStore.isWebFullscreen = true;
		rerender(navigator(770, 690));
		expect(container.findAllByType(NavigationRail)).toHaveLength(0);
		expect(container.findAllByType(BottomTabBar)).toHaveLength(0);
		expect(getByTestId('home-state')).toHaveTextContent('1');

		rootStore.isWebFullscreen = false;
		rerender(navigator(770, 690));
		expect(container.findAllByType(NavigationRail)).toHaveLength(1);
		rerender(navigator(770, 380));
		expect(container.findAllByType(BottomTabBar)).toHaveLength(1);
		expect(navigationRef.getCurrentRoute().key).toBe(homeKey);
		expect(getByTestId('home-state')).toHaveTextContent('1');
	});

	it('consumes the physical right inset for the leading rail in RTL', () => {
		const originalRTL = I18nManager.isRTL;
		I18nManager.isRTL = true;
		useStores.mockReturnValue({
			rootStore: { isWebFullscreen: false, isNativeFullscreen: false },
			settingStore: { isTabLabelsEnabled: true },
			downloadStore: { getNewDownloadCount: () => 0 }
		});
		try {
			const { container, getByTestId } = render(
				<SafeAreaProvider initialMetrics={{
					frame: { x: 0, y: 0, width: 770, height: 690 },
					insets: { left: 3, right: 28, top: 26, bottom: 14 }
				}}>
					<NavigationContainer>
						<TabNavigator />
					</NavigationContainer>
				</SafeAreaProvider>
			);
			expect(container.findByType(NavigationRail).props).toMatchObject({ width: 122, leadingInset: 28 });
			expect(getByTestId('home-state')).toHaveStyle({ paddingStart: 0, paddingEnd: 3 });
		} finally {
			I18nManager.isRTL = originalRTL;
		}
	});
});
