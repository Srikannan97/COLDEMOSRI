import React, { useState, useEffect } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface BirthDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export const BirthDatePicker: React.FC<BirthDatePickerProps> = ({
  value,
  onChange,
  placeholder = "Select birth date",
  disabled = false,
  required = false,
  className = ""
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [viewingYear, setViewingYear] = useState(new Date().getFullYear());

  // Initialize from existing value
  useEffect(() => {
    if (value) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        setSelectedYear(date.getFullYear());
        setSelectedMonth(date.getMonth());
        setSelectedDay(date.getDate());
        setViewingYear(date.getFullYear());
      }
    }
  }, [value]);

  const currentYear = new Date().getFullYear();
  const minYear = currentYear - 100; // Allow up to 100 years ago
  const maxYear = currentYear - 13; // Minimum age of 13

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const formatDisplayValue = () => {
    if (selectedYear && selectedMonth !== null && selectedDay) {
      const date = new Date(selectedYear, selectedMonth, selectedDay);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    return '';
  };

  const handleDateSelect = (year: number, month: number, day: number) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    setSelectedDay(day);

    // Format as YYYY-MM-DD for form compatibility
    const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    onChange(formattedDate);
    setIsOpen(false);
  };

  const generateYearRange = () => {
    const years = [];
    for (let year = maxYear; year >= minYear; year--) {
      years.push(year);
    }
    return years;
  };

  const renderCalendar = () => {
    if (selectedYear === null || selectedMonth === null) return null;

    const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
    const firstDayOfMonth = new Date(selectedYear, selectedMonth, 1).getDay();
    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="w-8 h-8" />);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const isSelected = selectedDay === day;
      const isToday = new Date().toDateString() === new Date(selectedYear, selectedMonth, day).toDateString();

      days.push(
        <button
          key={day}
          type="button"
          onClick={() => handleDateSelect(selectedYear, selectedMonth, day)}
          className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
            isSelected
              ? 'bg-rose-600 text-white'
              : isToday
              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          {day}
        </button>
      );
    }

    return (
      <div className="grid grid-cols-7 gap-1 mt-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="w-8 h-8 flex items-center justify-center text-xs font-medium text-gray-500 dark:text-gray-400">
            {day}
          </div>
        ))}
        {days}
      </div>
    );
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full px-3 py-2 text-left border rounded-lg bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600
                   text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-rose-500 focus:border-rose-500
                   disabled:opacity-50 disabled:cursor-not-allowed
                   flex items-center justify-between ${className}`}
      >
        <span className={`flex items-center ${!formatDisplayValue() ? 'text-gray-500 dark:text-gray-400' : ''}`}>
          <Calendar className="h-4 w-4 mr-2 text-gray-400" />
          {formatDisplayValue() || placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg p-4">
          {/* Year and Month Selection */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex space-x-2">
              {/* Year Selector */}
              <select
                value={selectedYear || ''}
                onChange={(e) => {
                  const year = parseInt(e.target.value);
                  setSelectedYear(year);
                  setViewingYear(year);
                }}
                className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="">Year</option>
                {generateYearRange().map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>

              {/* Month Selector */}
              <select
                value={selectedMonth !== null ? selectedMonth : ''}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                disabled={!selectedYear}
                className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
                         disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Month</option>
                {months.map((month, index) => (
                  <option key={index} value={index}>{month}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              ✕
            </button>
          </div>

          {/* Calendar Grid */}
          {selectedYear && selectedMonth !== null ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-gray-900 dark:text-gray-100">
                  {months[selectedMonth]} {selectedYear}
                </h3>
              </div>
              {renderCalendar()}
            </div>
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              Please select a year and month first
            </div>
          )}

          {/* Quick Year Navigation for easier access to birth years */}
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Quick year selection:</p>
            <div className="flex flex-wrap gap-1">
              {[1990, 1985, 1980, 1975, 1970, 1965, 1960].map(year => (
                <button
                  key={year}
                  type="button"
                  onClick={() => {
                    setSelectedYear(year);
                    setViewingYear(year);
                  }}
                  className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300
                           rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  {year}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};