import "./globals.css";
import "./brand-pages.css";
import "./form-controls.css";
import "./identity.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import AuthProvider from "../components/AuthProvider";
import AppClient from "../components/AppClient";

export const metadata = {
  title: "MasterFork",
  description:
    "Consultoria, formação, equipamentos e recrutamento para hotelaria e restauração. Conheça a Academia MasterFork e a seleção MasterBeer, em Ovar.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt">
      <body className="min-h-screen antialiased">
        <AppClient />
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main id="main-content" className="mf-main flex-1" tabIndex={-1}>
              <div className="mf-page">{children}</div>
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
