
export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: any;
  };
}

export interface GroundingMetadata {
  groundingChunks?: GroundingChunk[];
  groundingSupports?: any[]; 
  searchEntryPoint?: any;
}

export type TripType = 'SOLO' | 'COUPLE' | 'FAMILY' | 'SMALL_GROUP' | 'LARGE_GROUP' | 'GROUP_10_20' | 'GROUP_20_PLUS';

export type TripDuration = string;

export interface UserProfile {
  origin: string;
  age: string;
  gender: string;
  tripType: TripType;
  duration: TripDuration;
  additionalInfo: string;
}

export interface TravelContent {
  transportation: string;
  itinerary: string;
  suggestions: string;
  notes: string;
}

export interface TravelResult {
  content: TravelContent;
  groundingMetadata?: GroundingMetadata;
}

export type FontSize = 'normal' | 'large' | 'extra';

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
