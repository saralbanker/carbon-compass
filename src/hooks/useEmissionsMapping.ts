import { useState, useCallback } from 'react';
import { ActivityInput, MappingResult, EmissionsSummary } from '@/types/emissions';
import { getApiUrl, API_CONFIG } from '@/config/api';

// Demo data for when API is not connected
const DEMO_MAPPINGS: Record<string, { factor: number; epaActivity: string; unit: string }> = {
  'steel': { factor: 1.85, epaActivity: 'Steel production - basic oxygen furnace', unit: 'kg CO2e/kg' },
  'electricity': { factor: 0.42, epaActivity: 'Electricity generation - grid average', unit: 'kg CO2e/kWh' },
  'natural gas': { factor: 2.02, epaActivity: 'Natural gas combustion - industrial', unit: 'kg CO2e/m³' },
  'diesel': { factor: 2.68, epaActivity: 'Diesel fuel combustion - mobile sources', unit: 'kg CO2e/L' },
  'gasoline': { factor: 2.31, epaActivity: 'Gasoline fuel combustion - mobile sources', unit: 'kg CO2e/L' },
  'concrete': { factor: 0.13, epaActivity: 'Concrete production - ready-mixed', unit: 'kg CO2e/kg' },
  'aluminum': { factor: 8.14, epaActivity: 'Aluminum production - primary', unit: 'kg CO2e/kg' },
  'paper': { factor: 1.09, epaActivity: 'Paper production - virgin fiber', unit: 'kg CO2e/kg' },
  'plastic': { factor: 2.53, epaActivity: 'Plastic production - general polymers', unit: 'kg CO2e/kg' },
  'transport': { factor: 0.21, epaActivity: 'Road freight transport - heavy truck', unit: 'kg CO2e/t-km' },
};

function findBestMatch(activity: string): { factor: number; epaActivity: string; unit: string; confidence: number } {
  const normalizedActivity = activity.toLowerCase();
  
  for (const [keyword, data] of Object.entries(DEMO_MAPPINGS)) {
    if (normalizedActivity.includes(keyword)) {
      return { ...data, confidence: 85 + Math.random() * 12 };
    }
  }
  
  // Default fallback
  return {
    factor: 1.5,
    epaActivity: 'General industrial activity',
    unit: 'kg CO2e/unit',
    confidence: 45 + Math.random() * 20,
  };
}

export function useEmissionsMapping() {
  const [results, setResults] = useState<MappingResult[]>([]);
  const [summary, setSummary] = useState<EmissionsSummary | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processActivities = useCallback(async (
    activities: ActivityInput[],
    useApi: boolean = false
  ) => {
    setIsProcessing(true);
    setError(null);

    try {
      let mappingResults: MappingResult[];

      if (useApi) {
        // Try to use the backend API
        const response = await fetch(getApiUrl('map'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ activities }),
          signal: AbortSignal.timeout(API_CONFIG.timeout),
        });

        if (!response.ok) {
          throw new Error('API request failed');
        }

        mappingResults = await response.json();
      } else {
        // Use demo mode with simulated processing
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API delay
        
        mappingResults = activities.map(activity => {
          const match = findBestMatch(activity.activityName);
          return {
            userActivity: activity.activityName,
            matchedEpaActivity: match.epaActivity,
            emissionFactor: match.factor,
            emissionFactorUnit: match.unit,
            confidenceScore: Math.round(match.confidence),
            quantity: activity.quantity,
            calculatedEmissions: Math.round(activity.quantity * match.factor * 100) / 100,
          };
        });
      }

      setResults(mappingResults);

      // Calculate summary
      const totalEmissions = mappingResults.reduce((sum, r) => sum + r.calculatedEmissions, 0);
      const avgConfidence = mappingResults.reduce((sum, r) => sum + r.confidenceScore, 0) / mappingResults.length;
      
      setSummary({
        totalEmissions: Math.round(totalEmissions * 100) / 100,
        activityCount: mappingResults.length,
        avgConfidence: Math.round(avgConfidence),
        highConfidenceCount: mappingResults.filter(r => r.confidenceScore >= 80).length,
        lowConfidenceCount: mappingResults.filter(r => r.confidenceScore < 60).length,
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process activities');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setSummary(null);
    setError(null);
  }, []);

  return {
    results,
    summary,
    isProcessing,
    error,
    processActivities,
    clearResults,
  };
}
