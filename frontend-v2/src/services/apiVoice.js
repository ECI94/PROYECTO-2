/**
 * API Voice Service - Communication with voice-related backend endpoints
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Get Firebase Auth token for authenticated requests
 */
const getAuthToken = async () => {
  const { auth } = await import('./firebase');
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  return await user.getIdToken();
};

/**
 * Make authenticated API request
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = await getAuthToken();
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return await response.json();
};

/**
 * Voice Interactions API
 */
export const voiceInteractions = {
  // Register a voice interaction
  register: async (interaction) => {
    return await apiRequest('/api/voice-interactions', {
      method: 'POST',
      body: JSON.stringify(interaction),
    });
  },

  // Get user's voice interaction history
  getHistory: async (userId) => {
    return await apiRequest(`/api/voice-interactions/${userId}`);
  },

  // Delete user's voice interaction history
  deleteHistory: async (userId) => {
    return await apiRequest(`/api/voice-interactions/${userId}`, {
      method: 'DELETE',
    });
  },

  // Get user's voice interaction stats
  getStats: async (userId) => {
    return await apiRequest(`/api/voice-interactions/stats/${userId}`);
  },
};

/**
 * Voice Responses API
 */
export const voiceResponses = {
  // Validate voice response against question options
  validate: async (data) => {
    return await apiRequest('/api/voice-responses/validate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Process voice response
  process: async (data) => {
    return await apiRequest('/api/voice-responses/process', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Get voice response stats
  getStats: async (userId) => {
    return await apiRequest(`/api/voice-responses/stats/${userId}`);
  },
};

/**
 * AssemblyAI API
 */
export const assemblyAI = {
  // Text-to-Speech
  tts: async (data) => {
    return await apiRequest('/api/assemblyai/tts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Speech-to-Text
  stt: async (data) => {
    return await apiRequest('/api/assemblyai/stt', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Process audio (base64)
  processAudio: async (data) => {
    return await apiRequest('/api/assemblyai/process-audio', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Get available voices
  getVoices: async () => {
    return await apiRequest('/api/assemblyai/voices');
  },

  // Check AssemblyAI service status
  getStatus: async () => {
    return await apiRequest('/api/assemblyai/status');
  },
};

/**
 * Admin Accessibility API
 */
export const adminAccessibility = {
  // Get user's accessibility configuration
  getConfig: async () => {
    return await apiRequest('/api/admin/accessibility');
  },

  // Update user's accessibility configuration
  updateConfig: async (config) => {
    return await apiRequest('/api/admin/accessibility', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  },

  // Get user's accessibility stats
  getStats: async () => {
    return await apiRequest('/api/admin/accessibility/stats');
  },

  // Get global accessibility stats (admin)
  getGlobalStats: async () => {
    return await apiRequest('/api/admin/accessibility-stats');
  },

  // Get list of users with voice mode (admin)
  getVoiceModeUsers: async () => {
    return await apiRequest('/api/admin/voice-mode-users');
  },

  // Get global accessibility settings (admin)
  getSettings: async () => {
    return await apiRequest('/api/admin/accessibility-settings');
  },

  // Update global accessibility settings (admin)
  updateSettings: async (settings) => {
    return await apiRequest('/api/admin/accessibility-settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },

  // Generate accessibility report (admin)
  getReport: async (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return await apiRequest(`/api/admin/accessibility-report?${params.toString()}`);
  },
};

export default {
  voiceInteractions,
  voiceResponses,
  assemblyAI,
  adminAccessibility,
};
