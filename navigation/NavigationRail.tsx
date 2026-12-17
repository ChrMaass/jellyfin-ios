/**
 * Copyright (c) 2026 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { CommonActions, useTheme } from '@react-navigation/native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemeContext } from 'react-native-elements';

interface NavigationRailProps extends BottomTabBarProps {
	width: number;
	leadingInset: number;
}

const NavigationRail = ({ state, descriptors, navigation, insets, width, leadingInset }: NavigationRailProps) => {
	const { colors } = useTheme();
	const { theme } = React.useContext(ThemeContext);

	return (
		<View
			accessibilityRole='tablist'
			style={[
				styles.rail,
				{
					width,
					paddingStart: leadingInset + 7,
					paddingTop: insets.top + 10,
					paddingBottom: insets.bottom,
					backgroundColor: colors.card,
					borderEndColor: colors.border
				}
			]}
		>
			{state.routes.map((route, index) => {
				const { options } = descriptors[route.key];
				const focused = index === state.index;
				const color = focused ? colors.primary : options.tabBarInactiveTintColor ?? colors.text;
				const label = options.title ?? route.name;
				const badge = options.tabBarBadge;

				return (
					<Pressable
						key={route.key}
						accessibilityRole='tab'
						accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
						accessibilityState={{ selected: focused }}
						accessibilityValue={badge == null ? undefined : { text: String(badge) }}
						testID={options.tabBarTestID}
						onPress={() => {
							const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
							if (!focused && !event.defaultPrevented) {
								navigation.dispatch({
									...CommonActions.navigate({ name: route.name, merge: true }),
									target: state.key
								});
							}
						}}
						onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
						style={({ pressed }) => [
							styles.item,
							(focused || pressed) && { backgroundColor: theme.colors?.searchBg }
						]}
					>
						<View>
							{options.tabBarIcon?.({ focused, color, size: 23 })}
							{badge != null && (
								<Text style={[ styles.badge, { backgroundColor: colors.notification, color: colors.card }]}>
									{badge}
								</Text>
							)}
						</View>
						{options.tabBarShowLabel !== false && (
							<Text numberOfLines={2} style={[ styles.label, { color }]}>{label}</Text>
						)}
					</Pressable>
				);
			})}
		</View>
	);
};

const styles = StyleSheet.create({
	rail: {
		position: 'absolute',
		start: 0,
		top: 0,
		bottom: 0,
		paddingEnd: 7,
		borderEndWidth: StyleSheet.hairlineWidth
	},
	item: {
		minHeight: 54,
		alignItems: 'center',
		justifyContent: 'center',
		paddingVertical: 6,
		paddingHorizontal: 2,
		borderRadius: 8,
		marginBottom: 6
	},
	label: {
		fontSize: 11,
		fontWeight: '600',
		marginTop: 4,
		textAlign: 'center'
	},
	badge: {
		position: 'absolute',
		top: -4,
		end: -12,
		borderRadius: 10,
		paddingHorizontal: 4,
		fontSize: 10,
		fontWeight: '700'
	}
});

export default NavigationRail;
