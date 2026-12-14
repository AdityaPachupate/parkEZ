
import { useState } from 'react';
import { useRouter } from 'expo-router';
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PhoneScreen() {

    const router = useRouter();

    const [phone, setPhone] = useState('');

    const isValidPhone = /^[0-9]{10}$/.test(phone);

    const handleContinue = () => {
        if (!isValidPhone) return;

        router.push({
            pathname: '/onboarding/otp',
            params: { phone },
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.step}>STEP 1 OF 4</Text>

                <Text style={styles.title}>What's your phone number?</Text>

                <Text style={styles.description}>
                    We'll use your number to verify your account and help keep ParkEZ
                    secure.
                </Text>

                <Text style={styles.label}>PHONE NUMBER</Text>

                <View style={styles.inputContainer}>
                    <Text style={styles.countryCode}>🇮🇳 +91</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Enter 10-digit number"
                        placeholderTextColor="#999999"
                        keyboardType="number-pad"
                        maxLength={10}
                        value={phone}
                        onChangeText={(value) => setPhone(value.replace(/[^0-9]/g, ''))}
                    />
                </View>

                <Pressable
                    style={[
                        styles.button,
                        !isValidPhone && styles.buttonDisabled,
                    ]}
                    disabled={!isValidPhone}
                    onPress={handleContinue}
                >
                    <Text style={styles.buttonText}>Continue</Text>
                </Pressable>

                <Text style={styles.privacy}>
                    Your phone number will only be used for account verification.
                </Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 48,
    },
    step: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1,
        color: '#777777',
        marginBottom: 24,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#080808',
        lineHeight: 39,
    },
    description: {
        fontSize: 15,
        lineHeight: 23,
        color: '#6B6B6B',
        marginTop: 14,
        marginBottom: 42,
    },
    label: {
        fontSize: 11,
        fontWeight: '700',
        color: '#777777',
        letterSpacing: 1,
        marginBottom: 12,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DADADA',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 60,
    },
    countryCode: {
        fontSize: 16,
        fontWeight: '600',
        color: '#202020',
        marginRight: 14,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#080808',
    },
    button: {
        height: 58,
        backgroundColor: '#080808',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 28,
    },
    buttonDisabled: {
        backgroundColor: '#AAAAAA',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    privacy: {
        fontSize: 12,
        color: '#888888',
        textAlign: 'center',
        marginTop: 20,
        lineHeight: 18,
    },
});
