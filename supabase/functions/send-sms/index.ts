import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const ESKIZ_EMAIL = Deno.env.get("ESKIZ_EMAIL");
const ESKIZ_PASSWORD = Deno.env.get("ESKIZ_PASSWORD");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Eskiz token olish
async function getEskizToken(): Promise<string | null> {
  try {
    if (!ESKIZ_EMAIL || !ESKIZ_PASSWORD || 
        ESKIZ_EMAIL === "your_eskiz_email@example.com" || 
        ESKIZ_PASSWORD === "your_eskiz_password_here") {
      console.warn("Eskiz credentials not properly configured");
      return null;
    }

    const response = await fetch("https://notify.eskiz.uz/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: ESKIZ_EMAIL,
        password: ESKIZ_PASSWORD,
      }),
    });

    const data = await response.json();
    console.log("Eskiz auth response:", data);
    
    if (data.data?.token) {
      return data.data.token;
    }
    return null;
  } catch (error) {
    console.error("Eskiz auth error:", error);
    return null;
  }
}

// SMS yuborish
async function sendSMS(phoneNumber: string, message: string): Promise<{ success: boolean; error?: string }> {
  const token = await getEskizToken();
  
  if (!token) {
    return { success: false, error: "Eskiz xizmati konfiguratsiyalanmagan" };
  }

  // Telefon raqamini formatlash (998 bilan boshlanishi kerak)
  let formattedPhone = phoneNumber.replace(/\D/g, "");
  if (formattedPhone.startsWith("998")) {
    formattedPhone = formattedPhone;
  } else if (formattedPhone.startsWith("+998")) {
    formattedPhone = formattedPhone.slice(1);
  } else if (formattedPhone.length === 9) {
    formattedPhone = "998" + formattedPhone;
  }

  try {
    const response = await fetch("https://notify.eskiz.uz/api/message/sms/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({
        mobile_phone: formattedPhone,
        message: message,
        from: "4546",
      }),
    });

    const data = await response.json();
    console.log("Eskiz SMS response:", data);

    if (data.status === "waiting" || data.status === "success") {
      return { success: true };
    }
    
    return { success: false, error: data.message || "SMS yuborishda xatolik" };
  } catch (error) {
    console.error("Eskiz SMS error:", error);
    return { success: false, error: String(error) };
  }
}

serve(async (req) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log("SMS request:", JSON.stringify(body));

    const { action, phone_number, ticket_number, service_name, position, status } = body;

    let message = "";

    if (action === "queue_joined") {
      message = `Smart Mahalla: Navbatga yozildingiz! Chipta: ${ticket_number}, Xizmat: ${service_name}. Navbatingiz kelganda xabar beramiz.`;
    } else if (action === "queue_called") {
      message = `Smart Mahalla: Sizning navbatingiz keldi! Chipta: ${ticket_number}, Xizmat: ${service_name}. Iltimos, darhol keling!`;
    } else if (action === "queue_reminder") {
      message = `Smart Mahalla: Navbatingiz yaqinlashdi! Chipta: ${ticket_number}, Oldingizda ${position} kishi. Tayyor bo'ling!`;
    } else if (action === "custom") {
      message = body.message;
    } else {
      return new Response(JSON.stringify({ error: "Noma'lum amal" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = await sendSMS(phone_number, message);

    return new Response(JSON.stringify(result), {
      status: result.success ? 200 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Noma'lum xatolik";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
      message = `Smart Mahalla: Navbatingiz yaqinlashdi! Chipta: ${ticket_number}, Oldingizda ${position} kishi. Tayyor bo'ling!`;
    } else if (action === "custom") {
      message = body.message;
    } else {
      return new Response(JSON.stringify({ error: "Unknown action" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = await sendSMS(phone_number, message);

    return new Response(JSON.stringify(result), {
      status: result.success ? 200 : 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
