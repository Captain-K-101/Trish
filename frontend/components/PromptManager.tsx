import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, TextInput, Alert } from 'react-native';
import { X, Plus, Edit2, Trash2, Star } from 'lucide-react-native';
import { Typography } from '../constants/theme';

// Available prompt templates (same as onboarding)
const PROMPT_TEMPLATES = [
  {
    id: 'two_truths_lie',
    text: 'Two truths and a lie',
    placeholder: 'Share two truths and one lie about yourself...',
  },
  {
    id: 'perfect_weekend',
    text: 'My perfect weekend',
    placeholder: 'Describe your ideal weekend...',
  },
  {
    id: 'most_irrational_fear',
    text: 'My most irrational fear',
    placeholder: 'What\'s something you\'re irrationally afraid of?',
  },
  {
    id: 'biggest_risk',
    text: 'The biggest risk I\'ve ever taken',
    placeholder: 'Tell us about a big risk you took...',
  },
  {
    id: 'best_travel_story',
    text: 'My best travel story',
    placeholder: 'Share your favorite travel memory...',
  },
  {
    id: 'dating_dealbreaker',
    text: 'My biggest dating dealbreaker',
    placeholder: 'What\'s something that would be a dealbreaker?',
  },
  {
    id: 'simple_pleasures',
    text: 'My simple pleasures',
    placeholder: 'What are the little things that make you happy?',
  },
  {
    id: 'life_goal',
    text: 'A life goal of mine',
    placeholder: 'What\'s something you want to achieve in life?',
  },
  {
    id: 'unusual_skill',
    text: 'An unusual skill I have',
    placeholder: 'What\'s a unique or unusual skill you possess?',
  },
  {
    id: 'favorite_memory',
    text: 'My favorite memory',
    placeholder: 'Share a favorite memory that makes you smile...',
  },
  {
    id: 'what_i_order',
    text: 'What I order for the table',
    placeholder: 'When dining out, what do you always order?',
  },
  {
    id: 'green_flags',
    text: 'Green flags I look for',
    placeholder: 'What are some positive traits you look for?',
  },
];

export interface Prompt {
  id?: string;
  promptId: string;
  promptText: string;
  answer: string;
  displayOrder: number;
  isFavorite?: boolean;
}

interface PromptManagerProps {
  prompts: Prompt[];
  maxPrompts?: number;
  onPromptsChange: (prompts: Prompt[]) => void;
  editing?: boolean;
}

