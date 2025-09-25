# RPG Code Generation Platform - Design Guidelines

## Design Approach
**Reference-Based Approach** - Drawing inspiration from modern developer tools like Linear, GitHub, and Notion, with emphasis on technical sophistication and workflow efficiency. The platform bridges research-grade AI capabilities with practical code generation, requiring a balance of academic credibility and developer-friendly interfaces.

## Core Design Principles
- **Technical Elegance**: Clean, sophisticated interface that conveys advanced AI capabilities
- **Graph-First Visualization**: Repository Planning Graph is the central visual element
- **Developer-Centric**: Familiar patterns for code-focused professionals
- **Progressive Disclosure**: Complex functionality revealed through intuitive navigation

## Color Palette

### Dark Mode (Primary)
- **Background**: 220 15% 8% (Deep charcoal)
- **Surface**: 220 12% 12% (Elevated panels)
- **Primary**: 210 95% 65% (Vibrant blue - represents AI/tech)
- **Accent**: 165 85% 55% (Mint green - for success states and graph nodes)
- **Text Primary**: 0 0% 95%
- **Text Secondary**: 220 10% 65%

### Light Mode
- **Background**: 0 0% 98%
- **Surface**: 0 0% 100%
- **Primary**: 210 85% 55%
- **Accent**: 165 75% 45%

## Typography
- **Primary**: Inter (Google Fonts) - Modern, technical readability
- **Code**: JetBrains Mono (Google Fonts) - For code snippets and technical content
- **Sizes**: Body (16px), Small (14px), Large (18px), Headlines (24px, 32px)

## Layout System
**Tailwind Spacing**: Consistent use of units 2, 4, 8, 16 for all spacing
- Tight spacing: p-2, m-2
- Standard spacing: p-4, gap-4
- Section spacing: p-8, mb-8
- Large spacing: p-16 (for major sections)

## Component Library

### Navigation
- **Top Bar**: Clean, minimal with RPG logo, user account, and primary actions
- **Sidebar**: Collapsible navigation with project tree, recent repositories, and tools

### Graph Visualization
- **Central Canvas**: Large, interactive area for RPG display
- **Node Types**: Distinct visual treatments for functionality, data, and file nodes
- **Edge Rendering**: Clean lines with directional indicators for dependencies

### Code Interface
- **Split Panes**: Resizable panels for graph view and generated code
- **Code Editor**: Syntax-highlighted, read-only initially, with edit capabilities
- **File Tree**: Hierarchical display of generated repository structure

### Planning Interface
- **Requirement Input**: Large text area with AI assistance
- **Stage Indicators**: Clear visual progression through proposal → implementation → generation
- **Validation Panels**: Test results and coverage metrics

## Visual Treatments

### Gradients
Subtle gradients for depth and modern feel:
- **Card Backgrounds**: Linear gradient from primary surface to slightly lighter
- **Button Hover States**: Gentle gradient overlays
- **Graph Connections**: Gradient edges for visual flow indication

### Graph Visualization
- **Node Styling**: Rounded rectangles with category-specific colors
- **Dependency Lines**: Curved paths with subtle drop shadows
- **Interactive States**: Smooth hover and selection feedback

## Layout Structure

### Main Dashboard
1. **Header Bar** (h-16): Logo, search, user menu
2. **Content Area**: 
   - **Left Sidebar** (w-64): Project navigation and tools
   - **Main Canvas**: Graph visualization and code panels
   - **Right Panel** (w-80): Properties, settings, validation results

### Project Creation Flow
1. **Requirements Input**: Full-width text editor with AI suggestions
2. **Graph Construction**: Interactive canvas showing RPG building process
3. **Code Generation**: Split view of graph and generated repository

## Key Interactions
- **Graph Navigation**: Pan, zoom, and focus on specific nodes
- **Progressive Generation**: Animated transitions as code is generated
- **Real-time Validation**: Live feedback on test coverage and functionality
- **Export Options**: Easy repository download and Replit integration

## Accessibility
- High contrast mode support
- Keyboard navigation for all graph interactions
- Screen reader compatibility for code generation status
- Consistent focus indicators throughout interface

This design creates a sophisticated yet approachable platform that makes advanced AI code generation accessible to developers while maintaining the technical depth required for repository-scale planning.