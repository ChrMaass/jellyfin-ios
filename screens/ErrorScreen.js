/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useContext, useState } from 'react';
import { Platform, RefreshControl, StyleSheet, View } from 'react-native';
import { ThemeContext } from 'react-native-elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ErrorView from '../components/ErrorView';
import { Screens } from '../constants/Screens';
import { getHorizontalInsetStyle } from '../utils/Layout';

const ErrorScreen = () => {
	const [ isRefreshing, setIsRefreshing ] = useState(false);
	const { theme } = useContext(ThemeContext);

	const insets = useSafeAreaInsets();

	const navigation = useNavigation();
	const route = useRoute();
	const { icon, heading, message, details, buttonIcon, buttonTitle } = route.params;

	return (
		<View
			style={{
				...styles.container,
				...getHorizontalInsetStyle(insets),
				paddingTop: Platform.OS === 'ios' ? 0 : insets.top,
				backgroundColor: theme.colors.background
			}}
		>
			{Platform.OS === 'ios' && (
				<View style={{
					backgroundColor: theme.colors.grey0,
					height: insets.top
				}} />
			)}
			<ErrorView
				icon={icon}
				heading={heading}
				message={message}
				details={details}
				buttonIcon={buttonIcon}
				buttonTitle={buttonTitle}
				onPress={() => navigation.replace(Screens.HomeScreen)}
				refreshControl={
					<RefreshControl
						refreshing={isRefreshing}
						onRefresh={() => {
							setIsRefreshing(true);
							navigation.replace(Screens.HomeScreen);
							setIsRefreshing(false);
						}}
						enabled={true}
						// iOS colors
						tintColor={theme.colors.grey1}
						backgroundColor={theme.colors.grey0}
						// Android colors
						colors={[ theme.colors.primary, theme.colors.secondary ]}
						progressBackgroundColor={theme.colors.background}
					/>
				}
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1
	}
});

ErrorScreen.displayName = Screens.ErrorScreen;

export default ErrorScreen;
