/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import React, { type FC, type ReactElement, useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text, ThemeContext } from 'react-native-elements';
import { ScrollView } from 'react-native-gesture-handler';

import { useLayoutHeight } from '../hooks/useLayoutHeight';
import { isCompact } from '../utils/Device';
import { getIconName } from '../utils/Icons';

interface IconProps {
	name: string;
	type?: string;
}

interface ErrorViewProps {
	icon?: IconProps;
	heading: string;
	message: string;
	details?: string[];
	buttonIcon?: IconProps;
	buttonTitle?: string;
	onPress?: () => void;
	refreshControl?: ReactElement;
}

const ErrorView: FC<ErrorViewProps> = ({
	icon = { name: getIconName('alert'), type: 'ionicon' },
	heading,
	message,
	details = [],
	buttonIcon,
	buttonTitle,
	onPress,
	refreshControl
}) => {
	const { height, onLayout } = useLayoutHeight();
	const compact = isCompact({ height });
	const marginVertical = compact ? 20 : 40;
	const { theme } = useContext(ThemeContext);

	return (
		<ScrollView
			style={[ styles.container, { backgroundColor: theme.colors?.background }]}
			onLayout={onLayout}
			contentContainerStyle={styles.content}
			contentInsetAdjustmentBehavior='never'
			refreshControl={refreshControl}
		>
			<View style={styles.body}>
				<Icon
					testID='error-view-icon'
					name={icon.name}
					type={icon.type}
					size={compact ? 60 : 100}
				/>
				<Text
					testID='error-view-heading'
					h2
					style={{ ...styles.heading, marginVertical }}
				>
					{heading}
				</Text>
				<Text
					testID='error-view-message'
					style={{ ...styles.message, marginBottom: marginVertical }}
				>
					{message}
				</Text>
			</View>
			<View testID='error-view-details'>
				{details.map((detailText, index) => (
					<Text
						testID='error-view-detail'
						key={`errorview-details-${index}`}
						style={styles.details}
					>
						{detailText}
					</Text>
				))}
			</View>
			{buttonTitle && (
				<Button
					testID='error-view-button'
					containerStyle={styles.footer}
					icon={buttonIcon}
					title={buttonTitle}
					onPress={onPress}
				/>
			)}
		</ScrollView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1
	},
	content: {
		flexGrow: 1,
		paddingHorizontal: 15,
		paddingTop: 16,
		width: '100%',
		maxWidth: 640,
		alignSelf: 'center'
	},
	body: {
		flexGrow: 1,
		justifyContent: 'center'
	},
	footer: {
		marginVertical: 17
	},
	heading: {
		textAlign: 'center'
	},
	message: {
		textAlign: 'center',
		marginHorizontal: 20
	},
	details: {
		fontSize: 15
	}
});

ErrorView.displayName = 'ErrorView';

export default ErrorView;
