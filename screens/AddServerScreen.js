/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import { useNavigation } from '@react-navigation/native';
import React, { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text, ThemeContext } from 'react-native-elements';
import { SafeAreaView } from 'react-native-safe-area-context';

import ServerInput from '../components/ServerInput';
import { Screens } from '../constants/Screens';
import { useLayoutHeight } from '../hooks/useLayoutHeight';
import { useStores } from '../hooks/useStores';
import { isCompact } from '../utils/Device';
import { getIconName } from '../utils/Icons';

const AddServerScreen = () => {
	const navigation = useNavigation();
	const { t } = useTranslation();
	const { serverStore, settingStore } = useStores();
	const { theme } = useContext(ThemeContext);
	const { height, onLayout } = useLayoutHeight();
	// When there is no server the native navigator doesn't render a header.
	const edges = serverStore.servers.length ? [ 'right', 'bottom', 'left' ] : undefined;

	return (
		<KeyboardAvoidingView
			style={{
				...styles.screen,
				backgroundColor: theme.colors.background
			}}
			behavior={Platform.OS == 'ios' ? 'padding' : 'height'}
		>
			<SafeAreaView
				style={styles.screen}
				edges={edges}
			>
				<ScrollView
					style={styles.screen}
					contentContainerStyle={styles.container}
					contentInsetAdjustmentBehavior='never'
					keyboardShouldPersistTaps='handled'
					onLayout={onLayout}
				>
					<Image
						style={[ styles.logoImage, isCompact({ height }) && styles.compactLogo ]}
						source={
							settingStore.getTheme().dark ?
								require('@jellyfin/ux-ios/logo-dark.png') :
								require('@jellyfin/ux-ios/logo-light.png')
						}
						fadeDuration={0} // we need to adjust Android devices (https://facebook.github.io/react-native/docs/image#fadeduration) fadeDuration prop to `0` as it's default value is `300`
					/>
					<View>
						<ServerInput
							label={
								<View style={styles.labelContainer}>
									<Text
										style={{
											...styles.label,
											color: theme.colors.grey1
										}}
									>
										{t('addServer.address')}
									</Text>
									<Icon
										type='ionicon'
										name={getIconName('help-circle')}
										containerStyle={styles.icon}
										color={theme.colors.black}
										accessibilityLabel={t('serverHelp.heading')}
										onPress={() => {
											navigation.navigate(Screens.ServerHelpScreen);
										}}
									/>
								</View>
							}
							placeholder='https://jellyfin.org'
						/>
					</View>
				</ScrollView>
			</SafeAreaView>
		</KeyboardAvoidingView>
	);
};

const styles = StyleSheet.create({
	screen: {
		flex: 1
	},
	container: {
		flexGrow: 1,
		justifyContent: 'space-evenly',
		alignSelf: 'center',
		width: '100%',
		maxWidth: 560,
		paddingVertical: 12
	},
	logoImage: {
		resizeMode: 'contain',
		width: '80%',
		height: 130,
		alignSelf: 'center',
		marginBottom: 8
	},
	compactLogo: {
		height: 58
	},
	labelContainer: {
		flexDirection: 'row',
		alignItems: 'flex-end'
	},
	label: {
		fontSize: 16,
		fontWeight: 'bold'
	},
	icon: {
		paddingHorizontal: 10
	}
});

AddServerScreen.displayName = Screens.AddServerScreen;

export default AddServerScreen;