export default function PromptManager({
  prompts,
  maxPrompts = 6,
  onPromptsChange,
  editing = false,
}: PromptManagerProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<typeof PROMPT_TEMPLATES[0] | null>(null);
  const [answer, setAnswer] = useState('');

  const handleAddPrompt = (template: typeof PROMPT_TEMPLATES[0]) => {
    if (prompts.length >= maxPrompts) {
      Alert.alert('Limit reached', `You can add up to ${maxPrompts} prompts`);
      return;
    }

    if (prompts.some(p => p.promptId === template.id)) {
      Alert.alert('Already added', 'You\'ve already added this prompt');
      return;
    }

    setSelectedTemplate(template);
    setAnswer('');
    setEditingPrompt(null);
    setShowAddModal(true);
  };

  const handleEditPrompt = (prompt: Prompt) => {
    const template = PROMPT_TEMPLATES.find(t => t.id === prompt.promptId);
    if (template) {
      setSelectedTemplate(template);
      setAnswer(prompt.answer);
      setEditingPrompt(prompt);
      setShowAddModal(true);
    }
  };

  const handleSavePrompt = () => {
    if (!selectedTemplate || !answer.trim()) {
      Alert.alert('Error', 'Please provide an answer');
      return;
    }

    let updated: Prompt[];
    if (editingPrompt) {
      // Update existing prompt
      updated = prompts.map(p =>
        p.id === editingPrompt.id
          ? { ...p, answer: answer.trim() }
          : p
      );
    } else {
      // Add new prompt
      const newPrompt: Prompt = {
        promptId: selectedTemplate.id,
        promptText: selectedTemplate.text,
        answer: answer.trim(),
        displayOrder: prompts.length,
        isFavorite: false,
      };
      updated = [...prompts, newPrompt];
    }

    onPromptsChange(updated);
    setShowAddModal(false);
    setSelectedTemplate(null);
    setAnswer('');
    setEditingPrompt(null);
  };

  const handleDeletePrompt = (promptId: string) => {
    Alert.alert(
      'Delete Prompt',
      'Are you sure you want to delete this prompt?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updated = prompts.filter(p => p.id !== promptId);
            onPromptsChange(updated);
          },
        },
      ]
    );
  };

  const handleToggleFavorite = (promptId: string) => {
    const updated = prompts.map(p =>
      p.id === promptId ? { ...p, isFavorite: !p.isFavorite } : p
    );
    onPromptsChange(updated);
  };

  const availableTemplates = PROMPT_TEMPLATES.filter(
    t => !prompts.some(p => p.promptId === t.id) || editingPrompt?.promptId === t.id
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Written Prompts ({prompts.length})</Text>
        {editing && prompts.length < maxPrompts && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              setSelectedTemplate(null);
              setAnswer('');
              setEditingPrompt(null);
              setShowAddModal(true);
            }}
          >
            <Plus size={16} color="#8F243E" />
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.promptsList}>
        {prompts.map((prompt, index) => (
          <View key={prompt.id || index} style={styles.promptCard}>
            <View style={styles.promptHeader}>
              <Text style={styles.promptText}>{prompt.promptText}</Text>
              {prompt.isFavorite && (
                <Star size={16} color="#FBBF24" fill="#FBBF24" />
              )}
            </View>
            <Text style={styles.answerText}>{prompt.answer}</Text>
            
            {editing && (
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleToggleFavorite(prompt.id || '')}
                >
                  <Star
                    size={16}
                    color="#6B7280"
                    fill={prompt.isFavorite ? '#FBBF24' : 'transparent'}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEditPrompt(prompt)}
                >
                  <Edit2 size={16} color="#6B7280" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDeletePrompt(prompt.id || '')}
                >
                  <Trash2 size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}

        {prompts.length === 0 && (
          <Text style={styles.emptyText}>No prompts added yet</Text>
        )}
      </View>

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingPrompt ? 'Edit Prompt' : 'Add Prompt'}
            </Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <X size={24} color="#1F2937" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {!selectedTemplate ? (
              <View style={styles.templatesList}>
                <Text style={styles.sectionTitle}>Select a prompt template</Text>
                {availableTemplates.map(template => (
                  <TouchableOpacity
                    key={template.id}
                    style={styles.templateCard}
                    onPress={() => setSelectedTemplate(template)}
                  >
                    <Text style={styles.templateText}>{template.text}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.answerContainer}>
                <Text style={styles.selectedPromptText}>{selectedTemplate.text}</Text>
                <TextInput
                  style={styles.answerInput}
                  placeholder={selectedTemplate.placeholder}
                  placeholderTextColor="#9CA3AF"
                  value={answer}
                  onChangeText={setAnswer}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
                <TouchableOpacity
                  style={styles.changeTemplateButton}
                  onPress={() => setSelectedTemplate(null)}
                >
                  <Text style={styles.changeTemplateText}>Change template</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>

          {selectedTemplate && (
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSavePrompt}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: Typography.bodyBold,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8F243E',
    fontFamily: Typography.bodyBold,
  },
  promptsList: {
    paddingHorizontal: 20,
    gap: 12,
  },
  promptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  promptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  promptText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
    marginRight: 8,
    fontFamily: Typography.bodyBold,
  },
  answerText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
    fontFamily: Typography.body,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  actionButton: {
    padding: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
    paddingVertical: 24,
    fontFamily: Typography.body,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: Typography.bodyBold,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  templatesList: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    fontFamily: Typography.bodyBold,
  },
  templateCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  templateText: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: Typography.body,
  },
  answerContainer: {
    gap: 16,
  },
  selectedPromptText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: Typography.bodyBold,
  },
  answerInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F2937',
    minHeight: 120,
    fontFamily: Typography.body,
  },
  changeTemplateButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  changeTemplateText: {
    fontSize: 14,
    color: '#8F243E',
    fontWeight: '600',
    fontFamily: Typography.bodyBold,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: Typography.bodyBold,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#8F243E',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Typography.bodyBold,
  },
});

