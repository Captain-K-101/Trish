import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Linking } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { api, getErrorMessage } from '../lib/api';
import { BrandColors, Typography } from '../constants/theme';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    question: 'How do I create a profile?',
    answer: 'Complete the onboarding process by adding photos, prompts, and your bio. Make sure to add at least 6 photos and 4 prompts for a complete profile.',
  },
  {
    question: 'How do I send a gift?',
    answer: 'When viewing a profile, tap the gift icon on any card or use the gift button in the action bar. Select a gift from the catalog and add an optional message.',
  },
  {
    question: 'How do I match with someone?',
    answer: 'You can match by both liking each other, or by sending and accepting gifts. When you match, you can start a conversation.',
  },
  {
    question: 'How do I report a user?',
    answer: 'Go to the user\'s profile, tap the menu icon, and select "Report". Choose the reason and provide any additional details.',
  },
  {
    question: 'How do I delete my account?',
    answer: 'Go to Settings > Account > Delete account. This action cannot be undone, so make sure you want to permanently delete your account.',
  },
  {
    question: 'How do I change my preferences?',
    answer: 'Go to your Profile tab, tap on Preferences, and adjust your dating preferences including age range, distance, and gender preference.',
  },
];

export default function HelpSupport() {
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFAQToggle = (index: number) => {
    setExpandedFAQ(expandedFAQ === index ? null : index);
  };

  const handleContactSubmit = async () => {
    if (!contactSubject || !contactMessage) {
      Alert.alert('Error', 'Please fill in both subject and message');
      return;
    }

    try {
      setSubmitting(true);
      // TODO: Send to API
      // await api.post('/support/contact', { subject: contactSubject, message: contactMessage });
      Alert.alert('Success', 'Your message has been sent. We\'ll get back to you soon!');
      setContactSubject('');
      setContactMessage('');
    } catch (error: any) {
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLinkPress = (url: string) => {
    Linking.openURL(url).catch(err => {
      Alert.alert('Error', 'Unable to open link');
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={BrandColors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Help & Support</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>FREQUENTLY ASKED QUESTIONS</Text>
          {FAQ_DATA.map((faq, index) => (
            <View key={index} style={styles.faqItem}>
              <TouchableOpacity
                style={styles.faqQuestion}
                onPress={() => handleFAQToggle(index)}
                activeOpacity={0.7}
              >
                <Text style={styles.faqQuestionText}>{faq.question}</Text>
                <Text style={styles.faqToggle}>
                  {expandedFAQ === index ? '−' : '+'}
                </Text>
              </TouchableOpacity>
              {expandedFAQ === index && (
                <View style={styles.faqAnswer}>
                  <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Contact Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>CONTACT SUPPORT</Text>
          <TextInput
            style={styles.input}
            placeholder="Subject"
            placeholderTextColor={BrandColors.textSecondary}
            value={contactSubject}
            onChangeText={setContactSubject}
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Message"
            placeholderTextColor={BrandColors.textSecondary}
            multiline
            numberOfLines={6}
            value={contactMessage}
            onChangeText={setContactMessage}
            textAlignVertical="top"
          />
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleContactSubmit}
            disabled={submitting}
          >
            <Text style={styles.submitButtonText}>
              {submitting ? 'Sending...' : 'Send Message'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>LEGAL & POLICIES</Text>
          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => handleLinkPress('https://trish.app/terms')}
          >
            <Text style={styles.linkText}>Terms of Service</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => handleLinkPress('https://trish.app/privacy')}
          >
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => handleLinkPress('https://trish.app/community-guidelines')}
          >
            <Text style={styles.linkText}>Community Guidelines</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Support Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SUPPORT</Text>
          <Text style={styles.supportText}>
            Email: support@trish.app{'\n'}
            Phone: 1-800-TRISH-APP
          </Text>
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
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  section: {
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  faqQuestion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  faqQuestionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '400',
    color: BrandColors.textPrimary,
    fontFamily: Typography.body,
    marginRight: 12,
  },
  faqToggle: {
    fontSize: 24,
    color: BrandColors.primary,
    fontWeight: '300',
  },
  faqAnswer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  faqAnswerText: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    lineHeight: 20,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: BrandColors.textPrimary,
    fontFamily: Typography.body,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  textArea: {
    minHeight: 120,
  },
  submitButton: {
    marginHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: BrandColors.primary,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Typography.bodyBold,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  linkText: {
    fontSize: 16,
    fontWeight: '400',
    color: BrandColors.primary,
    fontFamily: Typography.body,
  },
  chevron: {
    fontSize: 24,
    color: BrandColors.textSecondary,
  },
  supportText: {
    fontSize: 14,
    color: BrandColors.textSecondary,
    fontFamily: Typography.body,
    paddingHorizontal: 16,
    lineHeight: 24,
  },
});
