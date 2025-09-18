import type { Question } from './types';

/**
 * The master configuration for the questionnaire.
 * This array holds all possible questions that can be asked.
 * The dynamic logic will select questions from this list based on API results.
 */
export const QUESTIONS: Question[] = [
  // --- Hydration Questions ---
  {
    id: 'Q101',
    text: 'Your analysis shows signs of dehydration. How does your skin typically feel after washing?',
    tags: ['hydration_probe'], // A tag on the question for easy searching
    answers: [
      {
        id: 'Q101_A',
        text: 'Comfortable and soft',
        tags: {
          symptom: 'none',
          severity: 'low',
          linked_parameter: 'hydration',
        },
      },
      {
        id: 'Q101_B',
        text: 'Slightly tight',
        tags: {
          symptom: 'tightness',
          severity: 'medium',
          linked_parameter: 'hydration',
        },
      },
      {
        id: 'Q101_C',
        text: 'Very tight and stretched',
        tags: {
          symptom: 'tightness',
          severity: 'high',
          linked_parameter: 'hydration',
          secondary_issue: 'barrier_compromise',
        },
      },
    ],
  },

  // --- Acne Questions ---
  {
    id: 'Q205',
    text: 'The analysis detected some acne. What type of breakouts do you typically experience?',
    tags: ['acne_probe'],
    answers: [
      {
        id: 'Q205_A',
        text: 'Mainly blackheads or small whiteheads, not red or sore.',
        tags: {
          symptom: 'comedonal_acne',
          severity: 'low',
          linked_parameter: 'acne',
        },
      },
      {
        id: 'Q205_B',
        text: 'Red, inflamed pimples that can sometimes be sore.',
        tags: {
          symptom: 'inflammatory_acne',
          severity: 'medium',
          linked_parameter: 'acne',
          secondary_issue: 'inflammation',
        },
      },
      {
        id: 'Q205_C',
        text: 'Deeper, painful lumps under the skin (cystic acne).',
        tags: {
          symptom: 'cystic_acne',
          severity: 'high',
          linked_parameter: 'acne',
          secondary_issue: 'scarring_risk',
        },
      },
    ],
  },

  // --- Pigmentation Questions ---
  {
    id: 'Q310',
    text: 'We noticed some areas of pigmentation. What is your daily approach to sun protection?',
    tags: ['pigmentation_probe'],
    answers: [
      {
        id: 'Q310_A',
        text: 'I apply a broad-spectrum sunscreen (SPF 30+) every single day.',
        tags: {
          behavior: 'consistent_sunscreen_use',
          severity: 'low',
          linked_parameter: 'pigmentation',
        },
      },
      {
        id: 'Q310_B',
        text: 'I use it sometimes, mainly on sunny days.',
        tags: {
          behavior: 'inconsistent_sunscreen_use',
          severity: 'medium',
          linked_parameter: 'pigmentation',
        },
      },
      {
        id: 'Q310_C',
        text: 'I rarely or never use sunscreen.',
        tags: {
          behavior: 'no_sunscreen_use',
          severity: 'high',
          linked_parameter: 'pigmentation',
          potential_cause: 'sun_damage',
        },
      },
    ],
  },
  
  // --- Sensitivity Questions ---
    {
    id: 'Q402',
    text: 'How does your skin generally react to new skincare products?',
    tags: ['sensitivity_probe'],
    answers: [
      {
        id: 'Q402_A',
        text: 'It usually handles them well.',
        tags: {
          symptom: 'none',
          severity: 'low',
          linked_parameter: 'sensitivity',
        },
      },
      {
        id: 'Q402_B',
        text: 'It can sometimes get a little red or tingly.',
        tags: {
          symptom: 'reactivity',
          severity: 'medium',
          linked_parameter: 'sensitivity',
        },
      },
      {
        id: 'Q402_C',
        text: 'It often gets red, itchy, or breaks out.',
        tags: {
          symptom: 'reactivity',
          severity: 'high',
          linked_parameter: 'sensitivity',
          secondary_issue: 'barrier_compromise',
        },
      },
    ],
  },
];