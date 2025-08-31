# Contributing to EveBank

Thank you for your interest in contributing to EveBank! This document provides guidelines and information for contributors.

## Development Setup

### Prerequisites
- Node.js 18 or higher
- PNPM package manager
- Git
- Supabase account and CLI

### Local Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/your-username/EveBank.git
   cd EveBank
   ```

2. **Install Dependencies**
   ```bash
   cd evebank
   pnpm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Add your Supabase credentials to .env
   ```

4. **Database Setup**
   ```bash
   cd ../supabase
   npx supabase start  # Start local Supabase
   npx supabase db push  # Apply migrations
   ```

5. **Start Development Server**
   ```bash
   cd ../evebank
   pnpm dev
   ```

## Code Standards

### TypeScript Guidelines
- Use strict TypeScript configuration
- Define interfaces for all data structures
- Avoid `any` type - use proper typing
- Use meaningful variable and function names

### React Best Practices
- Use functional components with hooks
- Implement proper error boundaries
- Follow React hooks rules
- Use React Context for global state
- Implement proper cleanup in useEffect

### CSS/Styling Guidelines
- Use TailwindCSS utility classes
- Follow the existing color scheme (navy blue #001f3f, gold #d4af37)
- Ensure responsive design for all screen sizes
- Maintain accessibility standards (WCAG 2.1)

### File Organization
```
src/
├── components/        # Reusable UI components
│   ├── ui/           # Basic UI primitives
│   └── layout/       # Layout components
├── pages/            # Page components
├── contexts/         # React contexts
├── hooks/            # Custom hooks
├── lib/              # Utilities and configurations
├── types/            # TypeScript type definitions
└── styles/           # Global styles
```

## Coding Standards

### Naming Conventions
- **Components**: PascalCase (`UserProfile.tsx`)
- **Functions**: camelCase (`getUserData`)
- **Constants**: UPPER_SNAKE_CASE (`API_ENDPOINTS`)
- **Files**: kebab-case for utilities, PascalCase for components

### Code Style
- Use ESLint and Prettier for consistent formatting
- Maximum line length: 100 characters
- Use meaningful commit messages following conventional commits
- Add JSDoc comments for complex functions

### Example Component Structure
```typescript
import React, { useState, useEffect } from 'react';
import { SomeType } from '../types';

interface ComponentProps {
  data: SomeType;
  onAction: (id: string) => void;
}

const ComponentName: React.FC<ComponentProps> = ({ data, onAction }) => {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Effect logic with cleanup
    return () => {
      // Cleanup
    };
  }, []);

  const handleAction = async (id: string) => {
    setLoading(true);
    try {
      await onAction(id);
    } catch (error) {
      console.error('Action failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="component-container">
      {/* Component JSX */}
    </div>
  );
};

export default ComponentName;
```

## Pull Request Process

### Before Submitting
1. Ensure all tests pass
2. Run linting and fix all issues
3. Update documentation if needed
4. Test on multiple browsers
5. Ensure responsive design works

### Pull Request Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tested locally
- [ ] Added/updated tests
- [ ] Tested on mobile devices

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Review Process
1. Automated checks must pass
2. At least one code review required
3. Manual testing for UI changes
4. Security review for sensitive changes

## Issue Reporting

### Bug Reports
Use the bug report template:
```markdown
**Bug Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to...
2. Click on...
3. See error

**Expected Behavior**
What should happen

**Screenshots**
Add screenshots if applicable

**Environment**
- Browser: [e.g., Chrome 90]
- OS: [e.g., Windows 10]
- Device: [e.g., iPhone 12]
```

### Feature Requests
```markdown
**Feature Description**
Clear description of the proposed feature

**Use Case**
Why is this feature needed?

**Proposed Solution**
How should this feature work?

**Additional Context**
Any additional information
```

## Development Guidelines

### Database Changes
- Create migrations for schema changes
- Test migrations on development data
- Document breaking changes
- Consider backward compatibility

### Edge Functions
- Follow Deno best practices
- Handle errors gracefully
- Add comprehensive logging
- Test with various input scenarios

### Security Considerations
- Never commit sensitive data
- Use environment variables for secrets
- Validate all user inputs
- Follow OWASP security guidelines
- Test Row Level Security policies

## Testing

### Manual Testing
- Test all user flows
- Verify responsive design
- Check accessibility features
- Test error handling
- Validate form submissions

### Browser Testing
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Documentation

### Code Documentation
- Add JSDoc comments for complex functions
- Document API endpoints and parameters
- Include usage examples
- Update README for new features

### Commit Messages
Follow conventional commits format:
```
type(scope): description

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

## Release Process

1. Update version number
2. Update CHANGELOG.md
3. Create release notes
4. Tag the release
5. Deploy to production
6. Announce the release

## Community Guidelines

- Be respectful and inclusive
- Provide constructive feedback
- Help newcomers get started
- Follow the code of conduct
- Ask questions if unsure

## Getting Help

- Check existing issues and documentation
- Join community discussions
- Ask questions in issue comments
- Reach out to maintainers for complex issues

---

Thank you for contributing to EveBank!