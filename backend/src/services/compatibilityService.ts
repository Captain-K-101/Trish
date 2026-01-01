import { supabase } from '../config/supabase';
import { UserService } from './userService';
import { User } from '../types/supabase';
import { MatchScore } from '../types/supabase';

export interface CompatibilityScore {
  total: number;
  breakdown: {
    interests: number;
    lifestyle: number;
    education: number;
    relationshipGoals: number;
    age: number;
    location: number;
    profileCompletion: number;
  };
  factors: {
    interestOverlap: string[];
    lifestyleMatch: string[];
    educationMatch: boolean;
    goalsMatch: boolean;
  };
}

export class CompatibilityService {
  // Calculate compatibility score between two users
  static async calculateCompatibility(
    user1: User,
    user2: User
  ): Promise<CompatibilityScore> {
    const breakdown = {
      interests: this.calculateInterestScore(user1, user2),
      lifestyle: this.calculateLifestyleScore(user1, user2),
      education: this.calculateEducationScore(user1, user2),
      relationshipGoals: this.calculateRelationshipGoalsScore(user1, user2),
      age: this.calculateAgeScore(user1, user2),
      location: 0, // Will be calculated separately with PostGIS
      profileCompletion: this.calculateProfileCompletionScore(user1, user2),
    };

    const factors = {
      interestOverlap: this.getInterestOverlap(user1, user2),
      lifestyleMatch: this.getLifestyleMatches(user1, user2),
      educationMatch: user1.education_level === user2.education_level,
      goalsMatch: user1.relationship_goals === user2.relationship_goals,
    };

    // Weighted total (max 100)
    const total = Math.round(
      breakdown.interests * 0.25 + // 25%
      breakdown.lifestyle * 0.15 + // 15%
      breakdown.education * 0.10 + // 10%
      breakdown.relationshipGoals * 0.20 + // 20%
      breakdown.age * 0.10 + // 10%
      breakdown.location * 0.10 + // 10%
      breakdown.profileCompletion * 0.10 // 10%
    );

    return {
      total: Math.min(100, total),
      breakdown,
      factors,
    };
  }

  // Calculate interest overlap score (0-100)
  static calculateInterestScore(user1: User, user2: User): number {
    const interests1 = user1.interests || [];
    const interests2 = user2.interests || [];

    if (interests1.length === 0 || interests2.length === 0) {
      return 50; // Neutral score if no interests
    }

    const common = interests1.filter(i => interests2.includes(i));
    const total = Math.max(interests1.length, interests2.length);
    
    return Math.round((common.length / total) * 100);
  }

  // Calculate lifestyle compatibility (0-100)
  static calculateLifestyleScore(user1: User, user2: User): number {
    const lifestyle1 = user1.lifestyle || {};
    const lifestyle2 = user2.lifestyle || {};

    if (!lifestyle1 || !lifestyle2) {
      return 50; // Neutral if no lifestyle data
    }

    let matches = 0;
    let total = 0;

    const keys = ['drinking', 'smoking', 'exercise', 'diet', 'pets', 'kids'];
    
    keys.forEach(key => {
      if (lifestyle1[key] && lifestyle2[key]) {
        total++;
        if (lifestyle1[key] === lifestyle2[key]) {
          matches++;
        } else if (
          (lifestyle1[key] === 'not_specified' || lifestyle2[key] === 'not_specified') ||
          (key === 'exercise' && this.isExerciseCompatible(lifestyle1[key], lifestyle2[key]))
        ) {
          matches += 0.5; // Partial match
        }
      }
    });

    return total > 0 ? Math.round((matches / total) * 100) : 50;
  }

  // Helper to check exercise compatibility
  static isExerciseCompatible(ex1: string, ex2: string): boolean {
    const levels = ['never', 'rarely', 'sometimes', 'often', 'daily'];
    const idx1 = levels.indexOf(ex1);
    const idx2 = levels.indexOf(ex2);
    
    if (idx1 === -1 || idx2 === -1) return false;
    return Math.abs(idx1 - idx2) <= 1; // Within one level
  }

  // Calculate education compatibility (0-100)
  static calculateEducationScore(user1: User, user2: User): number {
    if (!user1.education_level || !user2.education_level) {
      return 50; // Neutral if no education data
    }

    if (user1.education_level === user2.education_level) {
      return 100; // Perfect match
    }

    // Partial match for similar levels
    const levels = ['high_school', 'some_college', 'bachelors', 'masters', 'phd'];
    const idx1 = levels.indexOf(user1.education_level);
    const idx2 = levels.indexOf(user2.education_level);

    if (idx1 === -1 || idx2 === -1) return 50;

    const diff = Math.abs(idx1 - idx2);
    return Math.max(0, 100 - (diff * 25)); // Decrease by 25 per level difference
  }

