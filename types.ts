export interface Registration {
  id: string; // Employee ID
  name: string;
  number: number;
  photoUrl: string; // Base64 string
  lore: string; // AI generated description
  timestamp: number;
}

export enum Screen {
  HOME = 'HOME',
  NUMBER_SELECT = 'NUMBER_SELECT',
  FORM_INPUT = 'FORM_INPUT',
  CAMERA = 'CAMERA',
  PREVIEW = 'PREVIEW',
  SUCCESS = 'SUCCESS',
  ADMIN_LOGIN = 'ADMIN_LOGIN',
  ADMIN_LIST = 'ADMIN_LIST'
}

export interface GiftAnalysisResult {
  lore: string;
}