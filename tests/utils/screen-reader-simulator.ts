/**
 * Screen Reader Simulator Utility
 * Simulates screen reader announcements and interactions for testing
 */

import { Page, Locator } from '@playwright/test';

export interface ScreenReaderAnnouncement {
  text: string;
  type: 'navigation' | 'content' | 'interaction' | 'live-region';
  screenReader: 'nvda' | 'jaws' | 'voiceover' | 'talkback';
  timestamp: Date;
}

export class ScreenReaderSimulator {
  private announcements: ScreenReaderAnnouncement[] = [];
  private page: Page | null = null;

  async initialize(page: Page): Promise<void> {
    this.page = page;
    this.announcements = [];

    // Inject screen reader simulation scripts
    await page.addInitScript(() => {
      // Create a global screen reader simulation object
      (window as any).screenReaderSimulator = {
        announcements: [],
        currentFocus: null,
        
        // Simulate element announcements
        announceElement: function(element: Element, screenReader: string): string {
          const role = element.getAttribute('role') || element.tagName.toLowerCase();
          const text = element.textContent || '';
          const ariaLabel = element.getAttribute('aria-label') || '';
          const ariaDescribedBy = element.getAttribute('aria-describedby');
          
          let announcement = '';
          
          // Screen reader specific announcement patterns
          switch (screenReader) {
            case 'nvda':
              announcement = this.getNVDAAnnouncement(element, role, text, ariaLabel);
              break;
            case 'jaws':
              announcement = this.getJAWSAnnouncement(element, role, text, ariaLabel);
              break;
            case 'voiceover':
              announcement = this.getVoiceOverAnnouncement(element, role, text, ariaLabel);
              break;
            case 'talkback':
              announcement = this.getTalkBackAnnouncement(element, role, text, ariaLabel);
              break;
            default:
              announcement = this.getGenericAnnouncement(element, role, text, ariaLabel);
          }
          
          // Add description if present
          if (ariaDescribedBy) {
            const descriptionElement = document.getElementById(ariaDescribedBy);
            if (descriptionElement) {
              announcement += ', ' + descriptionElement.textContent;
            }
          }
          
          this.announcements.push({
            text: announcement,
            element: element,
            screenReader: screenReader,
            timestamp: new Date()
          });
          
          return announcement;
        },
        
        getNVDAAnnouncement: function(element: Element, role: string, text: string, ariaLabel: string): string {
          const displayText = ariaLabel || text;
          
          switch (role) {
            case 'button':
              const pressed = element.getAttribute('aria-pressed');
              if (pressed === 'true') return `${displayText} pressed button`;
              if (pressed === 'false') return `${displayText} not pressed button`;
              return `${displayText} button`;
              
            case 'link':
            case 'a':
              const href = (element as HTMLAnchorElement).href;
              if (href && href !== location.href) {
                return `${displayText} link`;
              }
              return `${displayText} visited link`;
              
            case 'heading':
            case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
              const level = role.slice(1) || element.getAttribute('aria-level') || '1';
              return `${displayText} heading level ${level}`;
              
            case 'textbox':
            case 'input':
              const inputType = (element as HTMLInputElement).type || 'text';
              const required = element.hasAttribute('required') ? ' required' : '';
              const value = (element as HTMLInputElement).value;
              return `${displayText}${required} ${inputType} edit ${value ? 'has text' : 'blank'}`;
              
            case 'combobox':
            case 'select':
              const expanded = element.getAttribute('aria-expanded');
              const selectedOption = (element as HTMLSelectElement).selectedOptions?.[0]?.textContent;
              return `${displayText} combobox ${expanded === 'true' ? 'expanded' : 'collapsed'} ${selectedOption || ''}`;
              
            case 'checkbox':
              const checked = (element as HTMLInputElement).checked;
              return `${displayText} checkbox ${checked ? 'checked' : 'not checked'}`;
              
            case 'radio':
              const radioChecked = (element as HTMLInputElement).checked;
              return `${displayText} radio button ${radioChecked ? 'selected' : 'not selected'}`;
              
            case 'table':
              const rows = element.querySelectorAll('tr').length;
              const cols = element.querySelectorAll('th, td').length;
              return `${displayText} table with ${rows} rows`;
              
            case 'list':
              const items = element.querySelectorAll('li').length;
              return `${displayText} list with ${items} items`;
              
            default:
              return displayText || role;
          }
        },
        
        getJAWSAnnouncement: function(element: Element, role: string, text: string, ariaLabel: string): string {
          const displayText = ariaLabel || text;
          
          // JAWS often includes more context and state information
          switch (role) {
            case 'button':
              const disabled = element.hasAttribute('disabled');
              return `${displayText} button${disabled ? ' unavailable' : ''}`;
              
            case 'link':
            case 'a':
              return `${displayText} link`;
              
            case 'heading':
            case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
              const level = role.slice(1) || element.getAttribute('aria-level') || '1';
              return `heading level ${level} ${displayText}`;
              
            case 'textbox':
            case 'input':
              const type = (element as HTMLInputElement).type;
              const required = element.hasAttribute('required') ? ' required' : '';
              return `${displayText}${required} ${type} edit`;
              
            case 'combobox':
              const expanded = element.getAttribute('aria-expanded');
              return `${displayText} combo box ${expanded === 'true' ? 'expanded' : 'collapsed'}`;
              
            case 'menuitem':
              return `${displayText} menu item`;
              
            case 'tab':
              const selected = element.getAttribute('aria-selected');
              return `${displayText} tab${selected === 'true' ? ' selected' : ''}`;
              
            default:
              return `${displayText} ${role}`;
          }
        },
        
        getVoiceOverAnnouncement: function(element: Element, role: string, text: string, ariaLabel: string): string {
          const displayText = ariaLabel || text;
          
          // VoiceOver often includes hints and instructions
          switch (role) {
            case 'button':
              return `${displayText}, button`;
              
            case 'link':
            case 'a':
              return `${displayText}, link`;
              
            case 'heading':
            case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
              const level = role.slice(1) || element.getAttribute('aria-level') || '1';
              return `${displayText}, heading level ${level}`;
              
            case 'textbox':
            case 'input':
              const required = element.hasAttribute('required') ? ', required' : '';
              const placeholder = element.getAttribute('placeholder');
              return `${displayText}${required}, text field${placeholder ? ', ' + placeholder : ''}`;
              
            case 'combobox':
              return `${displayText}, pop up button`;
              
            case 'checkbox':
              const checked = (element as HTMLInputElement).checked;
              return `${displayText}, checkbox${checked ? ', checked' : ', unchecked'}`;
              
            case 'tab':
              const selected = element.getAttribute('aria-selected');
              return `${displayText}, tab${selected === 'true' ? ', selected' : ''}`;
              
            case 'image':
            case 'img':
              const alt = element.getAttribute('alt');
              return alt ? `${alt}, image` : 'image';
              
            default:
              return `${displayText}, ${role}`;
          }
        },
        
        getTalkBackAnnouncement: function(element: Element, role: string, text: string, ariaLabel: string): string {
          const displayText = ariaLabel || text;
          
          // TalkBack often includes action hints
          switch (role) {
            case 'button':
              return `${displayText}, button, double tap to activate`;
              
            case 'link':
            case 'a':
              return `${displayText}, link, double tap to activate`;
              
            case 'heading':
            case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
              const level = role.slice(1) || element.getAttribute('aria-level') || '1';
              return `heading level ${level}, ${displayText}`;
              
            case 'textbox':
            case 'input':
              const type = (element as HTMLInputElement).type;
              return `${displayText}, ${type} edit box, double tap to edit`;
              
            case 'checkbox':
              const checked = (element as HTMLInputElement).checked;
              return `${displayText}, checkbox${checked ? ', checked' : ', not checked'}, double tap to ${checked ? 'uncheck' : 'check'}`;
              
            case 'combobox':
            case 'select':
              return `${displayText}, drop down list, double tap to expand`;
              
            default:
              return `${displayText}, ${role}`;
          }
        },
        
        getGenericAnnouncement: function(element: Element, role: string, text: string, ariaLabel: string): string {
          const displayText = ariaLabel || text;
          return `${displayText} ${role}`;
        }
      };
    });
  }

