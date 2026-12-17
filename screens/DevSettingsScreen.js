/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import React, { useContext } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ThemeContext } from 'react-native-elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import SwitchListItem from '../components/SwitchListItem';
import { Screens } from '../constants/Screens';
import { useStores } from '../hooks/useStores';
import { getHorizontalInsetStyle } from '../utils/Layout';

const DevSettingsScreen = () => {
	const { rootStore, settingStore } = useStores();
	const { theme } = useContext(ThemeContext);
	const insets = useSafeAreaInsets();

	return (
		<View
			style={{
				...styles.container,
				...getHorizontalInsetStyle(insets),
				backgroundColor: theme.colors.background
			}}
		>
			<FlatList
				data={[
					{
						key: 'experimental-audio-player-switch',
						title: 'Native Audio Player',
						badge: {
							value: 'Experimental',
							status: 'error'
						},
						value: settingStore.isExperimentalNativeAudioPlayerEnabled,
						onValueChange: (value) => {
							settingStore.set({ isExperimentalNativeAudioPlayerEnabled: value });
							rootStore.set({ isReloadRequired: true });
						}
					}
				]}
				renderItem={SwitchListItem}
				showsVerticalScrollIndicator={false}
				contentContainerStyle={styles.listContainer}
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1
	},
	listContainer: {
		marginTop: 1
	}
});

DevSettingsScreen.displayName = Screens.DevSettingsScreen;

export default DevSettingsScreen;
