import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Responsive, WidthProvider } from 'react-grid-layout';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../hooks/ui/useTheme';
import { useLocalStorage } from '../../hooks/ui/useLocalStorage';
import { DashboardNavigation } from './DashboardNavigation';
import { LoadingState } from './LoadingState';
import { ErrorBoundary } from './ErrorBoundary';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

// Widget interface
export interface DashboardWidget {
  id: string;
  title: string;
  component: React.ComponentType<any>;
  props?: any;
  defaultSize: { w: number; h: number };
  minSize?: { w: number; h: number };
  maxSize?: { w: number; h: number };
  resizable?: boolean;
  category?: string;
  description?: string;
  icon?: string;
}

// Layout item interface
interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  maxW?: number;
  minH?: number;
  maxH?: number;
  static?: boolean;
}

interface DashboardLayoutProps {
  widgets: DashboardWidget[];
  onWidgetAdd?: (widget: DashboardWidget) => void;
  onWidgetRemove?: (widgetId: string) => void;
  onLayoutChange?: (layout: LayoutItem[]) => void;
  customizable?: boolean;
  className?: string;
  title?: string;
  loading?: boolean;
  error?: Error | null;
}

// Draggable widget component
const SortableWidget: React.FC<{
  widget: DashboardWidget;
  layout: LayoutItem;
  isDragging?: boolean;
}> = ({ widget, layout, isDragging }) => {
  const { theme } = useTheme();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging || isSortableDragging ? 0.5 : 1,
  };

  const WidgetComponent = widget.component;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`dashboard-widget ${theme}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <ErrorBoundary fallback={<WidgetError widget={widget} />}>
        <div className="widget-header">
          <div className="widget-title">
            {widget.icon && <span className="widget-icon">{widget.icon}</span>}
            <h3>{widget.title}</h3>
          </div>
          <div className="widget-actions">
            <button
              className="widget-action-btn"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Configure ${widget.title}`}
            >
              ⚙️
            </button>
            <button
              className="widget-action-btn danger"
              onClick={(e) => {
                e.stopPropagation();
                // Handle widget removal
              }}
              aria-label={`Remove ${widget.title}`}
            >
              ✕
            </button>
          </div>
        </div>
        <div className="widget-content">
          <WidgetComponent {...widget.props} />
        </div>
      </ErrorBoundary>
    </motion.div>
  );
};

// Widget error fallback
const WidgetError: React.FC<{ widget: DashboardWidget }> = ({ widget }) => (
  <div className="widget-error">
    <div className="error-icon">⚠️</div>
    <h4>Widget Error</h4>
    <p>Failed to load {widget.title}</p>
    <button className="retry-btn">Retry</button>
  </div>
);

