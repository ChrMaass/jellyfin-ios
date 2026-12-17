/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { Ionicons } from '@expo/vector-icons';
import { BottomTabBar, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React, { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, useWindowDimensions, type ViewStyle } from 'react-native';
import { ThemeContext } from 'react-native-elements';
import { SafeAreaInsetsContext, useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screens } from '../constants/Screens';
import { useStores } from '../hooks/useStores';
import DownloadScreen from '../screens/DownloadScreen';
import { isFullscreen } from '../stores/RootStore';
import { getIconName } from '../utils/Icons';
import { getHorizontalInsetStyle, isExpandedLayout } from '../utils/Layout';

import HomeNavigator from './HomeNavigator';
import NavigationRail from './NavigationRail';
import SettingsNavigator from './SettingsNavigator';

export type TabNavigatorParams = {
	[Screens.HomeTab]: undefined;
	[Screens.DownloadsTab]: undefined;
	[Screens.SettingsTab]: undefined;
};

function TabIcon(routeName: string, focused: boolean, color: string, size: number) {
	let iconName = 'help-circle';
	if (routeName === Screens.HomeTab) {
		iconName = getIconName('tv');
	} else if (routeName === Screens.DownloadsTab) {
		iconName = 'download';
	} else if (routeName === Screens.SettingsTab) {
		iconName = getIconName('cog');
	}

	if (!focused) {
		iconName += '-outline';
	}

	return (
		<Ionicons
			name={iconName as keyof typeof Ionicons.glyphMap}
			color={color}
			size={size}
		/>
	);
}

const Tab = createBottomTabNavigator<TabNavigatorParams>();

const TabNavigator = () => {
	const { rootStore, downloadStore, settingStore } = useStores();
	const insets = useSafeAreaInsets();
	const frame = useSafeAreaFrame();
	const { width, height } = frame;
	const { fontScale } = useWindowDimensions();
	const { t } = useTranslation();
	const { theme } = useContext(ThemeContext);

	const safeWidth = width - insets.left - insets.right;
	const isShort = height - insets.top - insets.bottom < 480;
	const fullscreen = isFullscreen(rootStore);
	const showRail = isExpandedLayout(frame, insets) && !fullscreen;
	const leadingEdge = I18nManager.isRTL ? 'right' : 'left';
	const railWidth = 94 + insets[leadingEdge];
	// The rail owns the leading inset; the scene already clears the bottom
	// inset in this layout. Keep the opposite edge independent.
	const sceneInsets = showRail ? { ...insets, [leadingEdge]: 0, bottom: 0 } : insets;
	const useSideLabels = safeWidth >= 600 || (safeWidth >= 480 && isShort);
	const labelHeight = Math.ceil(14 * fontScale);
	const labeledHeight = useSideLabels ? Math.max(44, labelHeight + 12) : Math.max(49, labelHeight + 30);
	const barHeight = settingStore.isTabLabelsEnabled ? labeledHeight : 44;
	const tabBarStyle: ViewStyle = {
		display: fullscreen ? 'none' : 'flex',
		height: barHeight + insets.bottom,
		paddingBottom: insets.bottom,
		// React Navigation v6 defaults to the larger inset on both sides.
		paddingHorizontal: 0,
		...getHorizontalInsetStyle(insets)
	};

	return (
		<SafeAreaInsetsContext.Provider value={sceneInsets}>
			<Tab.Navigator
				safeAreaInsets={insets}
				sceneContainerStyle={showRail ? { marginStart: railWidth, paddingBottom: insets.bottom } : undefined}
				tabBar={props => {
					if (fullscreen) return null;
					if (showRail) {
						return <NavigationRail {...props} width={railWidth} leadingInset={insets[leadingEdge]} />;
					}
					return <BottomTabBar {...props} />;
				}}
				screenOptions={({ route }) => ({
					headerShown: false,
					tabBarIcon: ({ focused, color, size }) => TabIcon(route.name, focused, color, size),
					tabBarInactiveTintColor: theme.colors?.grey1,
					tabBarShowLabel: settingStore.isTabLabelsEnabled,
					tabBarLabelPosition: useSideLabels ? 'beside-icon' : 'below-icon',
					tabBarStyle
				})}
			>
				<Tab.Screen
					name={Screens.HomeTab}
					component={HomeNavigator}
					options={{
						title: t('headings.home'),
						tabBarAccessibilityLabel: t('headings.home')
					}}
				/>
				<Tab.Screen
					name={Screens.DownloadsTab}
					component={DownloadScreen}
					options={{
						title: t('headings.downloads'),
						headerShown: true,
						tabBarAccessibilityLabel: t('headings.downloads'),
						tabBarBadge: downloadStore.getNewDownloadCount() > 0 ? downloadStore.getNewDownloadCount() : undefined
					}}
				/>
				<Tab.Screen
					name={Screens.SettingsTab}
					component={SettingsNavigator}
					options={{
						title: t('headings.settings'),
						tabBarAccessibilityLabel: t('headings.settings')
					}}
				/>
			</Tab.Navigator>
		</SafeAreaInsetsContext.Provider>
	);
};

TabNavigator.displayName = 'TabNavigator';

export default TabNavigator;
