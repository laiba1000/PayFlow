import React, { useState } from 'react';
import {
  View,Text,TextInput,TouchableOpacity,StyleSheet,KeyboardAvoidingView,Platform,ScrollView,StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!trimmedEmail) {
      newErrors.email = 'Email is required';
    } else if (trimmedEmail !== 'hr@payflow.com') {
      newErrors.email = 'Invalid HR email';
    }

    if (!trimmedPass) {
      newErrors.password = 'Password is required';
    } else if (trimmedPass !== 'hr123') {
      newErrors.password = 'Incorrect password';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigation.replace('Dashboard');
    }, 800);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0E1A" />
      <KeyboardAvoidingView
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>Rs.</Text>
            </View>
            <Text style={styles.appName}>PayFlow</Text>
            <Text style={styles.tagline}>Payroll, simplified.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Welcome back</Text>
            <Text style={styles.cardSubtitle}>Sign in to continue</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email Address</Text>
              <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
                <Text style={styles.inputIcon}>@</Text>
                <TextInput
                  style={styles.input}
                  placeholder="hr@payflow.com"
                  placeholderTextColor="#4A5568"
                  value={email}
                  onChangeText={(t) => { setEmail(t); setErrors((e) => ({ ...e, email: '' })); }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
                <Text style={styles.inputIcon}>*</Text>
                <TextInput
                  style={styles.input}
                  placeholder="hr123"
                  placeholderTextColor="#4A5568"
                  value={password}
                  onChangeText={(t) => { setPassword(t); setErrors((e) => ({ ...e, password: '' })); }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  <Text style={styles.eyeText}>{showPassword ? 'Hide' : 'Show'}</Text>
                </TouchableOpacity>
              </View>
              {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.85}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitText}>Sign In →</Text>
              )}
            </TouchableOpacity>

            <View style={styles.helperNote}>
              <Text style={styles.helperText}>Use credentials below to log in:</Text>
              <Text style={styles.helperCreds}>Email: hr@payflow.com</Text>
              <Text style={styles.helperCreds}>Password: hr123</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0A0E1A' },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },

  // Header
  header: { alignItems: 'center', marginBottom: 36 },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#6C63FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 12,
  },
  logoText: { fontSize: 24, color: '#fff', fontWeight: '800' },
  appName: { fontSize: 30, fontWeight: '800', color: '#F7F9FC', letterSpacing: 1 },
  tagline: { fontSize: 14, color: '#718096', marginTop: 4 },

  // Card
  card: {
    backgroundColor: '#141824',
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: '#1E2538',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  cardTitle: { fontSize: 22, fontWeight: '700', color: '#F7F9FC', marginBottom: 4 },
  cardSubtitle: { fontSize: 14, color: '#718096', marginBottom: 24 },

  // Fields
  fieldGroup: { marginBottom: 18 },
  label: { fontSize: 13, fontWeight: '600', color: '#A0AEC0', marginBottom: 8, letterSpacing: 0.5 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1117',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#2D3748',
    paddingHorizontal: 14,
    height: 52,
  },
  inputError: { borderColor: '#FC8181' },
  inputIcon: { fontSize: 16, marginRight: 10, color: '#A0AEC0' },
  input: { flex: 1, color: '#F7F9FC', fontSize: 15 },
  eyeBtn: { padding: 4 },
  eyeText: { fontSize: 12, color: '#6C63FF', fontWeight: '600' },
  errorText: { color: '#FC8181', fontSize: 12, marginTop: 5 },

  // Submit
  submitBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },

  // Helper note
  helperNote: {
    marginTop: 20,
    backgroundColor: '#0D1117',
    borderWidth: 1,
    borderColor: '#2D3748',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  helperText: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '600',
    marginBottom: 4,
  },
  helperCreds: {
    fontSize: 13,
    color: '#68D391',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
});