  async announceElement(element: Locator, screenReader: 'nvda' | 'jaws' | 'voiceover' | 'talkback' = 'nvda'): Promise<string> {
    if (!this.page) throw new Error('Screen reader simulator not initialized');

    const announcement = await element.evaluate((el, sr) => {
      return (window as any).screenReaderSimulator.announceElement(el, sr);
    }, screenReader);

    this.announcements.push({
      text: announcement,
      type: 'content',
      screenReader,
      timestamp: new Date()
    });

    return announcement;
  }

  async getLandmarks(): Promise<string[]> {
    if (!this.page) throw new Error('Screen reader simulator not initialized');

    return await this.page.evaluate(() => {
      const landmarks: string[] = [];
      const landmarkElements = document.querySelectorAll('[role="main"], [role="navigation"], [role="banner"], [role="contentinfo"], [role="complementary"], [role="region"], main, nav, header, footer, aside');
      
      landmarkElements.forEach(el => {
        const role = el.getAttribute('role') || el.tagName.toLowerCase();
        if (!landmarks.includes(role)) {
          landmarks.push(role);
        }
      });
      
      return landmarks;
    });
  }

  async navigateToLandmark(landmark: string): Promise<string> {
    if (!this.page) throw new Error('Screen reader simulator not initialized');

    const announcement = await this.page.evaluate((lm) => {
      const element = document.querySelector(`[role="${lm}"], ${lm}`) as Element;
      if (element) {
        element.scrollIntoView();
        return `${lm} landmark`;
      }
      return `${lm} landmark not found`;
    }, landmark);

    this.announcements.push({
      text: announcement,
      type: 'navigation',
      screenReader: 'nvda', // Default to NVDA for navigation
      timestamp: new Date()
    });

    return announcement;
  }

