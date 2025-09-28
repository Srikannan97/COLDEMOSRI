/**
 * Chart.js theme configuration for dark/light mode support
 */

export interface ChartThemeConfig {
  backgroundColor: string;
  textColor: string;
  gridColor: string;
  borderColor: string;
  tooltipBackgroundColor: string;
  tooltipTextColor: string;
  legendTextColor: string;
}

export const getChartTheme = (isDarkMode: boolean): ChartThemeConfig => {
  if (isDarkMode) {
    return {
      backgroundColor: 'rgba(17, 24, 39, 0.9)', // gray-900
      textColor: '#F9FAFB', // gray-50
      gridColor: 'rgba(75, 85, 99, 0.3)', // gray-600 with opacity
      borderColor: 'rgba(156, 163, 175, 0.3)', // gray-400 with opacity
      tooltipBackgroundColor: '#374151', // gray-700
      tooltipTextColor: '#F9FAFB', // gray-50
      legendTextColor: '#D1D5DB', // gray-300
    };
  } else {
    return {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      textColor: '#1F2937', // gray-800
      gridColor: 'rgba(229, 231, 235, 0.8)', // gray-200
      borderColor: 'rgba(209, 213, 219, 0.8)', // gray-300
      tooltipBackgroundColor: '#FFFFFF',
      tooltipTextColor: '#1F2937', // gray-800
      legendTextColor: '#374151', // gray-700
    };
  }
};

export const getThemeAwareColors = (isDarkMode: boolean) => {
  const baseColors = [
    '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444',
    '#8B5A8C', '#0891B2', '#059669', '#D97706', '#DC2626',
    '#3B82F6', '#EC4899', '#84CC16', '#F97316', '#6366F1'
  ];

  if (isDarkMode) {
    // Lighter, more vibrant colors for dark mode
    return [
      '#A78BFA', '#22D3EE', '#34D399', '#FBBF24', '#F87171',
      '#C084FC', '#67E8F9', '#6EE7B7', '#FCD34D', '#FCA5A5',
      '#60A5FA', '#F472B6', '#A3E635', '#FB923C', '#818CF8'
    ];
  } else {
    return baseColors;
  }
};

export const getChartOptions = (isDarkMode: boolean, options: any = {}) => {
  const theme = getChartTheme(isDarkMode);

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: theme.legendTextColor,
          font: {
            size: 12,
            family: 'Inter, sans-serif'
          }
        }
      },
      tooltip: {
        backgroundColor: theme.tooltipBackgroundColor,
        titleColor: theme.tooltipTextColor,
        bodyColor: theme.tooltipTextColor,
        borderColor: theme.borderColor,
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12
      }
    },
    scales: {
      x: {
        grid: {
          color: theme.gridColor,
          drawBorder: false
        },
        ticks: {
          color: theme.textColor,
          font: {
            size: 11,
            family: 'Inter, sans-serif'
          }
        }
      },
      y: {
        grid: {
          color: theme.gridColor,
          drawBorder: false
        },
        ticks: {
          color: theme.textColor,
          font: {
            size: 11,
            family: 'Inter, sans-serif'
          }
        }
      }
    },
    ...options
  };
};

export const getRadarChartOptions = (isDarkMode: boolean, options: any = {}) => {
  const theme = getChartTheme(isDarkMode);

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: theme.legendTextColor,
          font: {
            size: 12,
            family: 'Inter, sans-serif'
          }
        }
      },
      tooltip: {
        backgroundColor: theme.tooltipBackgroundColor,
        titleColor: theme.tooltipTextColor,
        bodyColor: theme.tooltipTextColor,
        borderColor: theme.borderColor,
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12
      }
    },
    scales: {
      r: {
        grid: {
          color: theme.gridColor
        },
        angleLines: {
          color: theme.gridColor
        },
        pointLabels: {
          color: theme.textColor,
          font: {
            size: 11,
            family: 'Inter, sans-serif'
          }
        },
        ticks: {
          color: theme.textColor,
          backdropColor: 'transparent',
          font: {
            size: 10,
            family: 'Inter, sans-serif'
          }
        }
      }
    },
    ...options
  };
};