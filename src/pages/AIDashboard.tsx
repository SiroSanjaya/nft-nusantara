import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const suggestions = [
  "Analisis tren harga NFT terbaru",
  "Koleksi apa yang sedang naik daun?",
  "Strategi staking terbaik saat ini",
  "Prediksi market NFT minggu ini",
];

export default function AIDashboard() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Selamat datang di AI Arkeolog. Saya asisten AI yang membantu Anda menganalisis pasar NFT, merekomendasikan strategi staking, dan memberikan insight tentang koleksi digital. Apa yang ingin Anda ketahui?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (text?: string) => {
    const message = text || input;
    if (!message.trim()) return;

    const userMsg: ChatMessage = { role: "user", content: message };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response
    await new Promise((r) => setTimeout(r, 1500));

    const responses: Record<string, string> = {
      "Analisis tren harga NFT terbaru":
        "Berdasarkan data 7 hari terakhir, koleksi 'Prasasti Nusantara' mengalami kenaikan volume 34%. Floor price naik dari 1.2 ETH ke 2.5 ETH. Rekomendasi: HOLD untuk artefak Legendary, potensi kenaikan 50% dalam 2 minggu ke depan.",
      "Koleksi apa yang sedang naik daun?":
        "Top 3 koleksi trending:\n\n1. Relik Sakral — Volume +120%, 567 likes tertinggi\n2. Makhluk Mitos — Floor price +45% minggu ini\n3. Penjaga Gerbang — Paling banyak di-stake, indikator bullish",
      "Strategi staking terbaik saat ini":
        "Analisis risk-reward:\n\n• Kolam Emas (APY 120.5%) — High risk, high reward. Lock 180 hari.\n• Kolam Terakota (APY 45.2%) — Medium risk. Lock 30 hari, fleksibel.\n• Kolam Genesis (APY 15%) — Low risk, cocok untuk HODLer jangka panjang.\n\nRekomendasi: Alokasi 40% Terakota, 30% Emas, 30% Genesis.",
      "Prediksi market NFT minggu ini":
        "Berdasarkan analisis on-chain dan sentimen komunitas:\n\n📈 Bullish signals: Volume staking naik 25%, whale accumulation terdeteksi\n⚠️ Perhatikan: Gas fee masih tinggi, tunggu dip untuk entry\n🎯 Target: Floor price koleksi Legendary bisa menyentuh 10 ETH",
    };

    const aiResponse =
      responses[message] ||
      `Berdasarkan analisis saya tentang "${message}":\n\nMarket NFT saat ini menunjukkan momentum positif. Total volume trading meningkat 18% dibandingkan minggu lalu. Saya merekomendasikan untuk memantau koleksi dengan utilitas staking karena memberikan passive income sambil memegang artefak digital Anda.`;

    setMessages((prev) => [...prev, { role: "assistant", content: aiResponse }]);
    setIsTyping(false);
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-screen">
        {/* Header */}
        <div className="p-8 border-b border-border">
          <h1 className="font-display text-3xl text-foreground">AI ARKEOLOG</h1>
          <p className="text-muted-foreground font-body mt-2">Asisten AI untuk analisis pasar NFT</p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-2xl p-4 text-sm font-body leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-foreground"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-card border border-border p-4">
                <span className="text-sm text-muted-foreground font-body">Menganalisis...</span>
              </div>
            </div>
          )}
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="px-8 pb-4">
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  className="px-4 py-2 border border-border text-xs font-body text-muted-foreground hover:border-primary hover:text-foreground transition-colors duration-0"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-8 border-t border-border">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Tanya AI Arkeolog..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="flex-1 bg-muted border border-border px-4 py-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="px-8 py-3 bg-primary text-primary-foreground font-display text-xs hover:opacity-90 disabled:opacity-50"
            >
              KIRIM
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
