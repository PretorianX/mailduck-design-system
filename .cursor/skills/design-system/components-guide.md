# Components Guide

## Adding a New Component

### 1. Create the Folder

```
src/components/MyComponent/
├── MyComponent.tsx
├── MyComponent.stories.tsx
├── MyComponent.test.tsx
└── index.ts
```

### 2. Component File (`MyComponent.tsx`)

```typescript
import { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';

export type MyComponentVariant = 'default' | 'alternate';

export interface MyComponentProps extends HTMLAttributes<HTMLDivElement> {
  variant?: MyComponentVariant;
  children: ReactNode;
}

const StyledMyComponent = styled.div<{ $variant: MyComponentVariant }>`
  /* Use theme tokens — never hardcode values */
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  padding: ${({ theme }) => theme.spacing.lg};
  color: ${({ theme }) => theme.colors.text.primary};
  background: ${({ theme }) => theme.colors.surface};
`;

export function MyComponent({
  variant = 'default',
  children,
  ...props
}: MyComponentProps) {
  return (
    <StyledMyComponent $variant={variant} {...props}>
      {children}
    </StyledMyComponent>
  );
}
```

### 3. Test File (`MyComponent.test.tsx`)

```typescript
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { MyComponent } from './MyComponent';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('MyComponent', () => {
  it('renders children', () => {
    renderWithTheme(<MyComponent>Hello</MyComponent>);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### 4. Stories File (`MyComponent.stories.tsx`)

```typescript
import type { Meta, StoryObj } from '@storybook/react';
import { MyComponent } from './MyComponent';

const meta: Meta<typeof MyComponent> = {
  title: 'Components/MyComponent',
  component: MyComponent,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'alternate'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof MyComponent>;

export const Default: Story = {
  args: { variant: 'default', children: 'Content' },
};
```

### 5. Barrel Export (`index.ts`)

```typescript
export { MyComponent } from './MyComponent';
export type { MyComponentProps, MyComponentVariant } from './MyComponent';
```

### 6. Register in Parent Exports

Add to `src/components/index.ts` and `src/index.ts`.

## Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| Component | PascalCase | `Button`, `TextInput` |
| Folder | PascalCase (matches component) | `src/components/Button/` |
| Props interface | `{Name}Props` | `ButtonProps` |
| Variant type | `{Name}Variant` | `ButtonVariant` |
| Styled component | `Styled{Name}` | `StyledButton` |
| Transient props | `$` prefix | `$variant`, `$size` |

## Token Usage

Always reference theme tokens instead of hardcoding values:

| Category | Access Pattern |
|----------|---------------|
| Colors | `theme.colors.primary`, `theme.colors.text.primary` |
| Font | `theme.typography.fontFamily.sans` |
| Font size | `theme.typography.fontSize.md` |
| Font weight | `theme.typography.fontWeight.semibold` |
| Spacing | `theme.spacing.lg` |
| Border radius | `theme.borderRadius.md` |

## Variant Pattern

Use a `variantStyles` map with `css` helper for clean variant switching:

```typescript
import styled, { css } from 'styled-components';

const variantStyles = {
  primary: css`
    background: ${({ theme }) => theme.colors.primary};
  `,
  secondary: css`
    background: ${({ theme }) => theme.colors.secondary};
  `,
};

const StyledComponent = styled.div<{ $variant: 'primary' | 'secondary' }>`
  ${({ $variant }) => variantStyles[$variant]}
`;
```
