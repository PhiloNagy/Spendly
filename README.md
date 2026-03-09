# Spendly - Voice-First Expense Tracker

A modern Progressive Web App (PWA) for personal expense tracking with voice input capabilities.

## Features

### Core Functionality
- **Voice Input**: Tap the microphone and say "Coffee 5 dollars" to log expenses instantly
- **Natural Language Parsing**: Understands common expense phrases automatically
- **Quick Text Input**: Type naturally - "Lunch 15" or "Uber 20 from Visa"
- **Offline-First**: Works completely offline with local storage
- **PWA Ready**: Installable on mobile and desktop devices

### Tracking & Management
- Multiple account support (cash, cards, bank accounts)
- Transaction categorization with smart suggestions
- Budget tracking and alerts
- Recurring transactions (subscriptions, salary, etc.)
- Search and filtering capabilities
- Import/export functionality

### Analytics & Insights
- Spending trends and patterns
- Category breakdowns
- Budget utilization
- Account balance tracking
- Monthly and weekly reports

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Database**: IndexedDB with Dexie
- **PWA**: Vite PWA Plugin
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd spendly
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### PWA Installation

1. Open the app in a compatible browser (Chrome, Safari, Edge)
2. Look for the "Install" icon in the address bar
3. Click to install the app on your device

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components
│   ├── dashboard/      # Dashboard-specific components
│   ├── transactions/   # Transaction components
│   ├── budgets/        # Budget components
│   ├── analytics/      # Analytics components
│   └── voice/          # Voice input components
├── pages/              # Page components
├── hooks/              # Custom React hooks
├── store/              # Zustand state management
├── lib/                # Utility libraries
│   ├── parser/         # Natural language parser
│   ├── db/             # IndexedDB setup
│   ├── utils/          # General utilities
│   ├── export/         # Data export functions
│   └── import/         # Data import functions
├── types/              # TypeScript type definitions
├── data/               # Sample data and seeds
└── styles/             # Global styles
```

## Natural Language Parser

The app can understand various expense phrases:

### Examples
- "Coffee 5 dollars"
- "Lunch 15" 
- "Uber 20 from Visa"
- "Groceries 150 Carrefour"
- "Netflix 15 recurring monthly"
- "Salary 3000 bank transfer"
- "Transfer 100 from cash to card"

### Supported Elements
- **Amounts**: Numbers with optional currency symbols
- **Categories**: Auto-detected from merchant names
- **Accounts**: Cash, card names, bank accounts
- **Dates**: Today, yesterday, last week, etc.
- **Recurrence**: Monthly, weekly, daily patterns
- **Transaction Types**: Expense, income, transfers

## Development

### State Management
Uses Zustand for lightweight state management with IndexedDB persistence.

### Database Schema
- **Transactions**: Core expense/income/transfer records
- **Accounts**: Different money sources
- **Categories**: Expense and income categories
- **Budgets**: Spending limits and tracking
- **Recurring Rules**: Automated transaction generation
- **User Preferences**: App settings and defaults

### Styling
- Tailwind CSS for utility-first styling
- Custom component classes in `styles/globals.css`
- Dark mode support throughout
- Mobile-first responsive design

## Testing

```bash
# Run unit tests
npm test

# Run tests with coverage
npm run test:coverage
```

## Deployment

### GitHub Pages
1. Push your code to GitHub repository
2. Enable GitHub Pages in repository settings
3. Select source as "GitHub Actions"
4. The app will automatically deploy on push to main branch

The deployment is configured via `.github/workflows/deploy.yml` and will be available at:
`https://[username].github.io/spendly/`

### Manual GitHub Pages Deployment
If you prefer manual deployment:
```bash
npm run build
# Copy the contents of dist/ to your GitHub Pages branch
```

### Vercel (Recommended)
1. Connect your repository to Vercel
2. Deploy automatically on push to main branch

### Netlify
1. Connect repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`

### Self-Hosted
1. Build the project: `npm run build`
2. Deploy the `dist` folder to your web server
3. Ensure HTTPS is enabled for PWA features

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Privacy & Security

- All data is stored locally on your device
- No data is sent to external servers
- Works completely offline
- Your financial information stays private

## Roadmap

- [ ] Bank SMS parsing
- [ ] Receipt OCR integration  
- [ ] Multi-currency support
- [ ] Arabic language support
- [ ] Cloud sync (optional)
- [ ] Family/shared accounts
- [ ] Advanced analytics with AI insights
- [ ] Investment tracking
- [ ] Goal setting and tracking

## Support

For issues, questions, or feature requests, please open an issue on the GitHub repository.
