/** Raw HoYoLAB Battle Chronicle character item */
export interface HoYoLabRawCharacter {
  id: number;
  name: string;
  element: string;
  fetter: number;
  level: number;
  rarity: number;
  actived_constellation_num: number;
  weapon?: {
    id: number;
    name: string;
    rarity: number;
    type: number;
    type_name: string;
    level: number;
    promote_level: number;
    affix_level: number;
  };
  reliquaries?: Array<{
    id: number;
    name: string;
    pos: number;
    pos_name: string;
    rarity: number;
    level: number;
    set?: {
      id: number;
      name: string;
    };
  }>;
  skills?: Array<{
    skill_id: number;
    name: string;
    level: number;
    skill_type: number;
  }>;
}

export interface HoYoLabBattleChroniclePayload {
  uid?: string;
  nickname?: string;
  region?: string;
  level?: number;
  avatars: HoYoLabRawCharacter[];
}

export interface HoYoLabCalculatorMaterial {
  id: number;
  name: string;
  num: number;
}

/** Genshin Optimizer Open Data (GOOD) v1/v2 subset */
export interface GOODFormat {
  format: 'GOOD';
  version: number;
  source?: string;
  characters?: Array<{
    key: string;
    level: number;
    constellation: number;
    ascension: number;
    talent: {
      auto: number;
      skill: number;
      burst: number;
    };
  }>;
  weapons?: Array<{
    key: string;
    level: number;
    ascension: number;
    refinement: number;
    location: string;
  }>;
  artifacts?: Array<{
    setKey: string;
    slotKey: 'flower' | 'plume' | 'sands' | 'goblet' | 'circlet';
    level: number;
    rarity: number;
    mainStatKey: string;
    location: string;
  }>;
  materials?: Record<string, number>;
}
