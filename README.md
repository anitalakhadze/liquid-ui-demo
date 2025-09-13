# Liquid Glass Demo

A self-contained web project showcasing Apple's advanced "Liquid Glass" effect with physics-based simulation. Features dynamic light reflection, realistic glass behavior, Apple-style visual enhancements, and interactive refraction effects using advanced SVG filters with turbulence, displacement maps, and backdrop-filter properties.

## Quick Start

1. Open `index.html` in a Chromium-based browser (Chrome, Edge, Opera) for the full liquid glass effect
2. For the best experience, use Chrome version 76+ or Edge version 79+
3. No build process or server required - just open the HTML file directly

## Features

- **Advanced Liquid Glass Effect**: Physics-based refraction using Snell's law and curved edge simulation
- **Dynamic Light Reflection**: Realistic glass behavior with light source movement during drag operations
- **Background Pattern Showcase**: Switchable backgrounds (gradient, checkerboard, gridlines) to demonstrate transparency
- **Draggable Interface**: Drag the form around to see real-time light transmission and reflection effects
- **Enhanced Curved Edges**: Realistic glass simulation with specular highlights and edge distortion
- **Progressive Enhancement**: Graceful fallback for non-Chromium browsers
- **Accessibility**: Full WCAG AA compliance with keyboard navigation and drag alternatives
- **Responsive Design**: Works on desktop and mobile devices
- **Interactive Elements**: Form validation, toggle switches, and comprehensive effect controls

## Browser Compatibility

### Full Experience (Chromium-based browsers)
- ✅ Chrome 76+
- ✅ Microsoft Edge 79+
- ✅ Opera 63+
- ✅ Brave 1.5+

### Fallback Mode (All other browsers)
- ✅ Firefox (blur + overlay fallback)
- ✅ Safari (blur + overlay fallback)
- ✅ Internet Explorer 11 (basic styling)

## Interactive Elements

- **Effect Toggle**: Switches between liquid glass and fallback modes
- **Background Patterns**: Switch between gradient and checkerboard patterns to showcase transparency
- **Draggable Panel**: Click and drag the panel header to move the glass around the screen
- **Keyboard Control**: Use arrow keys to reposition the panel (accessibility feature)
- **Dynamic Light Reflection**: Realistic glass behavior with light source movement during interaction

## CSS Customization

The design uses CSS variables for easy customization. Edit the `:root` section in `styles.css`:

```css
:root {
  --bezel-width: 2px;           /* Border width around glass panel */
  --refraction-scale: 20;       /* Displacement effect intensity */
  --specular-opacity: 0.3;      /* Highlight shine opacity */
  --glass-opacity: 0.15;        /* Glass panel transparency */
  --blur-level: 12px;           /* Background blur amount */
  --glass-border-radius: 20px;  /* Panel corner radius */
  --primary-color: #007AFF;     /* Primary button color */
}
```

## Technical Implementation

### Liquid Glass Effect
- Uses SVG `<feDisplacementMap>` for refraction
- Generates procedural displacement maps via Canvas
- Applies via `backdrop-filter: url(#liquidGlassFilter)`
- Real-time specular highlighting for depth

### Fallback Strategy
- Detects browser support automatically
- Falls back to `backdrop-filter: blur()` + translucent overlays
- Maintains visual hierarchy and usability
- Provides high-contrast mode support

## Performance Notes

### Optimizations
- Displacement maps are cached after generation
- Effects use GPU-accelerated transforms where possible
- Resize events are debounced to prevent excessive recalculation

### Reduced Motion Support
- Respects `prefers-reduced-motion` media query
- Disables complex animations for users with vestibular disorders
- Provides simplified blur-only effect as alternative

## Testing

### Manual Verification
1. **Form Submission**: Fill form and click Submit - check browser console for logged data
2. **Toggle Switch**: Click switch - verify ARIA state changes and visual feedback
3. **Effect Toggle**: Click "Liquid Glass: ON/OFF" - observe effect switching
4. **Keyboard Navigation**: Tab through all controls - verify focus indicators

### Console Checks
The demo automatically logs:
- `"Liquid Glass demo ready"` on load
- Form data on submission
- Toggle state changes
- Browser support detection results

### Accessibility Testing
- Screen reader compatibility (NVDA, JAWS, VoiceOver)
- High contrast mode support
- Keyboard-only navigation
- Focus indicator visibility

## Known Limitations

### Browser-Specific
- SVG-as-backdrop-filter requires Chromium engine
- Performance varies on integrated graphics
- Mobile Safari has limited backdrop-filter support

### Performance Considerations
- Complex displacement calculations may impact older devices
- Effect automatically reduces complexity on mobile
- Provides toggle to disable effects entirely

## File Structure

```
liquid-ui/
├── index.html          # Main demo page with SVG filters
├── styles.css          # All styling and CSS variables
├── script.js           # Form handling and effect logic
├── README.md           # This file
└── ai/
    ├── CLAUDE.md       # Project specifications
    └── TODO.ai.md      # Development task tracking
```

## Development

### No Build Required
This is a static HTML/CSS/JS project with no dependencies or build process.

### Adding Features
- Modify CSS variables for visual tweaks
- Extend `LiquidGlassDemo` class for new functionality
- Add form fields by following existing HTML patterns

### Contributing
1. Maintain semantic HTML structure
2. Follow WCAG accessibility guidelines
3. Test across multiple browsers
4. Keep displacement map generation efficient

## License

This project is provided as-is for demonstration purposes. Feel free to use, modify, and distribute.