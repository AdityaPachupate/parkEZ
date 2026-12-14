
import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OtpScreen() {
    const router = useRouter();
    const { phone } = useLocalSearchParams<{ phone: string }>();

    const [otp, setOtp] = useState('');
    const [countdown, setCountdown] = useState(30);

    useEffect(() => {
        if (countdown === 0) return;

        const timer = setInterval(() => {
            setCountdown((previous) => Math.max(previous - 1, 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [countdown]);

    const handleVerify = () => {
        if (otp.length !== 6) return;

        if (otp !== '123456') {
            Alert.alert('Invalid OTP', 'Please enter the correct OTP.');
            return;
        }

        Alert.alert(
            'Verification Successful',
            'Your phone number has been verified.'
        );
    };

    const handleResend = () => {
        setOtp('');
        setCountdown(30);
        Alert.alert('OTP Resent', 'Demo mode: no actual SMS was sent.');
    };

    const digits = Array.from({ length: 6 }, (_, index) => otp[index] || '');

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Pressable onPress={() => router.back()} style={styles.backButton}>
                    <Text style={styles.backText}>← Back</Text>
                </Pressable>

                <Text style={styles.step}>STEP 2 OF 4</Text>

                <Text style={styles.title}>Verify your number</Text>

                <Text style={styles.description}>
                    Enter the 6-digit verification code sent to
                </Text>

                <Text style={styles.phone}>+91 {phone}</Text>

                <Text style={styles.label}>VERIFICATION CODE</Text>

                <View style={styles.otpContainer}>
                    {digits.map((digit, index) => (
                        <View
                            key={index}
                            style={[
                                styles.otpBox,
                                otp.length === index && styles.activeOtpBox,
                            ]}
                        >
                            <Text style={styles.otpDigit}>{digit}</Text>
                        </View>
                    ))}

                    <TextInput
                        style={styles.hiddenInput}
                        value={otp}
                        onChangeText={(value) =>
                            setOtp(value.replace(/[^0-9]/g, '').slice(0, 6))
                        }
                        keyboardType="number-pad"
                        maxLength={6}
                        autoFocus
                        caretHidden
                    />
                </View>

                <View style={styles.resendContainer}>
                    {countdown > 0 ? (
                        <Text style={styles.resendText}>
                            Resend code in 00:{String(countdown).padStart(2, '0')}
                        </Text>
                    ) : (
                        <Pressable onPress={handleResend}>
                            <Text style={styles.resendLink}>Resend OTP</Text>
                        </Pressable>
                    )}
                </View>

                <Pressable
                    style={[
                        styles.button,
                        otp.length !== 6 && styles.buttonDisabled,
                    ]}
                    disabled={otp.length !== 6}
                    onPress={handleVerify}
                >
                    <Text style={styles.buttonText}>Verify & Continue</Text>
                </Pressable>

                <Text style={styles.privacy}>
                    Your number helps us keep the ParkEZ community secure.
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
        paddingTop: 20,
    },
    backButton: {
        marginBottom: 36,
    },
    backText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#202020',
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
    },
    description: {
        fontSize: 15,
        lineHeight: 23,
        color: '#6B6B6B',
        marginTop: 14,
    },
    phone: {
        fontSize: 17,
        fontWeight: '700',
        color: '#080808',
        marginTop: 8,
        marginBottom: 42,
    },
    label: {
        fontSize: 11,
        fontWeight: '700',
        color: '#777777',
        letterSpacing: 1,
        marginBottom: 14,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        position: 'relative',
    },
    otpBox: {
        width: 43,
        height: 54,
        borderWidth: 1,
        borderColor: '#DADADA',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeOtpBox: {
        borderColor: '#080808',
        borderWidth: 2,
    },
    otpDigit: {
        fontSize: 23,
        fontWeight: '700',
        color: '#080808',
    },
    hiddenInput: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        opacity: 0,
    },
    resendContainer: {
        alignItems: 'center',
        marginTop: 28,
        minHeight: 24,
    },
    resendText: {
        fontSize: 13,
        color: '#777777',
    },
    resendLink: {
        fontSize: 14,
        fontWeight: '700',
        color: '#080808',
    },
    button: {
        height: 58,
        backgroundColor: '#080808',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 30,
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
