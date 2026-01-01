import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { api, getErrorMessage } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { BrandColors, Typography } from '../constants/theme';

interface ShippingAddress {
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
}

export default function ShippingDelivery() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [address, setAddress] = useState<ShippingAddress>({
    name: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    phone: '',
  });

  useEffect(() => {
    loadAddress();
  }, []);

  const loadAddress = async () => {
    try {
      setLoadingData(true);
      // TODO: Load from API
      // const response = await api.get('/auth/shipping-address');
      // if (response.data.address) {
      //   setAddress(response.data.address);
      // }
      
      const savedAddress = (user as any)?.shippingAddress;
      if (savedAddress) {
        setAddress(savedAddress);
      }
    } catch (error: any) {
      console.error('Error loading address:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSave = async () => {
    // Validation
    if (!address.name || !address.street || !address.city || !address.zip || !address.country) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // ZIP validation (basic)
    if (address.zip && !/^\d{5}(-\d{4})?$/.test(address.zip)) {
      Alert.alert('Error', 'Please enter a valid ZIP code');
      return;
    }

    // Phone validation (basic)
    if (address.phone && !/^\+?[\d\s-()]+$/.test(address.phone)) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    try {
      setLoading(true);
      // TODO: Save to API
      // await api.put('/auth/shipping-address', { address });
      Alert.alert('Success', 'Shipping address saved');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Shipping & Delivery</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={BrandColors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Shipping & Delivery</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <Text style={styles.saveButton}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SHIPPING ADDRESS</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Full name *"
            placeholderTextColor={BrandColors.textSecondary}
            value={address.name}
            onChangeText={(text) => setAddress({ ...address, name: text })}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Street address *"
            placeholderTextColor={BrandColors.textSecondary}
            value={address.street}
            onChangeText={(text) => setAddress({ ...address, street: text })}
          />
          
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="City *"
              placeholderTextColor={BrandColors.textSecondary}
              value={address.city}
              onChangeText={(text) => setAddress({ ...address, city: text })}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="State"
              placeholderTextColor={BrandColors.textSecondary}
              value={address.state}
              onChangeText={(text) => setAddress({ ...address, state: text })}
            />
          </View>
          
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="ZIP code *"
              placeholderTextColor={BrandColors.textSecondary}
              keyboardType="numeric"
              value={address.zip}
              onChangeText={(text) => setAddress({ ...address, zip: text })}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="Country *"
              placeholderTextColor={BrandColors.textSecondary}
              value={address.country}
              onChangeText={(text) => setAddress({ ...address, country: text })}
            />
          </View>
          
          <TextInput
            style={styles.input}
            placeholder="Phone number"
            placeholderTextColor={BrandColors.textSecondary}
            keyboardType="phone-pad"
            value={address.phone}
            onChangeText={(text) => setAddress({ ...address, phone: text })}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: BrandColors.textPrimary,
    fontFamily: Typography.bodyBold,
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.primary,
    fontFamily: Typography.bodyBold,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    paddingTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: BrandColors.textPrimary,
    fontFamily: Typography.body,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
});
