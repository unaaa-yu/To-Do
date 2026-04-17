/**
 * Profile - user profile page
 * Avatar, username, and personal bio
 */
import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Image, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FONT = 'NotoSansSC_400Regular';

export default function Profile() {
    const [username, setUsername] = useState('');
    const [personalInfo, setPersonalInfo] = useState('');

    return (
        <SafeAreaView style={styles.page}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.avatar}>
                    <Image
                        source={require('../assets/profile-avatar.jpg')}
                        style={styles.avatarImage}
                    />
                </View>

                <TextInput
                    style={styles.input}
                    placeholder="Username"
                    value={username}
                    onChangeText={setUsername}
                    placeholderTextColor="#B7848F"
                />

                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Bio"
                    value={personalInfo}
                    onChangeText={setPersonalInfo}
                    multiline
                    placeholderTextColor="#B7848F"
                />
            </ScrollView>
        </SafeAreaView>
    );
}

/* Styles */
const styles = StyleSheet.create({
    page: {
        flex: 1,
        backgroundColor: '#FFF1F4',
    },
    content: {
        padding: 24,
        paddingTop: 40,
        alignItems: 'center',
    },
    avatar: {
        marginBottom: 28,
        width: 110,
        height: 110,
        borderRadius: 55,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: '#F5C1CD',
        backgroundColor: '#FFE4EA',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    input: {
        width: '100%',
        minHeight: 44,
        borderWidth: 1,
        borderColor: '#F5C1CD',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: Platform.OS === 'android' ? 0 : 10,
        marginBottom: 16,
        backgroundColor: '#FFF7F9',
        color: '#8A3E4E',
        fontFamily: FONT,
        fontSize: 14,
        lineHeight: 18,
        textAlignVertical: 'center',
        includeFontPadding: false,
    },
    textArea: {
        minHeight: 100,
        paddingTop: 12,
        textAlignVertical: 'top',
    },
});