  // Calculate relationship goals compatibility (0-100)
  static calculateRelationshipGoalsScore(user1: User, user2: User): number {
    if (!user1.relationship_goals || !user2.relationship_goals) {
      return 50;
    }

    if (user1.relationship_goals === user2.relationship_goals) {
      return 100;
    }

    // Partial matches
    const compatiblePairs: Record<string, string[]> = {
      casual: ['not_sure', 'friendship'],
      serious: ['marriage', 'not_sure'],
      marriage: ['serious'],
      friendship: ['casual', 'not_sure'],
      not_sure: ['casual', 'serious', 'friendship'],
    };

    const compatible = compatiblePairs[user1.relationship_goals] || [];
    return compatible.includes(user2.relationship_goals) ? 70 : 30;
  }

  // Calculate age compatibility (0-100)
  static calculateAgeScore(user1: User, user2: User): number {
    const age1 = user1.age;
    const age2 = user2.age;

    // Check if within preferred age range
    const prefs1 = user1.preferences as any;
    const prefs2 = user2.preferences as any;

    const inRange1 = prefs1?.ageRange 
      ? age2 >= prefs1.ageRange.min && age2 <= prefs1.ageRange.max
      : true;
    const inRange2 = prefs2?.ageRange
      ? age1 >= prefs2.ageRange.min && age1 <= prefs2.ageRange.max
      : true;

    if (inRange1 && inRange2) {
      // Calculate closeness (closer ages = higher score)
      const ageDiff = Math.abs(age1 - age2);
      return Math.max(0, 100 - (ageDiff * 2)); // Decrease by 2 per year difference
    }

    return 0; // Outside preferred range
  }

  // Calculate profile completion score (0-100)
  static calculateProfileCompletionScore(user1: User, user2: User): number {
    const completion1 = user1.profile_completion_percentage || 0;
    const completion2 = user2.profile_completion_percentage || 0;
    
    // Average of both profiles
    return Math.round((completion1 + completion2) / 2);
  }

  // Get interest overlap list
  static getInterestOverlap(user1: User, user2: User): string[] {
    const interests1 = user1.interests || [];
    const interests2 = user2.interests || [];
    return interests1.filter(i => interests2.includes(i));
  }

  // Get lifestyle matches
  static getLifestyleMatches(user1: User, user2: User): string[] {
    const lifestyle1 = user1.lifestyle || {};
    const lifestyle2 = user2.lifestyle || {};
    const matches: string[] = [];

    Object.keys(lifestyle1).forEach(key => {
      if (lifestyle1[key] && lifestyle2[key] && lifestyle1[key] === lifestyle2[key]) {
        matches.push(key);
      }
    });

    return matches;
  }

  // Store compatibility score in database
  static async storeCompatibilityScore(
    userId: string,
    potentialMatchId: string,
    score: CompatibilityScore,
    expiresInHours: number = 24
  ): Promise<MatchScore> {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + expiresInHours);

    const { data, error } = await supabase
      .from('match_scores')
      .upsert({
        user_id: userId,
        potential_match_id: potentialMatchId,
        compatibility_score: score.total,
        score_breakdown: score.breakdown,
        factors: score.factors,
        expires_at: expiresAt.toISOString(),
      }, {
        onConflict: 'user_id,potential_match_id',
      })
      .select()
      .single();

    if (error) throw error;
    return data as MatchScore;
  }

  // Get cached compatibility score
  static async getCachedScore(
    userId: string,
    potentialMatchId: string
  ): Promise<MatchScore | null> {
    const { data, error } = await supabase
      .from('match_scores')
      .select('*')
      .eq('user_id', userId)
      .eq('potential_match_id', potentialMatchId)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data as MatchScore;
  }

  // Get top matches for a user based on compatibility
  static async getTopMatches(
    userId: string,
    limit: number = 20
  ): Promise<Array<{ user: User; score: number }>> {
    // Get all match scores for this user
    const { data: scores } = await supabase
      .from('match_scores')
      .select('*')
      .eq('user_id', userId)
      .gt('expires_at', new Date().toISOString())
      .order('compatibility_score', { ascending: false })
      .limit(limit);

    if (!scores || scores.length === 0) {
      return [];
    }

    // Fetch user data for each match
    const matches = await Promise.all(
      scores.map(async (score) => {
        const user = await UserService.findById(score.potential_match_id);
        if (!user) return null;
        return {
          user,
          score: score.compatibility_score,
        };
      })
    );

    return matches.filter(m => m !== null) as Array<{ user: User; score: number }>;
  }
}

