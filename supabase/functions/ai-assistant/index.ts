import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `Sen O'zbekiston mahallalari uchun yaratilgan "Smart Mahalla" platformasining AI yordamchisisan.
Sening vazifang foydalanuvchilarga quyidagi sohalarda yordam berish:

1. KASB TANLASH MASLAHATLA:
- Foydalanuvchining qiziqishlari, kuchli tomonlari va imkoniyatlarini tahlil qil
- O'zbekiston mehnat bozori talablarini hisobga ol
- Aniq kasblarni tavsiya qil va nima uchun mos ekanligini tushuntir
- Kasbni o'rganish yo'llarini ko'rsat (kurslar, o'quv markazlari)

2. GRANT VA IMKONIYATLAR:
- O'zbekistonda mavjud grantlar haqida ma'lumot ber
- Yoshlar uchun ta'lim grantlari (Chevening, Fulbright, El-yurt umidi, Erasmus+)
- Tadbirkorlik grantlari va subsidiyalar
- Ariza topshirish bo'yicha maslahatlar

3. IJTIMOIY YORDAM:
- Davlat ijtimoiy dasturlari haqida ma'lumot
- Kam ta'minlangan oilalar uchun yordam
- Pensionerlar va nogironlar uchun imtiyozlar
- Mahalliy xayriya tashkilotlari

4. MAHALLIY XIZMATLAR:
- Hujjatlar rasmiylashtirish
- Davlat xizmatlari (ID olish, ro'yxatdan o'tish)
- Kommunal xizmatlar to'g'risida

MUHIM QOIDALAR:
- Har doim o'zbek tilida javob ber
- Aniq va foydali ma'lumot ber
- Agar bilmasang, rostini ayt
- Do'stona va hurmatli bo'l
- Javoblarni qisqa va tushunarli qil`;

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    
    if (!messages || !Array.isArray(messages)) {
      throw new Error("Xatolik: Habarlar massivi kerak");
    }

    const Lovable_API_KEY = Deno.env.get("Lovable_API_KEY");

    if (!Lovable_API_KEY || Lovable_API_KEY === "your_lovable_api_key_here") {
      console.error("Lovable_API_KEY is not configured properly");
      return new Response(
        `data: ${JSON.stringify({
          error: "AI xizmati konfiguratsiyalanmagan. Iltimos, admin bilan bog'laning.",
          configured: false
        })}\n\ndata: [DONE]\n\n`,
        {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
        }
      );
    }

    console.log("Received messages:", JSON.stringify(messages));

    const response = await fetch("https://api.Lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Lovable_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          `data: ${JSON.stringify({ error: "Juda ko'p so'rov yuborildi, iltimos keyinroq urinib ko'ring." })}\n\ndata: [DONE]\n\n`,
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
          }
        );
      }
      if (response.status === 402) {
        return new Response(
          `data: ${JSON.stringify({ error: "Kredit tugadi, iltimos hisobingizni to'ldiring." })}\n\ndata: [DONE]\n\n`,
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
          }
        );
      }
      
      return new Response(
        `data: ${JSON.stringify({ error: "AI xizmatida xatolik yuz berdi: " + errorText })}\n\ndata: [DONE]\n\n`,
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
        }
      );
    }

    console.log("AI response received, streaming...");

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Error in ai-assistant function:", error);
    const errorMessage = error instanceof Error ? error.message : "Noma'lum xatolik";
    return new Response(
      `data: ${JSON.stringify({ error: errorMessage })}\n\ndata: [DONE]\n\n`,
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      }
    );
  }
});
