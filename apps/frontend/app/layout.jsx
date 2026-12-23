import './globals.css';
import { Bricolage_Grotesque } from 'next/font/google';
import Header from '../components/Header';
import Footer from '../components/Footer';
import AuthProvider from '../components/AuthProvider';
import AppClient from '../components/AppClient';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['wdth', 'opsz'],
  variable: '--font-bricolage',
  display: 'swap',
});

export const metadata = {
  title: 'Masterfork',
  description:
    'Consultoria, renting de equipamentos, recrutamento e formação para restaurantes e hotéis. Cerveja artesanal Masterbeer.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt" className={bricolage.variable}>
      <body>
        <AppClient />
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
