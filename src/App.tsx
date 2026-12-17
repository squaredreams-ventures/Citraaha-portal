import { ContactFooter } from './components/ContactFooter';
import { GmrHygieneSection } from './components/GmrHygieneSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SignatureMenuSection } from './components/SignatureMenuSection';
import { VisualProcessSection } from './components/VisualProcessSection';
import { WebGLLiquidBackdrop } from './components/WebGLLiquidBackdrop';

export default function App() {
  return (
    <div className="relative min-h-screen text-[#111814]">
      <WebGLLiquidBackdrop />
      <Header />
      <main>
        <HeroSection />
        <VisualProcessSection />
        <SignatureMenuSection />
        <GmrHygieneSection />
      </main>
      <ContactFooter />
    </div>
  );
}