// Widget picker for customization
const WidgetPicker: React.FC<{
  availableWidgets: DashboardWidget[];
  onWidgetSelect: (widget: DashboardWidget) => void;
  onClose: () => void;
}> = ({ availableWidgets, onWidgetSelect, onClose }) => {
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = availableWidgets.reduce((acc, widget) => {
      if (widget.category && !acc.includes(widget.category)) {
        acc.push(widget.category);
      }
      return acc;
    }, [] as string[]);
    return cats;
  }, [availableWidgets]);

  const filteredWidgets = useMemo(() => {
    return availableWidgets.filter(widget => {
      const matchesSearch = widget.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           widget.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || widget.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [availableWidgets, searchTerm, selectedCategory]);

  return (
    <motion.div
      className={`widget-picker ${theme}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
    >
      <div className="widget-picker-header">
        <h3>Add Widget</h3>
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>
      
      <div className="widget-picker-filters">
        <input
          type="text"
          placeholder="Search widgets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <div className="category-filters">
          <button
            className={`category-btn ${!selectedCategory ? 'active' : ''}`}
            onClick={() => setSelectedCategory(null)}
          >
            All
          </button>
          {categories.map(category => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="widget-picker-grid">
        {filteredWidgets.map(widget => (
          <motion.div
            key={widget.id}
            className="widget-preview"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onWidgetSelect(widget)}
          >
            <div className="widget-preview-icon">{widget.icon || '📊'}</div>
            <h4>{widget.title}</h4>
            <p>{widget.description}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// Main dashboard layout component
export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  widgets,
  onWidgetAdd,
  onWidgetRemove,
  onLayoutChange,
  customizable = true,
  className = '',
  title,
  loading = false,
  error = null
}) => {
  const { theme } = useTheme();
  const [layouts, setLayouts] = useLocalStorage<{ [key: string]: LayoutItem[] }>('dashboard-layouts', {});
  const [activeWidgets, setActiveWidgets] = useLocalStorage<string[]>('active-widgets', widgets.map(w => w.id));
  const [showWidgetPicker, setShowWidgetPicker] = useState(false);
  const [draggedWidget, setDraggedWidget] = useState<DashboardWidget | null>(null);
  const layoutRef = useRef<any>(null);

  // Generate initial layout
  const generateLayout = useCallback((widgetIds: string[]): LayoutItem[] => {
    return widgetIds.map((id, index) => {
      const widget = widgets.find(w => w.id === id);
      if (!widget) return { i: id, x: 0, y: 0, w: 4, h: 3 };
      
      const cols = 12;
      const itemsPerRow = Math.floor(cols / widget.defaultSize.w);
      const row = Math.floor(index / itemsPerRow);
      const col = index % itemsPerRow;
      
      return {
        i: id,
        x: col * widget.defaultSize.w,
        y: row * widget.defaultSize.h,
        w: widget.defaultSize.w,
        h: widget.defaultSize.h,
        minW: widget.minSize?.w,
        maxW: widget.maxSize?.w,
        minH: widget.minSize?.h,
        maxH: widget.maxSize?.h,
        static: !widget.resizable
      };
    });
  }, [widgets]);

  // Current layout
  const currentLayout = useMemo(() => {
    return layouts[theme] || generateLayout(activeWidgets);
  }, [layouts, theme, activeWidgets, generateLayout]);

  // Handle layout changes
  const handleLayoutChange = useCallback((layout: LayoutItem[], allLayouts: { [key: string]: LayoutItem[] }) => {
    setLayouts(prev => ({ ...prev, [theme]: layout }));
    onLayoutChange?.(layout);
  }, [theme, setLayouts, onLayoutChange]);

  // Handle widget addition
  const handleWidgetAdd = useCallback((widget: DashboardWidget) => {
    setActiveWidgets(prev => [...prev, widget.id]);
    onWidgetAdd?.(widget);
    setShowWidgetPicker(false);
  }, [setActiveWidgets, onWidgetAdd]);

  // Handle widget removal
  const handleWidgetRemove = useCallback((widgetId: string) => {
    setActiveWidgets(prev => prev.filter(id => id !== widgetId));
    onWidgetRemove?.(widgetId);
  }, [setActiveWidgets, onWidgetRemove]);

  // Drag handlers
  const handleDragStart = useCallback((event: DragStartEvent) => {
    const widget = widgets.find(w => w.id === event.active.id);
    setDraggedWidget(widget || null);
  }, [widgets]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setDraggedWidget(null);
  }, []);

  // Get active widget components
  const activeWidgetComponents = useMemo(() => {
    return activeWidgets.map(widgetId => {
      const widget = widgets.find(w => w.id === widgetId);
      const layoutItem = currentLayout.find(item => item.i === widgetId);
      
      if (!widget || !layoutItem) return null;
      
      return (
        <div key={widget.id} data-grid={layoutItem}>
          <SortableWidget
            widget={widget}
            layout={layoutItem}
            isDragging={draggedWidget?.id === widget.id}
          />
        </div>
      );
    }).filter(Boolean);
  }, [activeWidgets, widgets, currentLayout, draggedWidget]);

  if (loading) {
    return <LoadingState message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <ErrorBoundary fallback={
        <div className="dashboard-error">
          <h3>Dashboard Error</h3>
          <p>{error.message}</p>
          <button onClick={() => window.location.reload()}>Reload</button>
        </div>
      }>
        <div />
      </ErrorBoundary>
    );
  }

  return (
    <div className={`dashboard-layout ${theme} ${className}`}>
      {title && <DashboardNavigation title={title} />}
      
      <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="dashboard-content">
          {customizable && (
            <div className="dashboard-controls">
              <button
                className="add-widget-btn"
                onClick={() => setShowWidgetPicker(true)}
                aria-label="Add Widget"
              >
                + Add Widget
              </button>
              <button
                className="reset-layout-btn"
                onClick={() => {
                  setLayouts(prev => ({ ...prev, [theme]: generateLayout(activeWidgets) }));
                }}
                aria-label="Reset Layout"
              >
                🔄 Reset Layout
              </button>
            </div>
          )}

          <ResponsiveGridLayout
            ref={layoutRef}
            className="dashboard-grid"
            layouts={{ [theme]: currentLayout }}
            onLayoutChange={handleLayoutChange}
            cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
            rowHeight={60}
            margin={[16, 16]}
            containerPadding={[16, 16]}
            breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
            isDraggable={customizable}
            isResizable={customizable}
            compactType="vertical"
            preventCollision={false}
            useCSSTransforms={true}
          >
            {activeWidgetComponents}
          </ResponsiveGridLayout>

          <DragOverlay>
            {draggedWidget && (
              <div className="dragging-widget">
                <SortableWidget
                  widget={draggedWidget}
                  layout={{ i: draggedWidget.id, x: 0, y: 0, w: 4, h: 3 }}
                  isDragging={true}
                />
              </div>
            )}
          </DragOverlay>
        </div>

        <AnimatePresence>
          {showWidgetPicker && (
            <motion.div
              className="widget-picker-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowWidgetPicker(false)}
            >
              <div onClick={(e) => e.stopPropagation()}>
                <WidgetPicker
                  availableWidgets={widgets.filter(w => !activeWidgets.includes(w.id))}
                  onWidgetSelect={handleWidgetAdd}
                  onClose={() => setShowWidgetPicker(false)}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DndContext>
    </div>
  );
};

export default DashboardLayout;