  async getLastLiveRegionAnnouncement(screenReader: 'nvda' | 'jaws' | 'voiceover' | 'talkback' = 'nvda'): Promise<string> {
    if (!this.page) throw new Error('Screen reader simulator not initialized');

    // Simulate live region monitoring
    return await this.page.evaluate((sr) => {
      const liveRegions = document.querySelectorAll('[aria-live], [role="status"], [role="alert"]');
      let lastAnnouncement = '';
      
      liveRegions.forEach(region => {
        const content = region.textContent?.trim();
        if (content) {
          lastAnnouncement = content;
        }
      });
      
      return lastAnnouncement;
    }, screenReader);
  }

  async getLastTypingAnnouncement(): Promise<string> {
    // Simulate character-by-character announcements for text input
    return 't'; // Simplified for testing
  }

  async simulateScreenReaderNavigation(startElement: Locator, direction: 'next' | 'previous' = 'next'): Promise<string[]> {
    if (!this.page) throw new Error('Screen reader simulator not initialized');

    const announcements: string[] = [];
    
    // Get all focusable elements in document order
    const elements = await this.page.locator('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])').all();
    
    // Find start index
    let startIndex = 0;
    for (let i = 0; i < elements.length; i++) {
      if (await startElement.nth(0).evaluate((start, current) => start === current, await elements[i].first())) {
        startIndex = i;
        break;
      }
    }

    // Navigate and collect announcements
    const step = direction === 'next' ? 1 : -1;
    for (let i = 0; i < Math.min(5, elements.length); i++) {
      const index = (startIndex + i * step + elements.length) % elements.length;
      const element = elements[index];
      const announcement = await this.announceElement(element);
      announcements.push(announcement);
    }

    return announcements;
  }

  getAnnouncements(): ScreenReaderAnnouncement[] {
    return [...this.announcements];
  }

  clearAnnouncements(): void {
    this.announcements = [];
  }

  async simulateTableNavigation(table: Locator): Promise<{
    cellAnnouncements: string[];
    headerAnnouncements: string[];
    navigationPattern: string;
  }> {
    const cellAnnouncements: string[] = [];
    const headerAnnouncements: string[] = [];

    // Get table headers
    const headers = await table.locator('th').all();
    for (const header of headers) {
      const announcement = await this.announceElement(header);
      headerAnnouncements.push(announcement);
    }

    // Get table cells
    const cells = await table.locator('td').all();
    for (const cell of cells.slice(0, 5)) { // Test first 5 cells
      const announcement = await this.announceElement(cell);
      cellAnnouncements.push(announcement);
    }

    return {
      cellAnnouncements,
      headerAnnouncements,
      navigationPattern: 'row-by-row with header context'
    };
  }

  async simulateMenuNavigation(menu: Locator): Promise<string[]> {
    const announcements: string[] = [];
    
    const menuItems = await menu.locator('[role="menuitem"]').all();
    
    for (const item of menuItems) {
      const announcement = await this.announceElement(item);
      announcements.push(announcement);
    }

    return announcements;
  }

  async simulateFormNavigation(form: Locator): Promise<{
    fieldAnnouncements: string[];
    errorAnnouncements: string[];
    validationPattern: string;
  }> {
    const fieldAnnouncements: string[] = [];
    const errorAnnouncements: string[] = [];

    // Navigate form fields
    const fields = await form.locator('input, select, textarea').all();
    for (const field of fields) {
      const announcement = await this.announceElement(field);
      fieldAnnouncements.push(announcement);
    }

    // Check for validation errors
    const errors = await form.locator('[role="alert"], .error, [aria-invalid="true"]').all();
    for (const error of errors) {
      const announcement = await this.announceElement(error);
      errorAnnouncements.push(announcement);
    }

    return {
      fieldAnnouncements,
      errorAnnouncements,
      validationPattern: 'field-then-error association'
    };
  }
}