export type PortalRoute = 'welcome' | 'services' | 'register' | 'vote';

export type GenderOption = 'Male' | 'Female' | 'Other';

export type PartySymbolId =
  | 'lotus'
  | 'sun'
  | 'banyan'
  | 'torch'
  | 'chakra'
  | 'plough'
  | 'scales'
  | 'book'
  | 'lamp'
  | 'kite';

export interface Candidate {
  serial: string; // '01' .. '10'
  name: string;
  partyName: string;
  shortCode: string;
  symbolId: PartySymbolId;
  symbolLabel: string;
  coalitionNote: string;
  accentColor: string;
}

export interface VoterRegistrationData {
  fullName: string;
  fatherName: string;
  gender: GenderOption;
  mobile: string; // 10 digits
  aadhaar: string; // 12 digits (unformatted)
  dob: string; // YYYY-MM-DD
  photoDataUrl: string;
  epicNo: string;
}

export interface CastVoteSlipData {
  candidate: Candidate;
  mobile: string;
  aadhaar: string;
  ballotRef: string;
  constituency: string;
  timestamp: string;
}
