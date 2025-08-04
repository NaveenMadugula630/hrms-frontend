import React, { useState, useEffect } from 'react';
import { AlertTriangle, Lightbulb, TrendingUp, CheckCircle, X, ChevronRight } from 'lucide-react';
import { aiService, PredictiveInsight } from '../../services/aiService';
import Card from './Card';

export interface PredictiveInsightsProps {
  userRole: string;
  moduleData: any[];
  currentModule: string;
}

const PredictiveInsights: React.FC<PredictiveInsightsProps> = ({
  userRole,
  moduleData,
  currentModule
}) => {
  const [insights, setInsights] = useState<PredictiveInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [dismissedInsights, setDismissedInsights] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (userRole && moduleData.length >= 0) {
      loadInsights();
    }
  }, [userRole, moduleData, currentModule]);

  const loadInsights = async () => {
    try {
      setLoading(true);
      const generatedInsights = await aiService.generateInsights(userRole, moduleData);
      setInsights(generatedInsights);
    } catch (error) {
      console.error('Failed to load predictive insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDismissInsight = (index: number) => {
    const insightKey = `${currentModule}-${index}-${insights[index].title}`;
    setDismissedInsights(prev => new Set([...prev, insightKey]));
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case 'suggestion':
        return <Lightbulb className="w-5 h-5 text-blue-500" />;
      case 'prediction':
        return <TrendingUp className="w-5 h-5 text-purple-500" />;
      default:
        return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
  };

  const getInsightBorderColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'border-l-orange-500 bg-orange-50';
      case 'suggestion':
        return 'border-l-blue-500 bg-blue-50';
      case 'prediction':
        return 'border-l-purple-500 bg-purple-50';
      default:
        return 'border-l-green-500 bg-green-50';
    }
  };

  const visibleInsights = insights.filter((insight, index) => {
    const insightKey = `${currentModule}-${index}-${insight.title}`;
    return !dismissedInsights.has(insightKey);
  });

  if (loading) {
    return (
      <Card>
        <div className="p-4">
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <h3 className="text-lg font-medium text-gray-900">Analyzing Data...</h3>
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (visibleInsights.length === 0) {
    return (
      <Card>
        <div className="p-4 text-center">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">All Good!</h3>
          <p className="text-gray-600">No immediate insights or recommendations at this time.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-medium text-gray-900">AI Insights</h3>
          </div>
          <span className="text-sm text-gray-500">{visibleInsights.length} insights</span>
        </div>

        <div className="space-y-3">
          {visibleInsights.map((insight, index) => (
            <div
              key={index}
              className={`border-l-4 rounded-lg p-4 ${getInsightBorderColor(insight.type)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  {getInsightIcon(insight.type)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-gray-900">{insight.title}</h4>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">
                          {Math.round(insight.confidence * 100)}% confidence
                        </span>
                        <button
                          onClick={() => handleDismissInsight(index)}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-3">{insight.description}</p>
                    
                    {insight.actionable && insight.suggestedActions && (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                          Suggested Actions:
                        </p>
                        <div className="space-y-1">
                          {insight.suggestedActions.map((action, actionIndex) => (
                            <button
                              key={actionIndex}
                              className="flex items-center text-sm text-blue-600 hover:text-blue-800 transition-colors group"
                            >
                              <ChevronRight className="w-3 h-3 mr-1 group-hover:translate-x-0.5 transition-transform" />
                              {action}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-gray-200">
          <button
            onClick={loadInsights}
            className="text-sm text-blue-600 hover:text-blue-800 transition-colors flex items-center"
          >
            <TrendingUp className="w-4 h-4 mr-1" />
            Refresh Insights
          </button>
        </div>
      </div>
    </Card>
  );
};

export default PredictiveInsights;
