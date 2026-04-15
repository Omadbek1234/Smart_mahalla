import { useState } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import ServicesSection from "@/components/ServicesSection";
import Marketplace from "@/components/Marketplace";
import Footer from "@/components/Footer";
import AIAssistantModal, { AIFloatingButton } from "@/components/AIAssistantModal";

const Index = () => {
  const [isAIOpen, setIsAIOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <ServicesSection />
        <Marketplace />
      </main>
      <Footer />
      
      {/* AI Assistant */}
      <AIFloatingButton onClick={() => setIsAIOpen(true)} />
      <AIAssistantModal isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />
    </div>
  );
};

export default Index;
