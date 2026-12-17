/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import PropTypes from 'prop-types';
import React, { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, StyleSheet } from 'react-native';
import { Button, Input, ThemeContext } from 'react-native-elements';

import { useStores } from '../hooks/useStores';
import { getIconName } from '../utils/Icons';
import { parseUrl, validateServer } from '../utils/ServerValidator';

const sanitizeHost = (url = '') => url.trim();

const ServerInput = React.forwardRef(function ServerInput({
	onError = () => { /* noop */ },
	onSuccess = () => { /* noop */ },
	...props
}, ref) {
	const [ host, setHost ] = useState('');
	const [ isValidating, setIsValidating ] = useState(false);
	const [ isValid, setIsValid ] = useState(true);
	const [ validationMessage, setValidationMessage ] = useState('');

	const { serverStore } = useStores();
	const { t } = useTranslation();
	const { theme } = useContext(ThemeContext);

	const onAddServer = async () => {
		if (isValidating) return;
		console.log('add server', host);
		if (!host) {
			setIsValid(false);
			setValidationMessage(t('addServer.validation.empty'));
			onError();
			return;
		}

		setIsValidating(true);
		setIsValid(true);
		setValidationMessage('');

		// Parse the entered url
		let url;
		try {
			url = parseUrl(host);
			console.log('parsed url', url);
		} catch (err) {
			console.info(err);
			setIsValidating(false);
			setIsValid(false);
			setValidationMessage(t('addServer.validation.invalid'));
			onError();
			return;
		}

		// Validate the server is available
		const validation = await validateServer({ url });
		console.log(`Server is ${validation.isValid ? '' : 'not '}valid`);
		if (!validation.isValid) {
			const message = validation.message || 'invalid';
			setIsValidating(false);
			setIsValid(validation.isValid);
			setValidationMessage(t([ `addServer.validation.${message}`, 'addServer.validation.invalid' ]));
			onError();
			return;
		}

		// Save the server details
		serverStore.addServer({ url });
		setIsValidating(false);
		// Call the success callback
		onSuccess();
	};

	return (
		<>
			<Input
				testID='server-input'
				accessibilityLabel={t('addServer.address')}
				ref={ref}
				inputContainerStyle={{
					...styles.inputContainerStyle,
					backgroundColor: theme.colors.searchBg
				}}
				leftIcon={{
					name: getIconName('globe-outline'),
					type: 'ionicon',
					color: theme.colors.grey3
				}}
				leftIconContainerStyle={styles.leftIconContainerStyle}
				labelStyle={{
					color: theme.colors.grey1
				}}
				placeholderTextColor={theme.colors.grey3}
				rightIcon={isValidating ? <ActivityIndicator /> : null}
				selectionColor={theme.colors.primary}
				autoCapitalize='none'
				autoCorrect={false}
				autoCompleteType='off'
				keyboardType={Platform.OS === 'ios' ? 'url' : 'default'}
				returnKeyType='go'
				textContentType='URL'
				editable={!isValidating}
				value={host}
				errorMessage={isValid ? null : validationMessage}
				onChangeText={text => setHost(sanitizeHost(text))}
				onSubmitEditing={onAddServer}
				{...props}
			/>
			<Button
				testID='add-server-submit'
				title={t('headings.addServer')}
				onPress={onAddServer}
				disabled={isValidating}
				containerStyle={styles.submit}
				buttonStyle={styles.submitButton}
			/>
		</>
	);
});

ServerInput.propTypes = {
	onError: PropTypes.func,
	onSuccess: PropTypes.func
};

const styles = StyleSheet.create({
	inputContainerStyle: {
		marginTop: 8,
		marginBottom: 12,
		borderRadius: 3,
		borderBottomWidth: 0
	},
	leftIconContainerStyle: {
		marginLeft: 12
	},
	submit: {
		marginHorizontal: 10
	},
	submitButton: {
		minHeight: 44
	}
});

export default ServerInput;
