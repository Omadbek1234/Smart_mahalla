import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import QueueSystem from "@/components/QueueSystem";
import AIAssistantModal, { AIFloatingButton } from "@/components/AIAssistantModal";

const QueuePage = () => {
  const [isAIOpen, setIsAIOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20">
        <div className="container mx-auto px-4 py-8">
          <Link to="/">
            <Button variant="ghost" className="mb-6 gap-2">
              <ArrowLeft className="w-4 h-4" />
              Bosh sahifaga qaytish
            </Button>
          </Link>
        </div>
        <QueueSystem />
      </main>
      <Footer />
      
      <AIFloatingButton onClick={() => setIsAIOpen(true)} />
      <AIAssistantModal isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />
    </div>
  );
};

export default QueuePage;
