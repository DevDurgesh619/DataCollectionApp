/**
 * Defines the rich, descriptive tags for a single answer option.
 */
export interface AnswerTags {
  symptom?: string;
  behavior?: string;
  severity?: 'low' | 'medium' | 'high';
  linked_parameter?: string;
  potential_cause?: string;
  secondary_issue?: string;
}

/**
 * Defines the structure for a single answer choice within a question.
 */
export interface AnswerOption {
  id: string;
  text: string;
  tags: AnswerTags;
}

/**
 * Defines the structure for a single question in your questionnaire.
 */
export interface Question {
  id: string;
  text: string;
  tags: string[]; // e.g., ["hydration_probe", "acne_probe"]
  answers: AnswerOption[];
}

/**
 * Defines the structure for a user object, useful for authentication and context.
 */
export interface User {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

/**
 * Defines the structure for the key metrics extracted from the 3rd party API.
 * This should include all the features you plan to use for model training.
 */
export interface ApiMetrics {
  api_acne_score: number;
  api_acne_count: number;
  api_acne_avg_intensity: number;
  api_pigmentation_score: number;
  api_pigmentation_count: number;
  api_pigmentation_avg_size: number;
  api_hydration_score: number;
  api_hydration_level: number; // e.g., 0 for Normal, 1 for Mild Dehydration
  // Add other key metrics as you extract them
}