export interface Persona {
  id: string;
  emoji: string;
  name: string;
  age: number;
  occupation: string;
  shortDescription: string;
  personality: string;
  values: string;
  background: string;
  isDefault: boolean;
  color: string;
}

export interface PersonaResponse {
  personaId: string;
  personaName: string;
  personaEmoji: string;
  stance: 'agree' | 'neutral' | 'disagree';
  response: string;
  engagementLevel: number;
  keyInsight: string;
  timestamp: number;
}

export interface SimulationState {
  isRunning: boolean;
  currentPersonaIndex: number;
  results: PersonaResponse[];
  error: string | null;
}
