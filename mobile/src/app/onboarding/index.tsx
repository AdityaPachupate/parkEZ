
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useFonts, Inter_700Bold } from '@expo-google-fonts/inter';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const COLORS = {
  background: '#FFFFFF',
  black: '#080808',
  text: '#202020',
  muted: '#6B6B6B',
  subtle: '#F3F3F3',
};

export default function HomeScreen() {
  const router = useRouter();
  const [fontsLoaded] = useFonts({
    Inter_700Bold,
  });

  const features: {
    icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
    title: string;
    description: string;
  }[] = [
      {
        icon: 'shield-check-outline',
        title: '100% Verified Community',
        description: 'Residents & lot operators identity-checked',
      },
      {
        icon: 'currency-inr',
        title: 'Transparent Cash Pricing',
        description: 'Zero hidden platform fees or online card surcharges',
      },
      {
        icon: 'car-outline',
        title: 'Guaranteed Driveway Bays',
        description: 'Smart fit dimensions prevent tight squeeze parking',
      },
    ];

  const handleGoogleSignIn = () => {
    router.push('/onboarding/phone');
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Text style={styles.brandIconText}>P</Text>
          </View>
          <Text style={styles.brandName}>ParkEZ</Text>
        </View>

        <View style={styles.headingSection}>
          <Text style={styles.tagline}>
            Effortless Cars & Bikes Parking in Your Neighborhood
          </Text>
        </View>

        <View style={styles.carSection}>
          <Image
            source={require('../../../assets/images/img.png')}
            style={styles.carImage}
            contentFit="contain"
          />
        </View>

        <View style={styles.features}>
          {features.map((feature) => (
            <View key={feature.title} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <MaterialCommunityIcons
                  name={feature.icon}
                  size={24}
                  color={COLORS.black}
                />
              </View>

              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>
                  {feature.title}
                </Text>
                <Text style={styles.featureDescription}>
                  {feature.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.googleButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleGoogleSignIn}
          >
            <FontAwesome name="google" size={19} color="#4285F4" />
            <Text style={styles.googleButtonText}>
              Continue with Google
            </Text>
          </Pressable>

          <Text style={styles.terms}>
            By continuing, you agree to our{' '}
            <Text style={styles.termsLink}>Terms</Text>
            {' '}and{' '}
            <Text style={styles.termsLink}>
              Community Guidelines.
            </Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 32,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandIconText: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },
  brandName: {
    color: COLORS.black,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -1,
  },
  headingSection: {
    marginBottom: 8,
  },
  tagline: {
    fontFamily: 'Inter_700Bold',
    color: COLORS.black,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1,
    textAlign: 'left',
  },
  carSection: {
    width: '100%',
    height: 200,
    marginTop: 8,
    marginBottom: 28,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    overflow: 'hidden',
  },
  carImage: {
    width: '110%',
    height: '100%',
  },
  features: {
    gap: 22,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureIconText: {
    fontSize: 25,
    fontWeight: '600',
    color: COLORS.black,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.black,
  },
  featureDescription: {
    marginTop: 3,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.muted,
  },
  footer: {
    marginTop: 32,
  },
  googleButton: {
    minHeight: 58,
    borderRadius: 12,
    backgroundColor: COLORS.black,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buttonPressed: {
    opacity: 0.75,
  },
  terms: {
    marginTop: 16,
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
  },
  termsLink: {
    color: COLORS.black,
    fontWeight: '700',
  },
});
